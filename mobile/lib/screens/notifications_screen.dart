import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../utils.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final ApiService _apiService = ApiService();

  List<Map<String, dynamic>> _notifications = [];
  bool _loading = true;
  String _error = '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = _notifications.isEmpty;
      _error = '';
    });

    try {
      final list = await _apiService.getNotifications();

      if (!mounted) return;

      setState(() {
        _notifications = list;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  bool _isRead(Map<String, dynamic> n) => n['read'] == true;

  // Marquer comme lue au clic
  Future<void> _markAsRead(Map<String, dynamic> n) async {
    if (_isRead(n)) return;

    final id = n['id'];

    if (id is! num) return;

    try {
      await _apiService.markNotificationAsRead(id.toInt());

      if (!mounted) return;

      setState(() => n['read'] = true);
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(e.toString().replaceFirst('Exception: ', '')),
          backgroundColor: AppColors.error,
        ),
      );
    }
  }

  String _date(dynamic value) {
    final date = DateTime.tryParse(value?.toString() ?? '');

    if (date == null) return '';

    String two(int v) => v.toString().padLeft(2, '0');

    return '${two(date.day)}/${two(date.month)}/${date.year} '
        '${two(date.hour)}:${two(date.minute)}';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Notifications',
          style: TextStyle(
            color: AppColors.primary,
            fontWeight: FontWeight.bold,
            fontSize: 23,
          ),
        ),
      ),
      body: _loading
          ? const Center(
        child: CircularProgressIndicator(color: AppColors.primary),
      )
          : _error.isNotEmpty
          ? _buildError()
          : RefreshIndicator(
        color: AppColors.primary,
        onRefresh: _load,
        child: _notifications.isEmpty
            ? _buildEmpty()
            : _buildList(),
      ),
    );
  }

  Widget _buildList() {
    return ListView.builder(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      itemCount: _notifications.length,
      itemBuilder: (context, index) {
        final n = _notifications[index];
        final read = _isRead(n);

        return Card(
          color: read ? AppColors.white : AppColors.cream,
          margin: const EdgeInsets.only(bottom: 12),
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(
              color: read ? AppColors.beige : AppColors.primary,
            ),
          ),
          child: InkWell(
            borderRadius: BorderRadius.circular(16),
            onTap: () => _markAsRead(n),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    read
                        ? Icons.notifications_none
                        : Icons.notifications_active,
                    color: read ? AppColors.textLight : AppColors.primary,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          n['message']?.toString() ?? '',
                          style: TextStyle(
                            color: AppColors.dark,
                            fontSize: 14,
                            fontWeight:
                            read ? FontWeight.normal : FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 5),
                        Text(
                          [
                            if (n['orderId'] != null)
                              'Commande #${n['orderId']}',
                            _date(n['createdAt']),
                          ].where((t) => t.isNotEmpty).join(' · '),
                          style: const TextStyle(
                            color: AppColors.textLight,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (!read)
                    Container(
                      margin: const EdgeInsets.only(left: 8, top: 4),
                      width: 10,
                      height: 10,
                      decoration: const BoxDecoration(
                        color: AppColors.primary,
                        shape: BoxShape.circle,
                      ),
                    ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildEmpty() {
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      children: const [
        SizedBox(height: 140),
        Icon(
          Icons.notifications_none,
          size: 80,
          color: AppColors.primary,
        ),
        SizedBox(height: 18),
        Center(
          child: Text(
            'Aucune notification pour le moment',
            style: TextStyle(
              color: AppColors.dark,
              fontSize: 18,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildError() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(25),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 60, color: Colors.red),
            const SizedBox(height: 14),
            Text(
              _error,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.text),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: _load,
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }
}