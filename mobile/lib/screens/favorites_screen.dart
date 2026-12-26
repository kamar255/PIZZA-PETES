import 'package:flutter/material.dart';

import '../config/api_config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../state/cart.dart';
import '../utils.dart';

class FavoritesScreen extends StatefulWidget {
  final Cart cart;

  const FavoritesScreen({
    super.key,
    required this.cart,
  });

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  final ApiService _apiService = ApiService();

  List<Order> _orders = [];
  bool _isMostOrdered = false;
  bool _loading = true;
  String _error = '';
  int? _addingId;

  @override
  void initState() {
    super.initState();
    _loadFavorites();
  }

  ScaffoldMessengerState? _messenger;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _messenger = ScaffoldMessenger.of(context);
  }

  @override
  void dispose() {
    // Ne pas laisser un message affiché sur les autres écrans
    _messenger?.clearSnackBars();
    super.dispose();
  }

  // Charger toutes les commandes favorites (comme sur le web)
  Future<void> _loadFavorites() async {
    setState(() {
      _loading = true;
      _error = '';
    });

    try {
      var orders = await _apiService.getFavoriteOrders();
      var mostOrdered = false;

      // Aucune commande favorite : pizza la plus commandée
      if (orders.isEmpty) {
        try {
          final data = await _apiService.getFavoritePizza();
          final item = OrderItem.fromJson(data);

          orders = [
            Order(
              id: 0,
              totalPrice: item.unitPrice * item.quantity,
              status: 'FAVORITE',
              items: [item],
            ),
          ];
          mostOrdered = true;
        } catch (_) {
          orders = [];
        }
      }

      if (!mounted) return;

      setState(() {
        _orders = orders;
        _isMostOrdered = mostOrdered;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _orders = [];
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  // Ajouter tous les articles d'une commande favorite au panier
  Future<void> _reorder(Order order) async {
    setState(() => _addingId = order.id);

    try {
      final pizzas = await _apiService.getPizzas();
      final sizes = await _apiService.getSizes();
      final doughs = await _apiService.getDoughs();
      final toppings = await _apiService.getToppings();

      final toAdd = <CartItem>[];

      for (final item in order.items) {
        final pizza = _firstOrNull(pizzas, (p) => p.id == item.pizzaId);
        final size = _firstOrNull(
          sizes,
              (s) => s.name.toLowerCase() == (item.sizeName ?? '').toLowerCase(),
        );
        final dough = _firstOrNull(
          doughs,
              (d) => d.name.toLowerCase() == (item.doughName ?? '').toLowerCase(),
        );

        if (pizza == null || size == null || dough == null) {
          throw Exception(
            '« ${item.pizzaName} » n\'est plus disponible '
                'avec cette composition.',
          );
        }

        final selectedToppings = <Topping>[];

        for (final t in item.toppings) {
          final topping = _firstOrNull(toppings, (x) => x.id == t.id);

          if (topping == null) {
            throw Exception(
              'La garniture « ${t.name} » n\'est plus disponible.',
            );
          }

          selectedToppings.add(topping);
        }

        toAdd.add(
          CartItem(
            pizza: pizza,
            size: size,
            dough: dough,
            toppings: selectedToppings,
            quantity: item.quantity > 0 ? item.quantity : 1,
          ),
        );
      }

      var limitReached = false;

      for (final cartItem in toAdd) {
        for (var i = 0; i < cartItem.quantity; i++) {
          final added = widget.cart.addItem(
            pizza: cartItem.pizza,
            size: cartItem.size,
            dough: cartItem.dough,
            toppings: cartItem.toppings,
          );
          if (!added) limitReached = true;
        }
      }

      if (!mounted) return;

      ScaffoldMessenger.of(context).hideCurrentSnackBar();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            limitReached
                ? 'Panier limité à ${Cart.maxQuantity} pizzas identiques.'
                : 'Favorite ajoutée au panier.',
          ),
          duration: const Duration(seconds: 2),
        ),
      );
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(e.toString().replaceFirst('Exception: ', '')),
          backgroundColor: AppColors.error,
        ),
      );
    } finally {
      if (mounted) setState(() => _addingId = null);
    }
  }

  T? _firstOrNull<T>(List<T> list, bool Function(T) test) {
    for (final element in list) {
      if (test(element)) return element;
    }
    return null;
  }

  String? _getImageUrl(String? imagePath) {
    if (imagePath == null || imagePath.trim().isEmpty) {
      return null;
    }

    if (imagePath.startsWith('http://') ||
        imagePath.startsWith('https://')) {
      return imagePath;
    }

    final path = imagePath.startsWith('/') ? imagePath : '/$imagePath';

    return Uri.parse(ApiConfig.imageBaseUrl).resolve(path).toString();
  }

  String _money(double value) =>
      '${value.toStringAsFixed(2)} ${AppConstants.currency}';

  String _date(DateTime? date) {
    if (date == null) return 'Date inconnue';

    final d = date.day.toString().padLeft(2, '0');
    final m = date.month.toString().padLeft(2, '0');

    return '$d/$m/${date.year}';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Mes favoris',
          style: TextStyle(
            color: AppColors.primary,
            fontWeight: FontWeight.bold,
            fontSize: 23,
          ),
        ),
      ),
      body: _loading
          ? const Center(
        child: CircularProgressIndicator(color: AppColors.primary),
      )
          : _error.isNotEmpty
          ? _buildErrorState()
          : _orders.isEmpty
          ? _buildEmptyState()
          : _buildList(),
    );
  }

  Widget _buildList() {
    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: _loadFavorites,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Choisissez votre favorite ❤️',
            style: TextStyle(
              color: AppColors.dark,
              fontSize: 21,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            _isMostOrdered
                ? 'Votre pizza la plus commandée'
                : '${_orders.length} commande'
                '${_orders.length > 1 ? 's' : ''} favorite'
                '${_orders.length > 1 ? 's' : ''} enregistrée'
                '${_orders.length > 1 ? 's' : ''}',
            style: const TextStyle(
              color: AppColors.textLight,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 15),
          ..._orders.map(_buildOrderCard),
        ],
      ),
    );
  }

  Widget _buildOrderCard(Order order) {
    final adding = _addingId == order.id;

    return Card(
      color: AppColors.white,
      margin: const EdgeInsets.only(bottom: 14),
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: AppColors.beige),
      ),
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _isMostOrdered
                            ? 'Pizza la plus commandée'
                            : 'Commande #${order.id}',
                        style: const TextStyle(
                          color: AppColors.dark,
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      if (!_isMostOrdered)
                        Text(
                          _date(order.orderDate),
                          style: const TextStyle(
                            color: AppColors.textLight,
                            fontSize: 13,
                          ),
                        ),
                    ],
                  ),
                ),
                Text(
                  _money(order.totalPrice),
                  style: const TextStyle(
                    color: AppColors.primary,
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ...order.items.map(_buildItem),
            const SizedBox(height: 4),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: adding ? null : () => _reorder(order),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(30),
                  ),
                ),
                child: adding
                    ? const SizedBox(
                  height: 18,
                  width: 18,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: Colors.white,
                  ),
                )
                    : const Text(
                  'Commander cette favorite',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildItem(OrderItem item) {
    final imageUrl = _getImageUrl(item.imageUrl);

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: imageUrl != null
                ? Image.network(
              imageUrl,
              width: 70,
              height: 70,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) =>
                  _imagePlaceholder(),
            )
                : _imagePlaceholder(),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${item.quantity} × ${item.pizzaName}',
                  style: const TextStyle(
                    color: AppColors.dark,
                    fontSize: 15,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  'Taille : ${item.sizeName ?? '-'} · '
                      'Pâte : ${item.doughName ?? '-'}',
                  style: const TextStyle(
                    color: AppColors.textLight,
                    fontSize: 13,
                  ),
                ),
                if (item.toppings.isNotEmpty)
                  Text(
                    'Garnitures : ${item.toppings.map((t) => t.name).join(', ')}',
                    style: const TextStyle(
                      color: AppColors.textLight,
                      fontSize: 13,
                    ),
                  ),
                const SizedBox(height: 3),
                Text(
                  '${_money(item.unitPrice)} / pièce',
                  style: const TextStyle(
                    color: AppColors.dark,
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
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
      height: 70,
      width: 70,
      color: AppColors.cream,
      child: const Icon(
        Icons.local_pizza,
        size: 32,
        color: AppColors.primary,
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(25),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: const [
            Icon(
              Icons.favorite_border,
              size: 85,
              color: AppColors.primary,
            ),
            SizedBox(height: 20),
            Text(
              'Aucun favori pour le moment',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: AppColors.dark,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 10),
            Text(
              'Ajoutez une commande à vos favoris depuis l\'historique.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: AppColors.textLight,
                fontSize: 14,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(25),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              size: 65,
              color: Colors.red,
            ),
            const SizedBox(height: 15),
            const Text(
              'Impossible de charger les favoris',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: AppColors.dark,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 10),
            Text(
              _error,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: AppColors.textLight,
                fontSize: 13,
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: _loadFavorites,
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }
}