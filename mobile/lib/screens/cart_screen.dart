import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../state/cart.dart';
import '../utils.dart';

class CartScreen extends StatefulWidget {
  final Cart cart;

  const CartScreen({
    super.key,
    required this.cart,
  });

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final ApiService _apiService = ApiService();
  bool _submitting = false;
  String _orderType = 'DELIVERY';
  final TextEditingController _addressController =
  TextEditingController();

  @override
  void dispose() {
    _addressController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Mon panier'),
        backgroundColor: AppColors.background,
        foregroundColor: AppColors.dark,
      ),
      body: ListenableBuilder(
        listenable: widget.cart,
        builder: (context, child) {
          if (widget.cart.isEmpty) {
            return const Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.shopping_cart_outlined,
                    size: 75,
                    color: AppColors.textLight,
                  ),
                  SizedBox(height: 15),
                  Text(
                    'Votre panier est vide.',
                    style: TextStyle(
                      fontSize: 18,
                      color: AppColors.text,
                    ),
                  ),
                ],
              ),
            );
          }

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Text(
                'Mes pizzas',
                style: TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                  color: AppColors.dark,
                ),
              ),
              const SizedBox(height: 15),

              ...List.generate(
                widget.cart.items.length,
                    (index) => _buildCartItem(index),
              ),

              const SizedBox(height: 20),
              _buildOrderOptions(),
              const SizedBox(height: 20),
              _buildTotal(),
              const SizedBox(height: 25),

              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _submitting ? null : _validateOrder,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: const Text(
                    'Valider la commande',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildCartItem(int index) {
    final item = widget.cart.items[index];

    return Card(
      color: AppColors.white,
      elevation: 0,
      margin: const EdgeInsets.only(bottom: 14),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.beige),
      ),
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              item.pizza.name,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.dark,
              ),
            ),
            const SizedBox(height: 8),
            Text('Taille : ${item.size.name}'),
            Text('Pâte : ${item.dough.name}'),
            Text(
              item.toppings.isEmpty
                  ? 'Garnitures : aucune'
                  : 'Garnitures : ${item.toppings.map((t) => t.name).join(', ')}',
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                IconButton(
                  onPressed: () {
                    widget.cart.decreaseQuantity(index);
                  },
                  icon: const Icon(Icons.remove_circle_outline),
                  color: AppColors.primary,
                ),
                Text(
                  '${item.quantity}',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                IconButton(
                  onPressed: item.quantity >= Cart.maxQuantity
                      ? null
                      : () {
                          widget.cart.increaseQuantity(index);
                        },
                  icon: const Icon(Icons.add_circle_outline),
                  color: AppColors.primary,
                ),
                const Spacer(),
                Text(
                  '${item.subtotal.toStringAsFixed(2)} DT',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                    color: AppColors.primary,
                  ),
                ),
                IconButton(
                  onPressed: () {
                    widget.cart.removeItem(index);
                  },
                  icon: const Icon(Icons.delete_outline),
                  color: AppColors.error,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOrderOptions() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Type de commande',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: AppColors.dark,
          ),
        ),
        RadioGroup<String>(
          groupValue: _orderType,
          onChanged: (value) {
            if (value == null) return;

            setState(() {
              _orderType = value;
            });
          },
          child: const Column(
            children: [
              RadioListTile<String>(
                value: 'DELIVERY',
                activeColor: AppColors.primary,
                title: Text('Livraison'),
              ),
              RadioListTile<String>(
                value: 'PICKUP',
                activeColor: AppColors.primary,
                title: Text('Retrait sur place'),
              ),
            ],
          ),
        ),
        if (_orderType == 'DELIVERY')
          TextField(
            controller: _addressController,
            decoration: InputDecoration(
              labelText: 'Adresse de livraison',
              hintText: 'Exemple : Tunis, Centre-ville',
              prefixIcon: const Icon(Icons.location_on_outlined),
              filled: true,
              fillColor: AppColors.white,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildTotal() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: AppDecorations.primaryGradient,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          const Text(
            'Total à payer',
            style: TextStyle(
              color: Colors.white,
              fontSize: 17,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            '${widget.cart.total.toStringAsFixed(2)} DT',
            style: const TextStyle(
              color: Colors.white,
              fontSize: 21,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _validateOrder() async {
    final messenger = ScaffoldMessenger.of(context);

    if (_orderType == 'DELIVERY' &&
        _addressController.text.trim().isEmpty) {
      messenger.showSnackBar(
        const SnackBar(
          content: Text('Veuillez saisir votre adresse de livraison.'),
        ),
      );
      return;
    }

    setState(() => _submitting = true);

    try {
      final token = await _apiService.getToken();

      if (token == null || token.isEmpty) {
        throw Exception('Veuillez vous connecter pour commander.');
      }

      final items = widget.cart.items.map((item) {
        return {
          'pizzaId': item.pizza.id,
          'sizeId': item.size.id,
          'doughId': item.dough.id,
          'toppingIds': item.toppings.map((t) => t.id).toList(),
          'quantity': item.quantity,
        };
      }).toList();

      final created = await _apiService.createOrder(
        token: token,
        orderType: _orderType,
        deliveryAddress: _orderType == 'DELIVERY'
            ? _addressController.text.trim()
            : null,
        items: items,
      );

      widget.cart.clear();

      final orderId = created['id'];

      messenger.showSnackBar(
        SnackBar(
          content: Text(
            orderId != null
                ? 'Commande n°$orderId enregistrée avec succès !'
                : 'Commande enregistrée avec succès !',
          ),
        ),
      );

      if (mounted) Navigator.pop(context);
    } catch (e) {
      messenger.showSnackBar(
        SnackBar(
          content: Text(e.toString().replaceFirst('Exception: ', '')),
          backgroundColor: AppColors.error,
        ),
      );
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }
}