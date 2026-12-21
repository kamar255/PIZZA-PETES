import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

import '../config/api_config.dart';

import '../utils.dart';
import '../services/api_service.dart';
import '../models/models.dart';
import 'order_details_screen.dart';

class OrderHistoryScreen extends StatefulWidget {
  const OrderHistoryScreen({super.key});

  @override
  State<OrderHistoryScreen> createState() => _OrderHistoryScreenState();
}

class _OrderHistoryScreenState extends State<OrderHistoryScreen> {
  final ApiService _apiService = ApiService();

  List<Order> orders = [];

  bool isLoading = true;
  String? errorMessage;
  Set<int> favoriteIds = {};

  @override
  void initState() {
    super.initState();
    loadOrders();
  }

  // Récupération des commandes depuis le backend
  Future<void> loadOrders() async {
    setState(() {
      isLoading = true;
      errorMessage = null;
    });

    try {
      final result = await _apiService.getMyOrders();
      final favorites = await _apiService.getFavoriteOrders();

      if (!mounted) return;

      setState(() {
        orders = result;
        favoriteIds = favorites.map((order) => order.id).toSet();
        isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        errorMessage = e.toString().replaceFirst('Exception: ', '');
        isLoading = false;
      });
    }
  }

  // Ajouter ou retirer une commande des favoris
  Future<void> toggleFavorite(int id) async {
    final messenger = ScaffoldMessenger.of(context);

    try {
      final token = await _apiService.getToken();
      final response = await http.patch(
        Uri.parse('${ApiConfig.baseUrl}${ApiConfig.orders}/$id/favorite'),
        headers: {'Authorization': 'Bearer $token'},
      );

      if (response.statusCode != 200) {
        throw Exception('Erreur ${response.statusCode}');
      }

      if (!mounted) return;
      setState(() {
        if (!favoriteIds.remove(id)) favoriteIds.add(id);
      });
    } catch (_) {
      messenger.showSnackBar(
        const SnackBar(content: Text('Impossible de modifier les favoris.')),
      );
    }
  }

  // Traduction des statuts du backend
  String getStatusLabel(String status) {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'En attente';

      case 'CONFIRMED':
        return 'Confirmée';

      case 'PREPARING':
        return 'En préparation';

      case 'READY':
        return 'Prête';

      case 'OUT_FOR_DELIVERY':
        return 'En livraison';

      case 'DELIVERED':
        return 'Livrée';

      case 'CANCELLED':
        return 'Annulée';

      default:
        return status;
    }
  }

  Color getStatusColor(String status) {
    switch (status.toUpperCase()) {
      case 'DELIVERED':
        return Colors.green;

      case 'OUT_FOR_DELIVERY':
        return Colors.blue;

      case 'PREPARING':
        return Colors.orange;

      case 'READY':
        return Colors.teal;

      case 'CONFIRMED':
        return Colors.indigo;

      case 'PENDING':
        return Colors.deepOrange;

      case 'CANCELLED':
        return Colors.red;

      default:
        return Colors.grey;
    }
  }

  // Formater la date
  String formatDate(DateTime? date) {
    if (date == null) return 'Date indisponible';

    final localDate = date.toLocal();

    final day = localDate.day.toString().padLeft(2, '0');
    final month = localDate.month.toString().padLeft(2, '0');
    final year = localDate.year;

    return '$day/$month/$year';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,

      appBar: AppBar(
        title: const Text(
          'Historique des commandes',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 19),
        ),
        backgroundColor: AppColors.background,

        actions: [
          IconButton(
            onPressed: loadOrders,
            icon: const Icon(Icons.refresh),
            tooltip: 'Actualiser',
          ),
        ],
      ),

      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    // Chargement
    if (isLoading) {
      return const Center(
        child: CircularProgressIndicator(color: AppColors.primary),
      );
    }

    // Erreur
    if (errorMessage != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),

          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 65, color: AppColors.error),

              const SizedBox(height: 15),

              Text(
                errorMessage!,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 15, color: AppColors.text),
              ),

              const SizedBox(height: 20),

              ElevatedButton.icon(
                onPressed: loadOrders,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ),
        ),
      );
    }

    // Aucune commande
    if (orders.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.receipt_long,
              size: 65,
              color: AppColors.textLight,
            ),

            const SizedBox(height: 15),

            const Text(
              'Aucune commande pour le moment.',
              style: TextStyle(fontSize: 16, color: AppColors.text),
            ),

            const SizedBox(height: 15),

            TextButton(onPressed: loadOrders, child: const Text('Actualiser')),
          ],
        ),
      );
    }

    // Affichage des commandes
    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: loadOrders,

      child: ListView(
        padding: const EdgeInsets.all(16),

        children: [
          const Text(
            'Mes commandes précédentes',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.dark,
            ),
          ),

          const SizedBox(height: 8),

          const Text(
            'Consultez vos anciennes commandes.',
            style: TextStyle(color: AppColors.textLight, fontSize: 14),
          ),

          const SizedBox(height: 20),

          ...orders.map((order) => _buildOrderCard(context, order)),
        ],
      ),
    );
  }

  Widget _buildOrderCard(BuildContext context, Order order) {
    final statusColor = getStatusColor(order.status);

    return Card(
      color: AppColors.white,
      elevation: 0,
      margin: const EdgeInsets.only(bottom: 16),

      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: AppColors.beige),
      ),

      child: Padding(
        padding: const EdgeInsets.all(16),

        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,

          children: [
            // Numéro et statut
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,

              children: [
                Text(
                  'Commande #${order.id}',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 17,
                    color: AppColors.dark,
                  ),
                ),

                Flexible(
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),

                    decoration: BoxDecoration(
                      color: statusColor.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),

                    child: Text(
                      getStatusLabel(order.status),
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: statusColor,
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 14),

            // Date
            Row(
              children: [
                const Icon(
                  Icons.calendar_today,
                  size: 17,
                  color: AppColors.textLight,
                ),

                const SizedBox(width: 8),

                Text(
                  formatDate(order.orderDate),
                  style: const TextStyle(color: AppColors.text, fontSize: 13),
                ),
              ],
            ),

            const SizedBox(height: 10),

            // Quantité
            Row(
              children: [
                const Icon(
                  Icons.local_pizza,
                  size: 19,
                  color: AppColors.primary,
                ),

                const SizedBox(width: 8),

                Text(
                  '${order.totalQuantity} pizzas',
                  style: const TextStyle(color: AppColors.text, fontSize: 14),
                ),
              ],
            ),

            const Divider(height: 25, color: AppColors.beige),

            // Prix total
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,

              children: [
                const Text(
                  'Prix total',
                  style: TextStyle(color: AppColors.text, fontSize: 14),
                ),

                Text(
                  '${order.totalPrice.toStringAsFixed(3)} DT',
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primary,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 12),

            // Bouton favori
            Align(
              alignment: Alignment.centerRight,
              child: TextButton.icon(
                onPressed: () => toggleFavorite(order.id),
                icon: Icon(
                  favoriteIds.contains(order.id)
                      ? Icons.favorite
                      : Icons.favorite_border,
                  size: 18,
                ),
                label: Text(
                  favoriteIds.contains(order.id)
                      ? 'Retirer des favoris'
                      : 'Ajouter aux favoris',
                ),
                style: TextButton.styleFrom(foregroundColor: AppColors.primary),
              ),
            ),

            // Bouton PP19.3
            Align(
              alignment: Alignment.centerRight,

              child: TextButton.icon(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => OrderDetailsScreen(order: order),
                    ),
                  );
                },

                icon: const Icon(Icons.visibility_outlined, size: 18),

                label: const Text('Voir les détails'),

                style: TextButton.styleFrom(foregroundColor: AppColors.primary),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
