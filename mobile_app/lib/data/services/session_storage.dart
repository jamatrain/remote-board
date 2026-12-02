import 'package:shared_preferences/shared_preferences.dart';

enum AppSessionRole { none, superAdmin, storeOwner }

class AppSession {
  const AppSession({
    required this.baseUrl,
    required this.role,
    this.masterKey = '',
    this.storeSlug = '',
    this.storePin = '',
  });

  final String baseUrl;
  final AppSessionRole role;
  final String masterKey;
  final String storeSlug;
  final String storePin;

  static const String defaultBaseUrl = 'https://remote-board-xf6p.onrender.com';
}

class SessionStorage {
  static const _kBaseUrl = 'rb_base_url';
  static const _kRole = 'rb_role';
  static const _kMasterKey = 'rb_master_key';
  static const _kStoreSlug = 'rb_store_slug';
  static const _kStorePin = 'rb_store_pin';

  Future<AppSession> load() async {
    final prefs = await SharedPreferences.getInstance();
    final baseUrl = prefs.getString(_kBaseUrl) ?? AppSession.defaultBaseUrl;
    final roleStr = prefs.getString(_kRole) ?? 'none';
    final role = switch (roleStr) {
      'superAdmin' => AppSessionRole.superAdmin,
      'storeOwner' => AppSessionRole.storeOwner,
      _ => AppSessionRole.none,
    };

    return AppSession(
      baseUrl: baseUrl,
      role: role,
      masterKey: prefs.getString(_kMasterKey) ?? '',
      storeSlug: prefs.getString(_kStoreSlug) ?? '',
      storePin: prefs.getString(_kStorePin) ?? '',
    );
  }

  Future<void> saveSuperAdmin({
    required String baseUrl,
    required String masterKey,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kBaseUrl, _cleanUrl(baseUrl));
    await prefs.setString(_kRole, 'superAdmin');
    await prefs.setString(_kMasterKey, masterKey.trim());
  }

  Future<void> saveStoreOwner({
    required String baseUrl,
    required String storeSlug,
    required String storePin,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kBaseUrl, _cleanUrl(baseUrl));
    await prefs.setString(_kRole, 'storeOwner');
    await prefs.setString(_kStoreSlug, storeSlug.trim().toLowerCase());
    await prefs.setString(_kStorePin, storePin.trim());
  }

  Future<void> clearAuthKeepUrl() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kRole, 'none');
    await prefs.remove(_kMasterKey);
    await prefs.remove(_kStorePin);
  }

  String _cleanUrl(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return AppSession.defaultBaseUrl;
    return trimmed.replaceAll(RegExp(r'/+$'), '');
  }
}
