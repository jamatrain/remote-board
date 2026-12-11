import 'package:flutter/foundation.dart';
import '../../../../data/models/store_summary.dart';
import '../../../../data/repositories/super_admin_repository.dart';

class SuperAdminViewModel extends ChangeNotifier {
  SuperAdminViewModel({required this.repository});

  final SuperAdminRepository repository;

  SuperAdminDashboardData? _dashboard;
  SuperAdminDashboardData? get dashboard => _dashboard;

  List<StoreSummary> get stores => _dashboard?.stores ?? const [];
  String get baseUrl => repository.baseUrl;

  bool _isLoading = false;
  bool get isLoading => _isLoading;

  bool _isBusy = false;
  bool get isBusy => _isBusy;

  String? _error;
  String? get error => _error;

  int get activePaidCount => stores
      .where((s) => s.slug != 'belvedere' && s.planStatus == 'active')
      .length;

  int get comerciosCount =>
      stores.where((s) => s.storeType == 'comercio').length;

  int get connectedTvsCount =>
      stores.fold<int>(0, (sum, s) => sum + s.connectedTvs);

  Future<void> loadDashboard() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _dashboard = await repository.loadDashboard();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<String?> createStore({
    required String nombreComercio,
    required String slug,
    required String pin,
    required String storeType,
    String language = 'es',
  }) async {
    _isBusy = true;
    notifyListeners();
    try {
      await repository.createStore(
        nombreComercio: nombreComercio,
        slug: slug,
        pin: pin,
        storeType: storeType,
        language: language,
      );
      await loadDashboard();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<String?> toggleSuspend(StoreSummary store) async {
    final nextStatus = store.isSuspended ? 'active' : 'suspended';
    _isBusy = true;
    notifyListeners();
    try {
      await repository.setPlanStatus(store.slug, nextStatus);
      await loadDashboard();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<String?> resetPin(String slug, String newPin) async {
    _isBusy = true;
    notifyListeners();
    try {
      await repository.resetPin(slug, newPin);
      await loadDashboard();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<String?> deleteStore(String slug) async {
    _isBusy = true;
    notifyListeners();
    try {
      await repository.deleteStore(slug);
      await loadDashboard();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }
}
