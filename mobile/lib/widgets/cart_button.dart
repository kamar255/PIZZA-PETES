
import 'package:flutter/material.dart';

import '../state/cart.dart';
import '../utils.dart';

class CartButton extends StatelessWidget {
  final Cart cart;
  final VoidCallback onPressed;

  const CartButton({
    super.key,
    required this.cart,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: cart,
      builder: (context, child) {
        return Stack(
          clipBehavior: Clip.none,
          children: [
            IconButton(
              onPressed: onPressed,
              icon: const Icon(
                Icons.shopping_bag_outlined,
                color: AppColors.dark,
                size: 27,
              ),
            ),
            if (cart.itemCount > 0)
              Positioned(
                right: 2,
                top: 0,
                child: Container(
                  padding: const EdgeInsets.all(5),
                  decoration: const BoxDecoration(
                    color: AppColors.primary,
                    shape: BoxShape.circle,
                  ),
                  constraints: const BoxConstraints(
                    minWidth: 20,
                    minHeight: 20,
                  ),
                  child: Text(
                    '${cart.itemCount}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}
