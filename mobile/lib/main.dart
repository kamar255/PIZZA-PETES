
import 'package:flutter/material.dart';

import 'screens/menu_screen.dart';
import 'screens/login_screen.dart';
import 'services/auth_service.dart';
import 'state/cart.dart';
import 'utils.dart';

void main() {
  runApp(const PizzaPetesApp());
}

class PizzaPetesApp extends StatelessWidget {
  const PizzaPetesApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: AppColors.background,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.primary,
          primary: AppColors.primary,
          secondary: AppColors.gold,
          surface: AppColors.background,
        ),
        appBarTheme: const AppBarTheme(
          centerTitle: false,
          elevation: 0,
          backgroundColor: AppColors.background,
          foregroundColor: AppColors.dark,
        ),
        fontFamily: 'Roboto',
      ),
      home: const AppInitializer(),
    );
  }
}

class AppInitializer extends StatefulWidget {
  const AppInitializer({super.key});

  @override
  State<AppInitializer> createState() => _AppInitializerState();
}

class _AppInitializerState extends State<AppInitializer> {
  late final Cart _cart;
  bool _checkingSession = true;
  bool _authenticated = false;

  @override
  void initState() {
    super.initState();
    _cart = Cart();
    _checkSession();
  }

  Future<void> _checkSession() async {
    final token = await AuthService().getToken();
    if (!mounted) return;
    setState(() {
      _authenticated = token != null && token.isNotEmpty;
      _checkingSession = false;
    });
  }

  void _onAuthenticated() {
    setState(() => _authenticated = true);
  }

  void _logout() async {
    await AuthService().logout();
    if (mounted) setState(() => _authenticated = false);
  }

  @override
  void dispose() {
    _cart.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_checkingSession) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    if (!_authenticated) {
      return LoginScreen(onAuthenticated: _onAuthenticated);
    }
    return MenuScreen(cart: _cart, onLogout: _logout);
  }
}
