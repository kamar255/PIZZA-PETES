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

// Modèle d'une commande
class Order {
  final int id;
  final double totalPrice;
  final String status;
  final DateTime? orderDate;
  final String? deliveryAddress;
  final String? orderType;
  final List<OrderItem> items;

  Order({
    required this.id,
    required this.totalPrice,
    required this.status,
    this.orderDate,
    this.deliveryAddress,
    this.orderType,
    this.items = const [],
  });

  // Nombre total de pizzas dans la commande
  int get totalQuantity => items.fold(0, (sum, item) => sum + item.quantity);

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: _toInt(json['id']),
      totalPrice: _toDouble(json['totalPrice']),
      status: json['status']?.toString() ?? 'PENDING',
      orderDate: DateTime.tryParse(json['orderDate']?.toString() ?? ''),
      deliveryAddress: json['deliveryAddress']?.toString(),
      orderType: json['orderType']?.toString(),
      items: (json['items'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map((item) => OrderItem.fromJson(item))
          .toList(),
    );
  }
}

// Détails d'une commande
class OrderItem {
  final int pizzaId;
  final String pizzaName;
  final String? imageUrl;
  final String? sizeName;
  final String? doughName;
  final int quantity;
  final double unitPrice;
  final double subtotal;
  final List<OrderTopping> toppings;

  OrderItem({
    required this.pizzaId,
    required this.pizzaName,
    this.imageUrl,
    this.sizeName,
    this.doughName,
    required this.quantity,
    required this.unitPrice,
    required this.subtotal,
    this.toppings = const [],
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      pizzaId: _toInt(json['pizzaId']),
      pizzaName: json['pizzaName']?.toString() ?? '',
      imageUrl: json['imageUrl']?.toString(),
      sizeName: json['sizeName']?.toString(),
      doughName: json['doughName']?.toString(),
      quantity: _toInt(json['quantity']),
      unitPrice: _toDouble(json['unitPrice']),
      subtotal: _toDouble(json['subtotal']),
      toppings: (json['toppings'] as List? ?? [])
          .whereType<Map<String, dynamic>>()
          .map((item) => OrderTopping.fromJson(item))
          .toList(),
    );
  }
}

// Garnitures d'une pizza commandée
class OrderTopping {
  final int id;
  final String name;
  final double price;

  OrderTopping({required this.id, required this.name, required this.price});

  factory OrderTopping.fromJson(Map<String, dynamic> json) {
    return OrderTopping(
      id: _toInt(json['id']),
      name: json['name']?.toString() ?? '',
      price: _toDouble(json['price']),
    );
  }
}

int _toInt(dynamic value) {
  if (value == null) return 0;
  if (value is num) return value.toInt();
  return int.tryParse(value.toString()) ?? 0;
}

double _toDouble(dynamic value) {
  if (value == null) return 0.0;
  if (value is num) return value.toDouble();
  return double.tryParse(value.toString()) ?? 0.0;
}
