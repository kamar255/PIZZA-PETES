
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
