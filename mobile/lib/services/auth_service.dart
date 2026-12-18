import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../config/api_config.dart';

class AuthService {
  static const String _tokenKey = 'auth_token';
  static const String _userKey = 'auth_user';

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    return _authenticate(ApiConfig.login, {
      'email': email.trim(),
      'password': password,
    });
  }

  Future<Map<String, dynamic>> register({
    required String firstName,
    required String lastName,
    required String email,
    required String phone,
    required String password,
  }) async {
    return _authenticate(ApiConfig.register, {
      'firstName': firstName.trim(),
      'lastName': lastName.trim(),
      'email': email.trim(),
      'phone': phone.trim(),
      'password': password,
    });
  }

  Future<Map<String, dynamic>> _authenticate(
    String endpoint,
    Map<String, dynamic> body,
  ) async {
    final uri = Uri.parse('${ApiConfig.baseUrl}$endpoint');
    try {
      final response = await http
          .post(
            uri,
            headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
            body: jsonEncode(body),
          )
          .timeout(const Duration(seconds: 20));

      Map<String, dynamic> data = {};
      if (response.body.isNotEmpty) {
        final decoded = jsonDecode(response.body);
        if (decoded is Map<String, dynamic>) data = decoded;
      }

      if (response.statusCode != 200 && response.statusCode != 201) {
        final message = data['message'] ?? data['error'] ??
            'Échec de l’authentification (${response.statusCode}).';
        throw Exception(message.toString());
      }

      final token = data['token']?.toString();
      if (token == null || token.isEmpty) {
        throw Exception('Le serveur n’a pas retourné de jeton de connexion.');
      }
      await saveSession(token, data['user']);
      return data;
    } on http.ClientException {
      throw Exception('Impossible de contacter le serveur. Vérifiez la connexion et l’adresse IP du backend.');
    } on FormatException {
      throw Exception('La réponse du serveur est invalide.');
    }
  }

  Future<void> saveSession(String token, dynamic user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
    if (user != null) await prefs.setString(_userKey, jsonEncode(user));
  }

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_userKey);
  }
}
