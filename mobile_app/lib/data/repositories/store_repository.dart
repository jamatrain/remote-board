import '../models/board_data.dart';
import '../services/remote_board_api.dart';

class StoreRepository {
  StoreRepository({
    required this.api,
    required this.storeSlug,
    required this.pin,
  });

  final RemoteBoardApi api;
  final String storeSlug;
  String pin;

  String get baseUrl => api.baseUrl;
  String get currentPin => pin;

  Future<BoardData> loadBoard() => api.fetchStoreBoard(storeSlug);

  Future<TvSyncStatus?> loadTvStatus() async {
    try {
      return await api.fetchTvStatus(storeSlug);
    } catch (_) {
      return null;
    }
  }

  Future<BoardData> saveBoard(BoardData data) {
    return api.saveStoreBoard(slug: storeSlug, pin: pin, boardData: data);
  }

  Future<void> sendControl(String action, {int? slideIndex, String? slideId}) {
    return api.sendControlCommand(
      slug: storeSlug,
      pin: pin,
      action: action,
      slideIndex: slideIndex,
      slideId: slideId,
    );
  }

  Future<void> changePin(String newPin) async {
    await api.changeStorePin(
      slug: storeSlug,
      currentPin: pin,
      newPin: newPin,
    );
    pin = newPin;
  }

  Future<String> syncLaBanca() {
    return api.syncLaBanca(slug: storeSlug, pin: pin);
  }
}
