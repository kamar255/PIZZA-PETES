import 'package:flutter/foundation.dart';

import '../models/models.dart';

class CartItem {
  final Pizza pizza;
  final PizzaSize size;
  final Dough dough;
  final List<Topping> toppings;
  int quantity;

  CartItem({
    required this.pizza,
    required this.size,
    required this.dough,
    required this.toppings,
    this.quantity = 1,
  });

  double get unitPrice {
    final toppingsPrice = toppings.fold<double>(
      0,
          (total, topping) => total + topping.price,
    );

    return pizza.price + size.extraPrice + dough.extraPrice + toppingsPrice;
  }

  double get subtotal => unitPrice * quantity;
}

class Cart extends ChangeNotifier {
  /// Même limite que le serveur
  static const int maxQuantity = 20;

  final List<CartItem> _items = [];

  List<CartItem> get items => List.unmodifiable(_items);

  int get itemCount {
    return _items.fold(0, (total, item) => total + item.quantity);
  }

  double get total {
    return _items.fold(0, (total, item) => total + item.subtotal);
  }

  bool get isEmpty => _items.isEmpty;

  /// Retourne false si la limite est déjà atteinte.
  bool addItem({
    required Pizza pizza,
    required PizzaSize size,
    required Dough dough,
    required List<Topping> toppings,
  }) {
    // Vérifier si la même composition existe déjà
    final existingIndex = _items.indexWhere((item) {
      if (item.pizza.id != pizza.id ||
          item.size.id != size.id ||
          item.dough.id != dough.id) {
        return false;
      }

      final existingIds = item.toppings.map((t) => t.id).toSet();
      final newIds = toppings.map((t) => t.id).toSet();

      return existingIds.length == newIds.length &&
          existingIds.containsAll(newIds);
    });

    if (existingIndex != -1) {
      if (_items[existingIndex].quantity >= maxQuantity) return false;
      _items[existingIndex].quantity++;
    } else {
      _items.add(
        CartItem(
          pizza: pizza,
          size: size,
          dough: dough,
          toppings: List.from(toppings),
        ),
      );
    }

    notifyListeners();
    return true;
  }

  void increaseQuantity(int index) {
    if (index < 0 || index >= _items.length) return;
    if (_items[index].quantity >= maxQuantity) return;

    _items[index].quantity++;
    notifyListeners();
  }

  void decreaseQuantity(int index) {
    if (index < 0 || index >= _items.length) return;

    if (_items[index].quantity > 1) {
      _items[index].quantity--;
    } else {
      _items.removeAt(index);
    }

    notifyListeners();
  }

  void removeItem(int index) {
    if (index < 0 || index >= _items.length) return;

    _items.removeAt(index);
    notifyListeners();
  }

  void clear() {
    _items.clear();
    notifyListeners();
  }
}