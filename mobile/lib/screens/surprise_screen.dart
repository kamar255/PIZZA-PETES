import 'dart:math';

import 'package:flutter/material.dart';

import '../config/api_config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../state/cart.dart';
import '../utils.dart';

// PP7 : « Surprise me » - pizza générée au hasard
class SurpriseScreen extends StatefulWidget {
  final Cart cart;

  const SurpriseScreen({
    super.key,
    required this.cart,
  });

  @override
  State<SurpriseScreen> createState() => _SurpriseScreenState();
}

class _SurpriseScreenState extends State<SurpriseScreen> {
  final ApiService _apiService = ApiService();
  final Random _random = Random();

  List<Pizza> _pizzas = [];
  List<PizzaSize> _sizes = [];
  List<Dough> _doughs = [];
  List<Topping> _allToppings = [];

  Pizza? _pizza;
  PizzaSize? _size;
  Dough? _dough;
  List<Topping> _toppings = [];

  bool _loading = true;
  String _error = '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  // PP7.2 : récupérer les tailles, pâtes, garnitures (et pizzas)
  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = '';
    });

    try {
      final pizzas = await _apiService.getPizzas();
      final sizes = await _apiService.getSizes();
      final doughs = await _apiService.getDoughs();
      final toppings = await _apiService.getToppings();

      if (!mounted) return;

      if (pizzas.isEmpty || sizes.isEmpty || doughs.isEmpty) {
        setState(() {
          _error = 'Impossible de générer une pizza. '
              'Vérifiez les données disponibles.';
          _loading = false;
        });
        return;
      }

      _pizzas = pizzas;
      _sizes = sizes;
      _doughs = doughs;
      _allToppings = toppings;

      _generate();

      setState(() => _loading = false);
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  // PP7.3 : génération aléatoire (1 à 3 garnitures, comme sur le web)
  void _generate() {
    final shuffled = [..._allToppings]..shuffle(_random);
    final count = shuffled.isEmpty
        ? 0
        : min(shuffled.length, _random.nextInt(3) + 1);

    setState(() {
      _pizza = _pizzas[_random.nextInt(_pizzas.length)];
      _size = _sizes[_random.nextInt(_sizes.length)];
      _dough = _doughs[_random.nextInt(_doughs.length)];
      _toppings = shuffled.take(count).toList();
    });
  }

  // PP7.4 : prix de la pizza générée
  double get _totalPrice {
    if (_pizza == null || _size == null || _dough == null) return 0;

    final toppingsPrice = _toppings.fold<double>(
      0,
          (total, topping) => total + topping.price,
    );

    return _pizza!.price +
        _size!.extraPrice +
        _dough!.extraPrice +
        toppingsPrice;
  }

  void _addToCart() {
    final added = widget.cart.addItem(
      pizza: _pizza!,
      size: _size!,
      dough: _dough!,
      toppings: _toppings,
    );

    ScaffoldMessenger.of(context).hideCurrentSnackBar();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          added
              ? 'Pizza surprise ajoutée au panier.'
              : 'Maximum ${Cart.maxQuantity} pizzas identiques.',
        ),
        duration: const Duration(seconds: 2),
      ),
    );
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Surprise me 🎲',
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
          ? _buildError()
          : _buildResult(),
    );
  }

  Widget _buildError() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(25),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 60, color: Colors.red),
            const SizedBox(height: 14),
            Text(
              _error,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.text),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: _load,
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }

  // PP7.5 : afficher la pizza générée et ses caractéristiques
  Widget _buildResult() {
    final pizza = _pizza!;
    final imageUrl = _getImageUrl(pizza.imageUrl);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'Votre pizza surprise',
          style: TextStyle(
            color: AppColors.dark,
            fontSize: 21,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 15),
        Card(
          color: AppColors.white,
          margin: EdgeInsets.zero,
          elevation: 0,
          clipBehavior: Clip.antiAlias,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
            side: const BorderSide(color: AppColors.beige),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (imageUrl != null)
                Image.network(
                  imageUrl,
                  height: 180,
                  width: double.infinity,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) =>
                      _imagePlaceholder(),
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
                        fontSize: 21,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    if (pizza.description.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Text(
                        pizza.description,
                        style: const TextStyle(
                          color: AppColors.textLight,
                          fontSize: 13,
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    _detail('Taille', _size!.name),
                    _detail('Pâte', _dough!.name),
                    const Divider(height: 22),
                    const Text(
                      'Garnitures',
                      style: TextStyle(
                        color: AppColors.dark,
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 10),
                    if (_toppings.isEmpty)
                      const Text(
                        'Aucune garniture',
                        style: TextStyle(
                          color: AppColors.textLight,
                          fontSize: 14,
                        ),
                      )
                    else
                      ..._toppings.map(
                            (topping) => Padding(
                          padding: const EdgeInsets.only(bottom: 7),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.check_circle,
                                size: 17,
                                color: AppColors.primary,
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  topping.name,
                                  style: const TextStyle(
                                    color: AppColors.text,
                                    fontSize: 14,
                                  ),
                                ),
                              ),
                              Text(
                                '+ ${topping.price.toStringAsFixed(2)} '
                                    '${AppConstants.currency}',
                                style: const TextStyle(
                                  color: AppColors.textLight,
                                  fontSize: 13,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    const Divider(height: 25),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Prix total',
                          style: TextStyle(
                            color: AppColors.dark,
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          '${_totalPrice.toStringAsFixed(2)} '
                              '${AppConstants.currency}',
                          style: const TextStyle(
                            color: AppColors.primary,
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            onPressed: _addToCart,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 15),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(30),
              ),
            ),
            child: const Text(
              'Ajouter au panier',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
            ),
          ),
        ),
        const SizedBox(height: 10),
        SizedBox(
          width: double.infinity,
          child: OutlinedButton.icon(
            onPressed: _generate,
            icon: const Icon(Icons.casino),
            label: const Text('Une autre surprise'),
            style: OutlinedButton.styleFrom(
              foregroundColor: AppColors.primary,
              side: const BorderSide(color: AppColors.primary),
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(30),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _detail(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 9),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: const TextStyle(
                color: AppColors.textLight,
                fontSize: 14,
              ),
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              color: AppColors.dark,
              fontSize: 14,
              fontWeight: FontWeight.w600,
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