
import 'dart:convert';

import 'package:http/http.dart' as http;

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

    // Le backend peut retourner directement une liste
    // ou une liste contenue dans un objet JSON.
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

 
  // Récupérer l'historique des commandes d'un utilisateur
  Future<List<Order>> getMyOrders({
    required String token,
    required int userId,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}${ApiConfig.myOrders}/$userId',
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
        'Erreur récupération commandes (${response.statusCode}) : ${response.body}',
      );
    }

    final decoded = jsonDecode(response.body);

    List<dynamic> data;

    if (decoded is List) {
      data = decoded;
    } else if (decoded is Map<String, dynamic> &&
        decoded['content'] is List) {
      data = decoded['content'];
    } else if (decoded is Map<String, dynamic> &&
        decoded['data'] is List) {
      data = decoded['data'];
    } else {
      throw Exception('Format de réponse des commandes invalide.');
    }

    return data
        .map((item) => Order.fromJson(item as Map<String, dynamic>))
        .toList();
  }

}
