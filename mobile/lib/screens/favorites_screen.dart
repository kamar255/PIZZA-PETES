
import 'package:flutter/material.dart';

import '../models/models.dart';
import '../services/api_service.dart';
import '../utils.dart';

class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({
    super.key,
    List<Pizza> favoritePizzas = const [],
  });

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  final ApiService _apiService = ApiService();

  Map<String, dynamic>? _favoritePizza;
  bool _loading = true;
  String _error = '';

  @override
  void initState() {
    super.initState();
    _loadFavoritePizza();
  }

  Future<void> _loadFavoritePizza() async {
    setState(() {
      _loading = true;
      _error = '';
    });

    try {
      final data = await _apiService.getFavoritePizza();

      if (!mounted) return;

      setState(() {
        _favoritePizza = data;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;

      final message = e.toString();

      setState(() {
        _favoritePizza = null;

        if (message.toLowerCase().contains(
              'aucune pizza favorite',
            )) {
          _error = '';
        } else {
          _error = message.replaceFirst('Exception: ', '');
        }

        _loading = false;
      });
    }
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

    return Uri.parse('http://10.0.2.2:5173')
        .resolve(path)
        .toString();
  }

  String _getValue(dynamic value) {
    if (value == null || value.toString().trim().isEmpty) {
      return 'Non disponible';
    }

    return value.toString();
  }

  List<dynamic> _getToppings() {
    final toppings = _favoritePizza?['toppings'];

    if (toppings is List) {
      return toppings;
    }

    return [];
  }

  Widget _buildDetail(String label, dynamic value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 9),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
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
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              _getValue(value),
              textAlign: TextAlign.end,
              style: const TextStyle(
                color: AppColors.dark,
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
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
              child: CircularProgressIndicator(
                color: AppColors.primary,
              ),
            )
          : _error.isNotEmpty
              ? _buildErrorState()
              : _favoritePizza == null
                  ? _buildEmptyState()
                  : _buildFavoriteCard(),
    );
  }

  Widget _buildFavoriteCard() {
    final pizza = _favoritePizza!;
    final imageUrl = _getImageUrl(
      pizza['imageUrl']?.toString(),
    );

    final toppings = _getToppings();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'Votre pizza préférée ❤️',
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
                      _getValue(pizza['pizzaName']),
                      style: const TextStyle(
                        color: AppColors.dark,
                        fontSize: 21,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 18),

                    _buildDetail('Taille', pizza['sizeName']),
                    _buildDetail('Pâte', pizza['doughName']),
                    _buildDetail('Quantité', pizza['quantity']),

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

                    if (toppings.isEmpty)
                      const Text(
                        'Aucune garniture',
                        style: TextStyle(
                          color: AppColors.textLight,
                          fontSize: 14,
                        ),
                      )
                    else
                      ...toppings.map((topping) {
                        final name = topping is Map
                            ? topping['name'] ??
                                topping['toppingName'] ??
                                topping['label']
                            : topping;

                        return Padding(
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
                                  _getValue(name),
                                  style: const TextStyle(
                                    color: AppColors.text,
                                    fontSize: 14,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      }),

                    const Divider(height: 25),

                    _buildDetail(
                      'Prix unitaire',
                      pizza['unitPrice'] == null
                          ? null
                          : '${pizza['unitPrice']} ${AppConstants.currency}',
                    ),

                    _buildDetail(
                      'Total',
                      pizza['subtotal'] == null
                          ? null
                          : '${pizza['subtotal']} ${AppConstants.currency}',
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(25),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.favorite_border,
              size: 85,
              color: AppColors.primary,
            ),
            const SizedBox(height: 20),
            const Text(
              'Aucun favori pour le moment',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: AppColors.dark,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Passez une commande pour retrouver votre pizza préférée ici.',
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
              onPressed: _loadFavoritePizza,
              child: const Text('Réessayer'),
            ),
          ],
        ),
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
