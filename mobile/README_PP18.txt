PIZZA PETES - MOBILE / PP18

This archive contains the complete Flutter mobile project, with the PP18 mobile tasks integrated into the existing mobile folder.

Included tasks:
- PP18.1: Login screen UI (lib/screens/login_screen.dart)
- PP18.2: Registration screen UI (lib/screens/register_screen.dart)
- PP18.3: Login/register flow, JWT session storage and logout (lib/services/auth_service.dart, lib/main.dart)
- PP18.4: Backend HTTP integration (lib/config/api_config.dart, lib/services/api_service.dart)

The original menu, cart, pizza composition and platform project files are retained. Android INTERNET permission and cleartext HTTP access are enabled for local Spring Boot development.

Backend URL currently targets the Android emulator: http://10.0.2.2:8080/api
For a physical phone, replace 10.0.2.2 with the computer's LAN IP.

Setup from the mobile directory:
  flutter pub get
  flutter run

Choose an Android emulator/device. The API backend must be running on port 8080.

Note: Source integration is prepared; run and verify it in the local development environment with the backend/database configured.
