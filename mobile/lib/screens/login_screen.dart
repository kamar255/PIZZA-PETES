import 'package:flutter/material.dart';

import '../services/auth_service.dart';
import '../utils.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  final VoidCallback onAuthenticated;
  const LoginScreen({super.key, required this.onAuthenticated});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _auth = AuthService();
  bool _loading = false;
  bool _hidePassword = true;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _login() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await _auth.login(email: _email.text, password: _password.text);
      if (!mounted) return;
      widget.onAuthenticated();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', '')),
          backgroundColor: AppColors.error),
      );
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Icon(Icons.local_pizza, size: 76, color: AppColors.primary),
                    const SizedBox(height: 12),
                    const Text("Pizza Pete’s", textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold, color: AppColors.dark)),
                    const SizedBox(height: 6),
                    const Text('Le goût de l’Italie', textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.textLight)),
                    const SizedBox(height: 38),
                    const Text('Bon retour !', style: TextStyle(fontSize: 25, fontWeight: FontWeight.bold, color: AppColors.dark)),
                    const SizedBox(height: 8),
                    const Text('Connectez-vous pour commander vos pizzas préférées.'),
                    const SizedBox(height: 24),
                    TextFormField(
                      controller: _email,
                      keyboardType: TextInputType.emailAddress,
                      decoration: _decoration('Adresse e-mail', Icons.email_outlined),
                      validator: (v) => v == null || !RegExp(r'^[^@]+@[^@]+\.[^@]+$').hasMatch(v.trim())
                          ? 'Entrez une adresse e-mail valide.' : null,
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _password,
                      obscureText: _hidePassword,
                      decoration: _decoration('Mot de passe', Icons.lock_outline).copyWith(
                        suffixIcon: IconButton(
                          icon: Icon(_hidePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                          onPressed: () => setState(() => _hidePassword = !_hidePassword),
                        ),
                      ),
                      validator: (v) => v == null || v.isEmpty ? 'Le mot de passe est obligatoire.' : null,
                    ),
                    const SizedBox(height: 24),
                    SizedBox(height: 52, child: ElevatedButton(
                      onPressed: _loading ? null : _login,
                      style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                      child: _loading ? const CircularProgressIndicator(color: Colors.white)
                          : const Text('Se connecter', style: TextStyle(fontWeight: FontWeight.bold)),
                    )),
                    const SizedBox(height: 18),
                    Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                      const Text('Vous n’avez pas de compte ? '),
                      TextButton(
                        onPressed: _loading ? null : () => Navigator.push(context,
                          MaterialPageRoute(builder: (_) => RegisterScreen(onAuthenticated: widget.onAuthenticated))),
                        child: const Text('Créer un compte', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold)),
                      ),
                    ]),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _decoration(String label, IconData icon) => InputDecoration(
    labelText: label,
    prefixIcon: Icon(icon, color: AppColors.primary),
    filled: true,
    fillColor: Colors.white,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.beige)),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.beige)),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 1.5)),
  );
}
