import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../config/api_config.dart';
import '../models/models.dart';

class ApiService {
  // Récupérer les données depuis le backend
  Future<List<dynamic>> _getList(String endpoint) async {
    final url = Uri.parse('${ApiConfig.baseUrl}$endpoint');

    final response = await http.get(
      url,
      headers: {'Content-Type': 'application/json'},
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

  // Connexion du client
  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final url = Uri.parse('${ApiConfig.baseUrl}${ApiConfig.login}');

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

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur de connexion (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is Map<String, dynamic>) {
      if (decoded['token'] == null || decoded['user'] == null) {
        throw Exception(
          'Le serveur n\'a pas retourné le token ou les informations utilisateur.',
        );
      }

      // Sauvegarder le token et les informations utilisateur
      final prefs = await SharedPreferences.getInstance();

      await prefs.setString('auth_token', decoded['token']);
      await prefs.setString('auth_user', jsonEncode(decoded['user']));

      return decoded;
    }

    throw Exception('Format de réponse de connexion invalide.');
  }

  // Récupérer le token sauvegardé
  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    // Même clé que AuthService (utilisée à la connexion)
    return prefs.getString('auth_token');
  }

  // Récupérer l'utilisateur connecté
  Future<Map<String, dynamic>?> getCurrentUser() async {
    final prefs = await SharedPreferences.getInstance();
    final user = prefs.getString('auth_user');

    if (user == null) {
      return null;
    }

    return jsonDecode(user);
  }

  // Vérifier si l'utilisateur est connecté
  Future<bool> isAuthenticated() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }

  // Déconnexion
  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();

    await prefs.remove('auth_token');
    await prefs.remove('auth_user');
  }

  // Récupérer les pizzas disponibles
  Future<List<Pizza>> getPizzas() async {
    final data = await _getList(ApiConfig.availablePizzas);

    return data
        .map((item) => Pizza.fromJson(item))
        .toList();
  }

  // Récupérer les tailles disponibles
  Future<List<PizzaSize>> getSizes() async {
    final data = await _getList(ApiConfig.availableSizes);

    return data
        .map((item) => PizzaSize.fromJson(item))
        .toList();
  }

  // Récupérer les pâtes disponibles
  Future<List<Dough>> getDoughs() async {
    final data = await _getList(ApiConfig.availableDoughs);

    return data
        .map((item) => Dough.fromJson(item))
        .toList();
  }

  // Récupérer les garnitures disponibles
  Future<List<Topping>> getToppings() async {
    final data = await _getList(ApiConfig.availableToppings);

    return data
        .map((item) => Topping.fromJson(item))
        .toList();
  }

  // Récupérer la pizza favorite du client connecté
  Future<Map<String, dynamic>> getFavoritePizza() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Veuillez vous connecter.');
    }

    final url = Uri.parse(
      '${ApiConfig.baseUrl}${ApiConfig.favoritePizza}',
    );

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur lors de la récupération du favori '
            '(${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is Map<String, dynamic>) {
      return decoded;
    }

    throw Exception('Format de réponse du favori invalide.');
  }

  // Récupérer les commandes favorites du client connecté
  Future<List<Order>> getFavoriteOrders() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Veuillez vous connecter.');
    }

    final url = Uri.parse(
      '${ApiConfig.baseUrl}${ApiConfig.favoriteOrders}',
    );

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur lors de la récupération des favoris '
            '(${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is List) {
      return decoded
          .map((item) => Order.fromJson(
        Map<String, dynamic>.from(item),
      ))
          .toList();
    }

    throw Exception('Format de réponse des favoris invalide.');
  }

  // ===== Notifications =====

  Future<Map<String, String>> _authHeaders() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Veuillez vous connecter.');
    }

    return {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  Future<List<Map<String, dynamic>>> _getNotificationList(
      String endpoint,
      ) async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}$endpoint'),
      headers: await _authHeaders(),
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur lors de la récupération des notifications '
            '(${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is List) {
      return decoded
          .whereType<Map>()
          .map((item) => Map<String, dynamic>.from(item))
          .toList();
    }

    throw Exception('Format de réponse des notifications invalide.');
  }

  // Toutes les notifications du client connecté
  Future<List<Map<String, dynamic>>> getNotifications() {
    return _getNotificationList(ApiConfig.notifications);
  }

  // Nombre de notifications non lues
  Future<int> getUnreadNotificationsCount() async {
    final list = await _getNotificationList(ApiConfig.unreadNotifications);
    return list.length;
  }

  // Marquer une notification comme lue
  Future<void> markNotificationAsRead(int id) async {
    final response = await http.patch(
      Uri.parse('${ApiConfig.baseUrl}${ApiConfig.notifications}/$id/read'),
      headers: await _authHeaders(),
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur lors de la mise à jour de la notification '
            '(${response.statusCode}).',
      );
    }
  }

  // Récupérer les commandes du client connecté
  Future<List<Order>> getMyOrders() async {
    final token = await getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Veuillez vous connecter.');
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

    if (response.statusCode != 200) {
      throw Exception(
        'Erreur lors de la récupération des commandes '
            '(${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    if (decoded is List) {
      return decoded
          .map((item) => Order.fromJson(
        Map<String, dynamic>.from(item),
      ))
          .toList();
    }

    if (decoded is Map<String, dynamic>) {
      final data = decoded['content'] ?? decoded['data'];

      if (data is List) {
        return data
            .map((item) => Order.fromJson(
          Map<String, dynamic>.from(item),
        ))
            .toList();
      }
    }

    throw Exception('Format de réponse des commandes invalide.');
  }

  // Envoyer une commande au backend
  Future<Map<String, dynamic>> createOrder({
    required String token,
    required String orderType,
    String? deliveryAddress,
    required List<Map<String, dynamic>> items,
  }) async {
    final url = Uri.parse('${ApiConfig.baseUrl}${ApiConfig.orders}');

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