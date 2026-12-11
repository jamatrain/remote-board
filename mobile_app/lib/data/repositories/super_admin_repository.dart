import '../models/store_summary.dart';
import '../services/remote_board_api.dart';

class SuperAdminRepository {
  SuperAdminRepository({
    required this.api,
    required this.masterKey,
  });

  final RemoteBoardApi api;
  final String masterKey;

  String get baseUrl => api.baseUrl;

  Future<SuperAdminDashboardData> loadDashboard() {
    return api.fetchSuperAdminStores(masterKey);
  }

  Future<void> createStore({
    required String nombreComercio,
    required String slug,
    required String pin,
    required String storeType,
    String language = 'es',
  }) {
    return api.createStore(
      masterKey: masterKey,
      nombreComercio: nombreComercio,
      slug: slug,
      pin: pin,
      storeType: storeType,
      language: language,
    );
  }

  Future<void> setPlanStatus(String slug, String status) {
    return api.patchStore(
      masterKey: masterKey,
      slug: slug,
      patch: {'planStatus': status},
    );
  }

  Future<void> setStoreType(String slug, String storeType) {
    return api.patchStore(
      masterKey: masterKey,
      slug: slug,
      patch: {'storeType': storeType},
    );
  }

  Future<void> resetPin(String slug, String newPin) {
    return api.patchStore(
      masterKey: masterKey,
      slug: slug,
      patch: {'resetPin': newPin},
    );
  }

  Future<void> deleteStore(String slug) {
    return api.deleteStore(masterKey: masterKey, slug: slug);
  }
}
