import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/board_data.dart';
import '../models/store_summary.dart';

class ApiException implements Exception {
  ApiException(this.message, {this.statusCode, this.code});

  final String message;
  final int? statusCode;
  final String? code;

  @override
  String toString() => message;
}

class RemoteBoardApi {
  RemoteBoardApi({required String baseUrl, http.Client? client})
      : _baseUrl = baseUrl.trim().replaceAll(RegExp(r'/+$'), ''),
        _client = client ?? http.Client();

  final String _baseUrl;
  final http.Client _client;

  String get baseUrl => _baseUrl;

  Uri _uri(String path) => Uri.parse('$_baseUrl$path');

  Map<String, dynamic> _decodeJson(http.Response res) {
    try {
      final decoded = jsonDecode(res.body);
      if (decoded is Map<String, dynamic>) return decoded;
      return {};
    } catch (_) {
      return {};
    }
  }

  void _throwIfError(http.Response res, Map<String, dynamic> body) {
    if (res.statusCode >= 200 && res.statusCode < 300) return;
    final msg = (body['error'] ?? 'Error del servidor (HTTP ${res.statusCode})')
        .toString();
    throw ApiException(
      msg,
      statusCode: res.statusCode,
      code: body['code']?.toString(),
    );
  }

  // ==================== SUPER ADMIN ====================

  Future<SuperAdminDashboardData> fetchSuperAdminStores(
    String masterKey,
  ) async {
    final res = await _client
        .get(
          _uri('/api/superadmin/stores'),
          headers: {
            'Accept': 'application/json',
            'x-master-key': masterKey.trim(),
          },
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    return SuperAdminDashboardData.fromJson(body);
  }

  Future<void> createStore({
    required String masterKey,
    required String nombreComercio,
    required String slug,
    required String pin,
    required String storeType,
    String language = 'es',
    String planStatus = 'active',
  }) async {
    final res = await _client
        .post(
          _uri('/api/superadmin/stores'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-master-key': masterKey.trim(),
          },
          body: jsonEncode({
            'nombreComercio': nombreComercio.trim(),
            'slug': slug.trim().toLowerCase(),
            'pin': pin.trim(),
            'storeType': language != 'es' ? 'comercio' : storeType,
            'language': language,
            'planStatus': planStatus,
          }),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
  }

  Future<void> patchStore({
    required String masterKey,
    required String slug,
    required Map<String, dynamic> patch,
  }) async {
    final res = await _client
        .patch(
          _uri('/api/superadmin/stores/${Uri.encodeComponent(slug)}'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-master-key': masterKey.trim(),
          },
          body: jsonEncode(patch),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
  }

  Future<void> deleteStore({
    required String masterKey,
    required String slug,
  }) async {
    final res = await _client
        .delete(
          _uri('/api/superadmin/stores/${Uri.encodeComponent(slug)}'),
          headers: {
            'Accept': 'application/json',
            'x-master-key': masterKey.trim(),
          },
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
  }

  // ==================== STORE OWNER ====================

  Future<bool> verifyStorePin({
    required String slug,
    required String pin,
  }) async {
    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/verify-pin'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
          },
          body: jsonEncode({'pin': pin.trim()}),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    return body['valid'] == true;
  }

  Future<BoardData> fetchStoreBoard(String slug) async {
    final res = await _client
        .get(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/data'),
          headers: {'Accept': 'application/json'},
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    return BoardData.fromJson(body);
  }

  Future<BoardData> saveStoreBoard({
    required String slug,
    required String pin,
    required BoardData boardData,
  }) async {
    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/data'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-admin-pin': pin.trim(),
          },
          body: jsonEncode(boardData.toSavePayload()),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    final updated = body['data'] as Map<String, dynamic>?;
    return updated != null ? BoardData.fromJson(updated) : boardData;
  }

  Future<void> sendControlCommand({
    required String slug,
    required String pin,
    required String action,
    int? slideIndex,
    String? slideId,
  }) async {
    final payload = <String, dynamic>{'action': action};
    if (slideIndex != null) payload['slideIndex'] = slideIndex;
    if (slideId != null) payload['slideId'] = slideId;

    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/control'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-admin-pin': pin.trim(),
          },
          body: jsonEncode(payload),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
  }

  Future<TvSyncStatus> fetchTvStatus(String slug) async {
    final res = await _client
        .get(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/tv-status'),
          headers: {'Accept': 'application/json'},
        )
        .timeout(const Duration(seconds: 15));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    return TvSyncStatus.fromJson(body);
  }

  Future<void> changeStorePin({
    required String slug,
    required String currentPin,
    required String newPin,
  }) async {
    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/change-pin'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-admin-pin': currentPin.trim(),
          },
          body: jsonEncode({'newPin': newPin.trim()}),
        )
        .timeout(const Duration(seconds: 20));

    final body = _decodeJson(res);
    _throwIfError(res, body);
  }

  Future<String> confirmTvPairing({
    required String tvId,
    required String pin,
    required String storeSlug,
  }) async {
    final res = await _client
        .post(
          _uri('/api/tv/pair-confirm'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
          },
          body: jsonEncode({
            'tvId': tvId.trim().toUpperCase(),
            'pin': pin.trim(),
            'storeSlug': storeSlug.trim().toLowerCase(),
          }),
        )
        .timeout(const Duration(seconds: 20));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    return (body['storeName'] ?? storeSlug).toString();
  }

  Future<BoardData> pushGlobalDraws({
    required String slug,
    required String pin,
    required Map<String, dynamic> drawsPayload,
  }) async {
    final payload = <String, dynamic>{
      ...drawsPayload,
      '_syncGlobalDraws': true,
      '_preserveConfigTimestamp': true,
    };
    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/data'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-admin-pin': pin.trim(),
          },
          body: jsonEncode(payload),
        )
        .timeout(const Duration(seconds: 25));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    final updated = body['data'] as Map<String, dynamic>?;
    return updated != null ? BoardData.fromJson(updated) : BoardData.fromJson(body);
  }

  Future<String> syncLaBanca({
    required String slug,
    required String pin,
  }) async {
    final res = await _client
        .post(
          _uri('/api/stores/${Uri.encodeComponent(slug)}/sync'),
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Accept': 'application/json',
            'x-admin-pin': pin.trim(),
          },
        )
        .timeout(const Duration(seconds: 30));

    final body = _decodeJson(res);
    _throwIfError(res, body);
    if (body['updated'] == true) {
      return 'Sorteos actualizados y enviados al TV';
    }
    return (body['message'] ?? 'Los sorteos ya estaban al día').toString();
  }
}
