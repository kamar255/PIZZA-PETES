import 'package:flutter/foundation.dart';

class ApiConfig {
  // Navigateur : localhost. Émulateur Android : 10.0.2.2.
  // Sur un téléphone physique, remplacer par l'adresse IP locale du PC.
  static String get baseUrl {
    if (kIsWeb) {
      return 'http://localhost:8080/api';
    }
    return 'http://10.0.2.2:8080/api';
  }

  static const String pizzas = '/pizzas';
  static const String availablePizzas = '/pizzas/available';
  static const String sizes = '/sizes';
  static const String availableSizes = '/sizes/available';
  static const String doughs = '/doughs';
  static const String availableDoughs = '/doughs/available';
  static const String toppings = '/toppings';
  static const String availableToppings = '/toppings/available';
  static const String orders = '/orders';
  static const String myOrders = '/orders/my-orders';
  static const String favoritePizza = '/orders/favorite';

  static const String login = '/auth/login';
  static const String register = '/auth/register';
}
