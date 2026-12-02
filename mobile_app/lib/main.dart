import 'package:flutter/material.dart';
import 'data/repositories/store_repository.dart';
import 'data/repositories/super_admin_repository.dart';
import 'data/services/remote_board_api.dart';
import 'data/services/session_storage.dart';
import 'ui/core/app_theme.dart';
import 'ui/features/auth/role_login_view.dart';
import 'ui/features/store_owner/view_models/store_owner_view_model.dart';
import 'ui/features/store_owner/views/store_owner_shell_view.dart';
import 'ui/features/super_admin/view_models/super_admin_view_model.dart';
import 'ui/features/super_admin/views/super_admin_view.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const RemoteBoardApp());
}

class RemoteBoardApp extends StatelessWidget {
  const RemoteBoardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Remote Board',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.buildDarkTheme(),
      home: const _AppRootShell(),
    );
  }
}

class _AppRootShell extends StatefulWidget {
  const _AppRootShell();

  @override
  State<_AppRootShell> createState() => _AppRootShellState();
}

class _AppRootShellState extends State<_AppRootShell> {
  final SessionStorage _storage = SessionStorage();
  AppSession? _session;
  SuperAdminViewModel? _superAdminVm;
  StoreOwnerViewModel? _storeOwnerVm;

  @override
  void initState() {
    super.initState();
    _restoreSession();
  }

  Future<void> _restoreSession() async {
    final loaded = await _storage.load();
    _applySession(loaded);
  }

  void _applySession(AppSession session) {
    _superAdminVm?.dispose();
    _storeOwnerVm?.dispose();
    _superAdminVm = null;
    _storeOwnerVm = null;

    if (session.role == AppSessionRole.superAdmin &&
        session.masterKey.isNotEmpty) {
      final api = RemoteBoardApi(baseUrl: session.baseUrl);
      final repo =
          SuperAdminRepository(api: api, masterKey: session.masterKey);
      _superAdminVm = SuperAdminViewModel(repository: repo);
    } else if (session.role == AppSessionRole.storeOwner &&
        session.storeSlug.isNotEmpty &&
        session.storePin.isNotEmpty) {
      final api = RemoteBoardApi(baseUrl: session.baseUrl);
      final repo = StoreRepository(
        api: api,
        storeSlug: session.storeSlug,
        pin: session.storePin,
      );
      _storeOwnerVm = StoreOwnerViewModel(repository: repo);
    }

    if (mounted) {
      setState(() => _session = session);
    }
  }

  Future<void> _handleSuperAdminLogin(String baseUrl, String masterKey) async {
    await _storage.saveSuperAdmin(baseUrl: baseUrl, masterKey: masterKey);
    final next = await _storage.load();
    _applySession(next);
  }

  Future<void> _handleStoreOwnerLogin(
    String baseUrl,
    String slug,
    String pin,
  ) async {
    await _storage.saveStoreOwner(
      baseUrl: baseUrl,
      storeSlug: slug,
      storePin: pin,
    );
    final next = await _storage.load();
    _applySession(next);
  }

  Future<void> _handleLogout() async {
    await _storage.clearAuthKeepUrl();
    final next = await _storage.load();
    _applySession(next);
  }

  @override
  void dispose() {
    _superAdminVm?.dispose();
    _storeOwnerVm?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final session = _session;
    if (session == null) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (_superAdminVm != null) {
      return SuperAdminView(
        viewModel: _superAdminVm!,
        onLogout: _handleLogout,
      );
    }

    if (_storeOwnerVm != null) {
      return StoreOwnerShellView(
        viewModel: _storeOwnerVm!,
        onLogout: _handleLogout,
        onPinUpdated: (newPin) async {
          await _storage.saveStoreOwner(
            baseUrl: session.baseUrl,
            storeSlug: session.storeSlug,
            storePin: newPin,
          );
        },
      );
    }

    return RoleLoginView(
      initialBaseUrl: session.baseUrl,
      initialSlug: session.storeSlug,
      onSuperAdminAuthenticated: _handleSuperAdminLogin,
      onStoreOwnerAuthenticated: _handleStoreOwnerLogin,
    );
  }
}
