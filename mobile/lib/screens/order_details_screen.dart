import 'package:flutter/material.dart';

import '../utils.dart';
import '../models/models.dart';

class OrderDetailsScreen extends StatelessWidget {
  final Order order;

  const OrderDetailsScreen({super.key, required this.order});

  // Traduire le statut de la commande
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

  String formatDate(DateTime? date) {
    if (date == null) return 'Date indisponible';

    final localDate = date.toLocal();

    final day = localDate.day.toString().padLeft(2, '0');
    final month = localDate.month.toString().padLeft(2, '0');
    final year = localDate.year;

    return '$day/$month/$year';
  }

  String getOrderTypeLabel(String? type) {
    switch (type?.toUpperCase()) {
      case 'DELIVERY':
        return 'Livraison';
      case 'PICKUP':
        return 'Retrait sur place';
      default:
        return type ?? 'Non précisé';
    }
  }

  @override
  Widget build(BuildContext context) {
    final statusColor = getStatusColor(order.status);

    return Scaffold(
      backgroundColor: AppColors.background,

      appBar: AppBar(
        title: const Text(
          'Détails de la commande',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 19),
        ),
        backgroundColor: AppColors.background,
      ),

      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),

        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Numéro et statut
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: AppDecorations.card,

              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Commande #${order.id}',
                    style: const TextStyle(
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                      color: AppColors.dark,
                    ),
                  ),

                  const SizedBox(height: 12),

                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: statusColor.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      getStatusLabel(order.status),
                      style: TextStyle(
                        color: statusColor,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Informations générales
            const Text(
              'Informations de la commande',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.dark,
              ),
            ),

            const SizedBox(height: 12),

            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: AppDecorations.card,

              child: Column(
                children: [
                  _infoRow(
                    Icons.calendar_today,
                    'Date',
                    formatDate(order.orderDate),
                  ),

                  const Divider(height: 25),

                  _infoRow(
                    Icons.shopping_bag_outlined,
                    'Type de commande',
                    getOrderTypeLabel(order.orderType),
                  ),

                  if (order.deliveryAddress != null &&
                      order.deliveryAddress!.trim().isNotEmpty) ...[
                    const Divider(height: 25),

                    _infoRow(
                      Icons.location_on_outlined,
                      'Adresse',
                      order.deliveryAddress!,
                    ),
                  ],

                  const Divider(height: 25),

                  _infoRow(
                    Icons.local_pizza_outlined,
                    'Quantité totale',
                    '${order.totalQuantity} pizzas',
                  ),
                ],
              ),
            ),

            const SizedBox(height: 22),

            // Liste des pizzas
            const Text(
              'Articles commandés',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.dark,
              ),
            ),

            const SizedBox(height: 12),

            if (order.items.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: AppDecorations.card,
                child: const Text(
                  'Aucun détail d’article disponible.',
                  style: TextStyle(color: AppColors.textLight),
                ),
              )
            else
              ...order.items.map((item) => _buildItemCard(item)),

            const SizedBox(height: 20),

            // Total de la commande
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: AppDecorations.primaryGradient,

              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Total à payer',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),

                  Text(
                    '${order.totalPrice.toStringAsFixed(3)} DT',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 25),
          ],
        ),
      ),
    );
  }

  // Ligne d'information
  Widget _infoRow(IconData icon, String title, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: AppColors.primary, size: 21),

        const SizedBox(width: 12),

        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  color: AppColors.textLight,
                  fontSize: 13,
                ),
              ),

              const SizedBox(height: 4),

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
        ),
      ],
    );
  }

  // Carte d'une pizza commandée
  Widget _buildItemCard(OrderItem item) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(15),
      decoration: AppDecorations.card,

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 45,
                height: 45,
                decoration: BoxDecoration(
                  color: AppColors.cream,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.local_pizza,
                  color: AppColors.primary,
                  size: 27,
                ),
              ),

              const SizedBox(width: 12),

              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item.pizzaName,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: AppColors.dark,
                      ),
                    ),

                    const SizedBox(height: 5),

                    Text(
                      'Quantité : ${item.quantity}',
                      style: const TextStyle(
                        color: AppColors.text,
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),

              Text(
                '${item.subtotal.toStringAsFixed(3)} DT',
                style: const TextStyle(
                  color: AppColors.primary,
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                ),
              ),
            ],
          ),

          if (item.sizeName != null && item.sizeName!.trim().isNotEmpty) ...[
            const SizedBox(height: 10),
            Text(
              'Taille : ${item.sizeName}',
              style: const TextStyle(color: AppColors.text, fontSize: 13),
            ),
          ],

          if (item.doughName != null && item.doughName!.trim().isNotEmpty) ...[
            const SizedBox(height: 5),
            Text(
              'Pâte : ${item.doughName}',
              style: const TextStyle(color: AppColors.text, fontSize: 13),
            ),
          ],

          const SizedBox(height: 5),
          Text(
            item.toppings.isEmpty
                ? 'Garnitures : aucune'
                : 'Garnitures : ${item.toppings.map((t) => t.name).join(', ')}',
            style: const TextStyle(color: AppColors.text, fontSize: 13),
          ),

          const SizedBox(height: 8),

          Text(
            'Prix unitaire : ${item.unitPrice.toStringAsFixed(3)} DT',
            style: const TextStyle(color: AppColors.textLight, fontSize: 12),
          ),
        ],
      ),
    );
  }
}
