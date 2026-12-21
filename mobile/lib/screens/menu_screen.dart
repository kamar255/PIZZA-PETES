import 'dart:async';

import 'package:flutter/material.dart';

import '../config/api_config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../state/cart.dart';
import '../utils.dart';
import '../widgets/cart_button.dart';
import 'cart_screen.dart';
import 'compose_screen.dart';
import 'favorites_screen.dart';
import 'notifications_screen.dart';
import 'order_history_screen.dart';
import 'orders_screen.dart';
import 'surprise_screen.dart';

class MenuScreen extends StatefulWidget {
  final Cart cart;
  final VoidCallback onLogout;

  const MenuScreen({
    super.key,
    required this.cart,
    required this.onLogout,
  });

  @override
  State<MenuScreen> createState() => _MenuScreenState();
}

class _MenuScreenState extends State<MenuScreen> {
  final ApiService _apiService = ApiService();

  late Future<List<Pizza>> _pizzasFuture;

  Timer? _notificationTimer;
  int _unreadCount = 0;

  @override
  void initState() {
    super.initState();
    _pizzasFuture = _apiService.getPizzas();

    // Notifications : première lecture puis rafraîchissement automatique
    _loadUnreadCount();
    _notificationTimer = Timer.periodic(
      const Duration(seconds: 30),
          (_) => _loadUnreadCount(),
    );
  }

  @override
  void dispose() {
    _notificationTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadUnreadCount() async {
    try {
      final count = await _apiService.getUnreadNotificationsCount();

      if (!mounted) return;

      setState(() => _unreadCount = count);
    } catch (_) {
      // Pas de connexion ou session expirée : on ignore silencieusement
    }
  }

  void _openSurprise() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => SurpriseScreen(cart: widget.cart),
      ),
    );
  }

  Future<void> _openNotifications() async {
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const NotificationsScreen(),
      ),
    );

    _loadUnreadCount();
  }

  void _reloadPizzas() {
    setState(() {
      _pizzasFuture = _apiService.getPizzas();
    });
  }

  String? _getImageUrl(String? imagePath) {
    if (imagePath == null || imagePath.trim().isEmpty) {
      return null;
    }

    if (imagePath.startsWith('http://') ||
        imagePath.startsWith('https://')) {
      return imagePath;
    }

    final path = imagePath.startsWith('/')
        ? imagePath
        : '/$imagePath';

    return Uri.parse(ApiConfig.imageBaseUrl)
        .resolve(path)
        .toString();
  }

  void _openCompose(Pizza pizza) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => ComposeScreen(
          pizza: pizza,
          cart: widget.cart,
        ),
      ),
    );
  }

  void _openCart() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => CartScreen(
          cart: widget.cart,
        ),
      ),
    );
  }

  void _openFavorites() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => FavoritesScreen(
          cart: widget.cart,
        ),
      ),
    );
  }

  void _openHistory() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const OrderHistoryScreen(),
      ),
    );
  }

  void _openOrders() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const OrdersScreen(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          "Pizza Pete's",
          style: TextStyle(
            color: AppColors.primary,
            fontWeight: FontWeight.bold,
            fontSize: 23,
          ),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: IconButton(
              onPressed: _openFavorites,
              tooltip: 'Mes favoris',
              style: IconButton.styleFrom(
                backgroundColor: AppColors.cream,
                foregroundColor: AppColors.primary,
              ),
              icon: const Icon(
                Icons.favorite,
                size: 26,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: IconButton(
              onPressed: _openOrders,
              tooltip: 'Mes commandes',
              style: IconButton.styleFrom(
                backgroundColor: AppColors.cream,
                foregroundColor: AppColors.primary,
              ),
              icon: const Icon(
                Icons.receipt_long,
                size: 26,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: IconButton(
              onPressed: _openHistory,
              tooltip: 'Historique',
              style: IconButton.styleFrom(
                backgroundColor: AppColors.cream,
                foregroundColor: AppColors.primary,
              ),
              icon: const Icon(
                Icons.history,
                size: 26,
              ),
            ),
          ),
          CartButton(
            cart: widget.cart,
            onPressed: _openCart,
          ),
          IconButton(
            tooltip: 'Se déconnecter',
            onPressed: widget.onLogout,
            icon: const Icon(Icons.logout, color: AppColors.primary),
          ),
          const SizedBox(width: 10),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          _reloadPizzas();
          await _pizzasFuture;
        },
        child: FutureBuilder<List<Pizza>>(
          future: _pizzasFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(
                child: CircularProgressIndicator(
                  color: AppColors.primary,
                ),
              );
            }

            if (snapshot.hasError) {
              return ListView(
                children: [
                  const SizedBox(height: 120),
                  const Icon(
                    Icons.wifi_off,
                    size: 55,
                    color: AppColors.textLight,
                  ),
                  const SizedBox(height: 15),
                  const Center(
                    child: Text(
                      'Impossible de charger les pizzas.',
                      style: TextStyle(
                        color: AppColors.dark,
                        fontSize: 16,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Center(
                    child: ElevatedButton(
                      onPressed: _reloadPizzas,
                      child: const Text('Réessayer'),
                    ),
                  ),
                ],
              );
            }

            final pizzas = snapshot.data ?? [];

            if (pizzas.isEmpty) {
              return const Center(
                child: Text(
                  'Aucune pizza disponible pour le moment.',
                ),
              );
            }

            return ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Container(
                  padding: const EdgeInsets.all(22),
                  decoration: AppDecorations.primaryGradient,
                  child: const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Bienvenue chez Pizza Pete’s !',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 22,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Découvrez nos pizzas et composez votre préférée.',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _openSurprise,
                        icon: const Icon(Icons.casino),
                        label: const Text('Surprise me'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(30),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _openNotifications,
                        icon: Badge(
                          label: Text('$_unreadCount'),
                          isLabelVisible: _unreadCount > 0,
                          child: const Icon(Icons.notifications),
                        ),
                        label: const Text('Notifications'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.primary,
                          side: const BorderSide(color: AppColors.primary),
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(30),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 25),
                const Text(
                  'Notre menu',
                  style: TextStyle(
                    color: AppColors.dark,
                    fontSize: 23,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 15),
                ...pizzas.map((pizza) => _buildPizzaCard(pizza)),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _buildPizzaCard(Pizza pizza) {
    final imageUrl = _getImageUrl(pizza.imageUrl);

    return Card(
      color: AppColors.white,
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: AppColors.beige),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (imageUrl != null)
            Image.network(
              imageUrl,
              height: 180,
              width: double.infinity,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return _imagePlaceholder();
              },
            )
          else
            _imagePlaceholder(),
          Padding(
            padding: const EdgeInsets.all(15),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  pizza.name,
                  style: const TextStyle(
                    color: AppColors.dark,
                    fontSize: 19,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 7),
                Text(
                  pizza.description,
                  style: const TextStyle(
                    color: AppColors.text,
                    fontSize: 13,
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${pizza.price.toStringAsFixed(2)} ${AppConstants.currency}',
                      style: const TextStyle(
                        color: AppColors.primary,
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    ElevatedButton.icon(
                      onPressed: () => _openCompose(pizza),
                      icon: const Icon(Icons.add),
                      label: const Text('Personnaliser'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _imagePlaceholder() {
    return Container(
      height: 180,
      width: double.infinity,
      color: AppColors.cream,
      child: const Icon(
        Icons.local_pizza,
        size: 65,
        color: AppColors.primary,
      ),
    );
  }
}