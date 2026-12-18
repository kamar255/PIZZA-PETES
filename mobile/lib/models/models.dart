import 'package:flutter/material.dart';
class Pizza {
  final int id;
  final String name;
  final String description;
  final double price;
  final String? imageUrl;
  final String? category;
  final bool available;

  Pizza({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    this.imageUrl,
    this.category,
    this.available = true,
  });

  factory Pizza.fromJson(Map<String, dynamic> json) {
    return Pizza(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      price: _toDouble(json['price']),
      imageUrl: json['imageUrl'] ?? json['image'],
      category: json['category'],
      available: json['available'] ?? true,
    );
  }
}

class PizzaSize {
  final int id;
  final String name;
  final String description;
  final double extraPrice;
  final bool available;

  PizzaSize({
    required this.id,
    required this.name,
    required this.description,
    required this.extraPrice,
    this.available = true,
  });

  factory PizzaSize.fromJson(Map<String, dynamic> json) {
    return PizzaSize(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      extraPrice: _toDouble(json['extraPrice']),
      available: json['available'] ?? true,
    );
  }
}

class Dough {
  final int id;
  final String name;
  final String description;
  final double extraPrice;
  final bool available;

  Dough({
    required this.id,
    required this.name,
    required this.description,
    required this.extraPrice,
    this.available = true,
  });

  factory Dough.fromJson(Map<String, dynamic> json) {
    return Dough(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      extraPrice: _toDouble(json['extraPrice']),
      available: json['available'] ?? true,
    );
  }
}

class Topping {
  final int id;
  final String name;
  final String description;
  final double price;
  final bool available;

  Topping({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    this.available = true,
  });

  factory Topping.fromJson(Map<String, dynamic> json) {
    return Topping(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      price: _toDouble(json['price']),
      available: json['available'] ?? true,
    );
  }
}

double _toDouble(dynamic value) {
  if (value == null) return 0.0;
  if (value is num) return value.toDouble();
  return double.tryParse(value.toString()) ?? 0.0;
}



class Order {
  final int id;
  final double totalPrice;
  final String status;
  final DateTime? orderDate;
  final String? deliveryAddress;
  final String? orderType;
  final List<dynamic> items;

  Order({
    required this.id,
    required this.totalPrice,
    required this.status,
    this.orderDate,
    this.deliveryAddress,
    this.orderType,
    this.items = const [],
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: (json['id'] as num?)?.toInt() ?? 0,
      totalPrice: _toDouble(json['totalPrice']),
      status: json['status']?.toString() ?? 'PENDING',
      orderDate: json['orderDate'] != null
          ? DateTime.tryParse(json['orderDate'].toString())
          : null,
      deliveryAddress: json['deliveryAddress']?.toString(),
      orderType: json['orderType']?.toString(),
      items: json['items'] is List ? json['items'] : [],
    );
  }

  // Traduction du statut
  String get statusLabel {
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
        return 'En cours de livraison';
      case 'DELIVERED':
        return 'Livrée';
      case 'CANCELLED':
        return 'Annulée';
      default:
        return status;
    }
  }

  // Couleur du statut
  Color get statusColor {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return Colors.orange;
      case 'CONFIRMED':
        return Colors.blue;
      case 'PREPARING':
        return Colors.deepOrange;
      case 'READY':
        return Colors.purple;
      case 'OUT_FOR_DELIVERY':
        return Colors.indigo;
      case 'DELIVERED':
        return Colors.green;
      case 'CANCELLED':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }
}
