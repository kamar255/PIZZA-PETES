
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
class OrderItem {
  final int? pizzaId;
  final String pizzaName;
  final int quantity;
  final double unitPrice;
  final double subtotal;
  final String? sizeName;
  final String? doughName;

  OrderItem({
    this.pizzaId,
    required this.pizzaName,
    required this.quantity,
    required this.unitPrice,
    required this.subtotal,
    this.sizeName,
    this.doughName,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      pizzaId: json['pizzaId'] as int?,
      pizzaName: json['pizzaName']?.toString() ?? 'Pizza',
      quantity: (json['quantity'] as num?)?.toInt() ?? 0,
      unitPrice: _toDouble(json['unitPrice']),
      subtotal: _toDouble(json['subtotal']),
      sizeName: json['sizeName']?.toString(),
      doughName: json['doughName']?.toString(),
    );
  }
}

class CustomerOrder {
  final int id;
  final double totalPrice;
  final String status;
  final DateTime? orderDate;
  final String? deliveryAddress;
  final String? orderType;
  final List<OrderItem> items;

  CustomerOrder({
    required this.id,
    required this.totalPrice,
    required this.status,
    this.orderDate,
    this.deliveryAddress,
    this.orderType,
    required this.items,
  });

  factory CustomerOrder.fromJson(Map<String, dynamic> json) {
    final rawItems = json['items'];

    return CustomerOrder(
      id: (json['id'] as num).toInt(),
      totalPrice: _toDouble(json['totalPrice']),
      status: json['status']?.toString() ?? 'PENDING',
      orderDate: json['orderDate'] == null
          ? null
          : DateTime.tryParse(json['orderDate'].toString()),
      deliveryAddress: json['deliveryAddress']?.toString(),
      orderType: json['orderType']?.toString(),
      items: rawItems is List
          ? rawItems
              .whereType<Map<String, dynamic>>()
              .map((item) => OrderItem.fromJson(item))
              .toList()
          : [],
    );
  }

  int get totalQuantity {
    return items.fold(0, (total, item) => total + item.quantity);
  }
}
