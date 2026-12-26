import 'package:flutter/material.dart';

import '../models/models.dart';
import '../services/api_service.dart';
import '../state/cart.dart';
import '../utils.dart';

class ComposeScreen extends StatefulWidget {
  final Pizza pizza;
  final Cart cart;

  const ComposeScreen({
    super.key,
    required this.pizza,
    required this.cart,
  });

  @override
  State<ComposeScreen> createState() => _ComposeScreenState();
}

class _ComposeScreenState extends State<ComposeScreen> {
  final ApiService _apiService = ApiService();

  PizzaSize? _selectedSize;
  Dough? _selectedDough;
  final List<Topping> _selectedToppings = [];

  List<PizzaSize> _sizes = [];
  List<Dough> _doughs = [];
  List<Topping> _toppings = [];

  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadOptions();
  }

  Future<void> _loadOptions() async {
    try {
      final results = await Future.wait([
        _apiService.getSizes(),
        _apiService.getDoughs(),
        _apiService.getToppings(),
      ]);

      if (!mounted) return;

      setState(() {
        _sizes = results[0] as List<PizzaSize>;
        _doughs = results[1] as List<Dough>;
        _toppings = results[2] as List<Topping>;

        if (_sizes.isNotEmpty) {
          _selectedSize = _sizes.first;
        }

        if (_doughs.isNotEmpty) {
          _selectedDough = _doughs.first;
        }

        _isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  double get _totalPrice {
    final sizePrice = _selectedSize?.extraPrice ?? 0;
    final doughPrice = _selectedDough?.extraPrice ?? 0;

    final toppingsPrice = _selectedToppings.fold<double>(
      0,
      (total, topping) => total + topping.price,
    );

    return widget.pizza.price + sizePrice + doughPrice + toppingsPrice;
  }

  void _addToCart() {
    if (_selectedSize == null || _selectedDough == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Veuillez choisir une taille et une pâte.'),
        ),
      );
      return;
    }

    final added = widget.cart.addItem(
      pizza: widget.pizza,
      size: _selectedSize!,
      dough: _selectedDough!,
      toppings: _selectedToppings,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          added
              ? 'Pizza ajoutée au panier !'
              : 'Maximum ${Cart.maxQuantity} pizzas identiques.',
        ),
        backgroundColor: added ? AppColors.success : AppColors.primary,
      ),
    );

    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Personnaliser ma pizza'),
        backgroundColor: AppColors.background,
        foregroundColor: AppColors.dark,
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(
                color: AppColors.primary,
              ),
            )
          : _error != null
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.error_outline,
                          size: 50,
                          color: AppColors.error,
                        ),
                        const SizedBox(height: 12),
                        const Text('Impossible de charger les options.'),
                        const SizedBox(height: 12),
                        ElevatedButton(
                          onPressed: () {
                            setState(() {
                              _isLoading = true;
                              _error = null;
                            });
                            _loadOptions();
                          },
                          child: const Text('Réessayer'),
                        ),
                      ],
                    ),
                  ),
                )
              : _buildContent(),
      bottomNavigationBar: !_isLoading && _error == null
          ? _buildBottomBar()
          : null,
    );
  }

  Widget _buildContent() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Text(
          widget.pizza.name,
          style: const TextStyle(
            fontSize: 25,
            fontWeight: FontWeight.bold,
            color: AppColors.dark,
          ),
        ),
        const SizedBox(height: 8),
        Text(
          widget.pizza.description,
          style: const TextStyle(color: AppColors.text),
        ),
        const SizedBox(height: 25),

        _buildSectionTitle('1. Choisir la taille'),

        RadioGroup<int>(
          groupValue: _selectedSize?.id,
          onChanged: (value) {
            if (value == null) return;

            setState(() {
              _selectedSize = _sizes.firstWhere(
                (size) => size.id == value,
              );
            });
          },
          child: Column(
            children: _sizes.map(
              (size) => RadioListTile<int>(
                value: size.id,
                activeColor: AppColors.primary,
                title: Text(size.name),
                subtitle: Text(
                  size.extraPrice == 0
                      ? 'Sans supplément'
                      : '+ ${size.extraPrice.toStringAsFixed(2)} DT',
                ),
              ),
            ).toList(),
          ),
        ),

        const Divider(height: 30),

        _buildSectionTitle('2. Choisir la pâte'),

        RadioGroup<int>(
          groupValue: _selectedDough?.id,
          onChanged: (value) {
            if (value == null) return;

            setState(() {
              _selectedDough = _doughs.firstWhere(
                (dough) => dough.id == value,
              );
            });
          },
          child: Column(
            children: _doughs.map(
              (dough) => RadioListTile<int>(
                value: dough.id,
                activeColor: AppColors.primary,
                title: Text(dough.name),
                subtitle: Text(
                  dough.extraPrice == 0
                      ? 'Sans supplément'
                      : '+ ${dough.extraPrice.toStringAsFixed(2)} DT',
                ),
              ),
            ).toList(),
          ),
        ),

        const Divider(height: 30),

        _buildSectionTitle('3. Ajouter des garnitures'),

        ..._toppings.map(
          (topping) => CheckboxListTile(
            value: _selectedToppings.any((t) => t.id == topping.id),
            activeColor: AppColors.primary,
            title: Text(topping.name),
            subtitle: Text(
              '+ ${topping.price.toStringAsFixed(2)} DT',
            ),
            onChanged: (checked) {
              setState(() {
                if (checked == true) {
                  _selectedToppings.add(topping);
                } else {
                  _selectedToppings.removeWhere(
                    (t) => t.id == topping.id,
                  );
                }
              });
            },
          ),
        ),
      ],
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Text(
        title,
        style: const TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.bold,
          color: AppColors.primary,
        ),
      ),
    );
  }

  Widget _buildBottomBar() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(
          top: BorderSide(color: AppColors.beige),
        ),
      ),
      child: SafeArea(
        child: Row(
          children: [
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Prix total',
                    style: TextStyle(color: AppColors.textLight),
                  ),
                  Text(
                    '${_totalPrice.toStringAsFixed(2)} DT',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                ],
              ),
            ),
            ElevatedButton.icon(
              onPressed: _sizes.isEmpty || _doughs.isEmpty
                  ? null
                  : _addToCart,
              icon: const Icon(Icons.shopping_cart_outlined),
              label: const Text('Ajouter au panier'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(
                  horizontal: 18,
                  vertical: 14,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}