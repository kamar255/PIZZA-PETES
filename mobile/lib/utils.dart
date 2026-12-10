
import 'package:flutter/material.dart';

class AppColors {
  static const Color primary = Color(0xFFD94325);
  static const Color primaryDark = Color(0xFFB8321B);

  static const Color background = Color(0xFFFFFAF3);
  static const Color white = Color(0xFFFFFFFF);
  static const Color cream = Color(0xFFF8EFE3);
  static const Color beige = Color(0xFFEADBC8);
  static const Color gold = Color(0xFFD5A253);

  static const Color dark = Color(0xFF211C19);
  static const Color text = Color(0xFF55463B);
  static const Color textLight = Color(0xFF9B8878);

  static const Color success = Color(0xFF388E3C);
  static const Color error = Color(0xFFD32F2F);
}

class AppConstants {
  static const String appName = "Pizza Pete's";
  static const String appSlogan = "Le goût de l'Italie";
  static const String currency = 'DT';
}

class AppDecorations {
  static BoxDecoration card = BoxDecoration(
    color: AppColors.white,
    borderRadius: BorderRadius.circular(18),
    border: Border.all(color: AppColors.beige),
  );

  static BoxDecoration primaryGradient = const BoxDecoration(
    gradient: LinearGradient(
      colors: [
        AppColors.primaryDark,
        AppColors.primary,
      ],
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
    ),
    borderRadius: BorderRadius.all(Radius.circular(20)),
  );
}
