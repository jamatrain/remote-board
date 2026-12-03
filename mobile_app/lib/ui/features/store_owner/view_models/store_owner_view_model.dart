import 'package:flutter/foundation.dart';
import '../../../../data/models/board_data.dart';
import '../../../../data/repositories/store_repository.dart';

class StoreOwnerViewModel extends ChangeNotifier {
  StoreOwnerViewModel({required this.repository});

  final StoreRepository repository;

  BoardData? _board;
  BoardData? get board => _board;

  TvSyncStatus? _tvStatus;
  TvSyncStatus? get tvStatus => _tvStatus;

  String get baseUrl => repository.baseUrl;
  String get storeSlug => repository.storeSlug;
  String get tvUrl => storeSlug == 'belvedere'
      ? '$baseUrl/tv'
      : '$baseUrl/s/$storeSlug/tv';

  bool _isLoading = false;
  bool get isLoading => _isLoading;

  bool _isSaving = false;
  bool get isSaving => _isSaving;

  String? _error;
  String? get error => _error;

  Future<void> loadBoard() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final results = await Future.wait([
        repository.loadBoard(),
        repository.loadTvStatus(),
      ]);
      _board = results[0] as BoardData;
      _tvStatus = results[1] as TvSyncStatus?;
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<String?> saveBoard(
    BoardData updated, {
    String? jumpToSlideId,
  }) async {
    _isSaving = true;
    notifyListeners();
    try {
      _board = await repository.saveBoard(updated);
      if (jumpToSlideId != null) {
        await repository.sendControl('goto', slideId: jumpToSlideId);
      }
      _tvStatus = await repository.loadTvStatus();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isSaving = false;
      notifyListeners();
    }
  }

  Future<String?> upsertPromo(PromoItem promo, {int? editIndex}) async {
    final current = _board;
    if (current == null) return 'Tablero no cargado';

    final list = List<PromoItem>.from(current.promociones);
    if (editIndex != null && editIndex >= 0 && editIndex < list.length) {
      list[editIndex] = promo;
    } else {
      list.add(promo);
    }

    return saveBoard(
      current.copyWith(promociones: list),
      jumpToSlideId: promo.active ? promo.id : null,
    );
  }

  Future<String?> deletePromo(int index) async {
    final current = _board;
    if (current == null) return 'Tablero no cargado';
    final list = List<PromoItem>.from(current.promociones)..removeAt(index);
    return saveBoard(current.copyWith(promociones: list));
  }

  Future<String?> togglePromoActive(int index, bool active) async {
    final current = _board;
    if (current == null) return 'Tablero no cargado';
    final list = List<PromoItem>.from(current.promociones);
    list[index] = list[index].copyWith(active: active);
    return saveBoard(current.copyWith(promociones: list));
  }

  Future<String?> savePaymentMethods(
    PaymentMethodsConfig config, {
    bool showNowOnTv = false,
  }) async {
    final current = _board;
    if (current == null) return 'Tablero no cargado';
    final effective = showNowOnTv ? config.copyWith(enabled: true) : config;
    return saveBoard(
      current.copyWith(mediosPago: effective),
      jumpToSlideId: showNowOnTv ? 'mediosPago' : null,
    );
  }

  Future<String?> sendTvControl(String action, {String? slideId}) async {
    _isSaving = true;
    notifyListeners();
    try {
      await repository.sendControl(action, slideId: slideId);
      if (action == 'togglePause' && _board != null) {
        _board = _board!.copyWith(isPaused: !_board!.isPaused);
      }
      _tvStatus = await repository.loadTvStatus();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isSaving = false;
      notifyListeners();
    }
  }

  Future<String?> updateSettings({
    required String nombreComercio,
    required int rotationSeconds,
  }) async {
    final current = _board;
    if (current == null) return 'Tablero no cargado';
    return saveBoard(
      current.copyWith(
        nombreComercio: nombreComercio.trim().isEmpty
            ? current.nombreComercio
            : nombreComercio.trim(),
        rotationSeconds: rotationSeconds.clamp(5, 180),
      ),
    );
  }

  Future<String?> changePin(String newPin) async {
    _isSaving = true;
    notifyListeners();
    try {
      await repository.changePin(newPin);
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isSaving = false;
      notifyListeners();
    }
  }

  Future<String?> pairTv(String tvId) async {
    _isSaving = true;
    notifyListeners();
    try {
      await repository.pairTv(tvId);
      _tvStatus = await repository.loadTvStatus();
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _isSaving = false;
      notifyListeners();
    }
  }

  Future<String?> unpairTv() async {
    return sendTvControl('unpair');
  }

  Future<String> syncLaBanca() async {
    _isSaving = true;
    notifyListeners();
    try {
      final msg = await repository.syncLaBanca(currentBoard: _board);
      await loadBoard();
      return msg;
    } catch (e) {
      return 'Error: $e';
    } finally {
      _isSaving = false;
      notifyListeners();
    }
  }
}
