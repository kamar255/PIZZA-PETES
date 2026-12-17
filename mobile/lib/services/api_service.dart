
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../config/api_config.dart';
import '../models/models.dart';

class ApiService {
  // =====================================================
  // ROUTES À VÉRIFIER AVEC TON BACKEND SPRING BOOT
  // =====================================================

  static const String loginEndpoint = '/api/auth/login';
  static const String favoriteEndpoint = '/api/favorites/my-favorite';

  // =====================================================
  // TOKEN JWT
  // =====================================================

  Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jwt_token', token);
  }

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('jwt_token');
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jwt_token');
  }

  // =====================================================
  // CONNEXION CLIENT
  // =====================================================

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}$loginEndpoint',
    );

    final response = await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'email': email,
        'password': password,
      }),
    );

    if (response.statusCode != 200 &&
        response.statusCode != 201) {
      throw Exception(
        'Erreur de connexion (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is! Map) {
      throw Exception('Réponse de connexion invalide.');
    }

    final data = Map<String, dynamic>.from(decoded);

    // Récupérer le token retourné par le backend.
    final token = data['token'] ??
        data['accessToken'] ??
        data['jwt'];

    if (token == null || token.toString().isEmpty) {
      throw Exception(
        'Le token JWT est absent de la réponse du serveur.',
      );
    }

    // Enregistrer le token.
    await saveToken(token.toString());

    return data;
  }

  // =====================================================
  // MÉTHODE GET AVEC LISTE
  // =====================================================

  Future<List<dynamic>> _getList(String endpoint) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}$endpoint',
    );

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur serveur (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is List) {
      return decoded;
    }

    if (decoded is Map<String, dynamic>) {
      if (decoded['content'] is List) {
        return decoded['content'];
      }

      if (decoded['data'] is List) {
        return decoded['data'];
      }
    }

    throw Exception('Format de réponse invalide.');
  }

  // =====================================================
  // RÉCUPÉRER LES PIZZAS
  // =====================================================

  Future<List<Pizza>> getPizzas() async {
    final data = await _getList(
      ApiConfig.availablePizzas,
    );

    return data
        .map((item) => Pizza.fromJson(
              Map<String, dynamic>.from(item),
            ))
        .toList();
  }

  // =====================================================
  // RÉCUPÉRER LES TAILLES
  // =====================================================

  Future<List<PizzaSize>> getSizes() async {
    final data = await _getList(
      ApiConfig.availableSizes,
    );

    return data
        .map((item) => PizzaSize.fromJson(
              Map<String, dynamic>.from(item),
            ))
        .toList();
  }

  // =====================================================
  // RÉCUPÉRER LES PÂTES
  // =====================================================

  Future<List<Dough>> getDoughs() async {
    final data = await _getList(
      ApiConfig.availableDoughs,
    );

    return data
        .map((item) => Dough.fromJson(
              Map<String, dynamic>.from(item),
            ))
        .toList();
  }

  // =====================================================
  // RÉCUPÉRER LES GARNITURES
  // =====================================================

  Future<List<Topping>> getToppings() async {
    final data = await _getList(
      ApiConfig.availableToppings,
    );

    return data
        .map((item) => Topping.fromJson(
              Map<String, dynamic>.from(item),
            ))
        .toList();
  }

  // =====================================================
  // HISTORIQUE DES COMMANDES DU CLIENT
  // =====================================================

  Future<List<CustomerOrder>> getMyOrders() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception(
        'Vous devez vous connecter pour consulter vos commandes.',
      );
    }

    final url = Uri.parse(
      '${ApiConfig.baseUrl}${ApiConfig.myOrders}',
    );

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 401 ||
        response.statusCode == 403) {
      await logout();

      throw Exception(
        'Votre session a expiré. Veuillez vous reconnecter.',
      );
    }

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur serveur (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    List<dynamic> ordersData;

    if (decoded is List) {
      ordersData = decoded;
    } else if (decoded is Map && decoded['content'] is List) {
      ordersData = decoded['content'];
    } else if (decoded is Map && decoded['data'] is List) {
      ordersData = decoded['data'];
    } else {
      throw Exception(
        'Format de réponse de l’historique invalide.',
      );
    }

    return ordersData
        .map((item) => CustomerOrder.fromJson(
              Map<String, dynamic>.from(item),
            ))
        .toList();
  }

  // =====================================================
  // RÉCUPÉRER LA PIZZA FAVORITE
  // =====================================================

  Future<Map<String, dynamic>> getFavoritePizza() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception(
        'Vous devez vous connecter pour consulter vos favoris.',
      );
    }

    final url = Uri.parse(
      '${ApiConfig.baseUrl}$favoriteEndpoint',
    );

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 401 ||
        response.statusCode == 403) {
      throw Exception(
        'Votre session a expiré. Veuillez vous reconnecter.',
      );
    }

    if (response.statusCode == 404) {
      throw Exception('Aucune pizza favorite trouvée.');
    }

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur favoris (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is Map<String, dynamic>) {
      if (decoded['data'] is Map) {
        return Map<String, dynamic>.from(decoded['data']);
      }

      return decoded;
    }

    throw Exception(
      'Format de réponse des favoris invalide.',
    );
  }

  // =====================================================
  // CRÉER UNE COMMANDE
  // =====================================================

  Future<Map<String, dynamic>> createOrder({
    required String token,
    required String orderType,
    String? deliveryAddress,
    required List<Map<String, dynamic>> items,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}${ApiConfig.orders}',
    );

    final response = await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'deliveryAddress': deliveryAddress,
        'orderType': orderType,
        'items': items,
      }),
    );

    if (response.statusCode != 200 &&
        response.statusCode != 201) {
      throw Exception(
        'Erreur lors de la commande (${response.statusCode}) : ${response.body}',
      );
    }

    if (response.body.isEmpty) {
      return {};
    }

    final decoded = jsonDecode(response.body);

    if (decoded is Map<String, dynamic>) {
      return decoded;
    }

    return {'data': decoded};
  }
}
