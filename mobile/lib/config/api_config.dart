class ApiConfig {
  static const String host = String.fromEnvironment(
    'API_HOST',
    defaultValue: ''
        '10.36.142.21',
  );

  // API Spring Boot
  static const String baseUrl = 'http://$host:8080/api';

  // Images des pizzas (servies par le frontend Vite)
  static const String imageBaseUrl = 'http://$host:5173';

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
  static const String favoriteOrders = '/orders/favorites';
  static const String notifications = '/notifications';
  static const String unreadNotifications = '/notifications/unread';

  static const String login = '/auth/login';
  static const String register = '/auth/register';
}
