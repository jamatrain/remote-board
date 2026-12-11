import 'package:flutter/material.dart';
import '../../../data/services/remote_board_api.dart';
import '../../../data/services/session_storage.dart';
import '../../core/app_theme.dart';

class RoleLoginView extends StatefulWidget {
  const RoleLoginView({
    super.key,
    required this.initialBaseUrl,
    required this.initialSlug,
    required this.onSuperAdminAuthenticated,
    required this.onStoreOwnerAuthenticated,
  });

  final String initialBaseUrl;
  final String initialSlug;
  final Future<void> Function(String baseUrl, String masterKey)
      onSuperAdminAuthenticated;
  final Future<void> Function(String baseUrl, String slug, String pin)
      onStoreOwnerAuthenticated;

  @override
  State<RoleLoginView> createState() => _RoleLoginViewState();
}

class _RoleLoginViewState extends State<RoleLoginView>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;
  late final TextEditingController _serverCtrl;
  late final TextEditingController _slugCtrl;
  final TextEditingController _pinCtrl = TextEditingController();
  final TextEditingController _masterKeyCtrl = TextEditingController();

  bool _showServerConfig = false;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _serverCtrl = TextEditingController(
      text: widget.initialBaseUrl.isNotEmpty
          ? widget.initialBaseUrl
          : AppSession.defaultBaseUrl,
    );
    _slugCtrl = TextEditingController(
      text: widget.initialSlug.isNotEmpty ? widget.initialSlug : '',
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    _serverCtrl.dispose();
    _slugCtrl.dispose();
    _pinCtrl.dispose();
    _masterKeyCtrl.dispose();
    super.dispose();
  }

  String _normalizeSlug(String raw) {
    return raw
        .trim()
        .toLowerCase()
        .replaceAll(RegExp(r'[^a-z0-9-]'), '-')
        .replaceAll(RegExp(r'-+'), '-')
        .replaceAll(RegExp(r'^-|-$'), '');
  }

  Future<void> _submitStoreOwner() async {
    final slug = _normalizeSlug(_slugCtrl.text);
    final pin = _pinCtrl.text.trim();
    final baseUrl = _serverCtrl.text.trim();

    if (slug.isEmpty) {
      setState(() => _error = 'Ingresá el identificador de tu comercio (ej. panaderia-demo).');
      return;
    }
    if (pin.length < 4 || pin.length > 6) {
      setState(() => _error = 'El PIN debe tener entre 4 y 6 dígitos.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final api = RemoteBoardApi(baseUrl: baseUrl);
      final valid = await api.verifyStorePin(slug: slug, pin: pin);
      if (!valid) {
        setState(() => _error = 'PIN incorrecto para el comercio "$slug".');
        return;
      }
      await widget.onStoreOwnerAuthenticated(baseUrl, slug, pin);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _submitSuperAdmin() async {
    final masterKey = _masterKeyCtrl.text.trim();
    final baseUrl = _serverCtrl.text.trim();

    if (masterKey.isEmpty) {
      setState(() => _error = 'Ingresá tu Master Key de SuperAdmin.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final api = RemoteBoardApi(baseUrl: baseUrl);
      await api.fetchSuperAdminStores(masterKey);
      await widget.onSuperAdminAuthenticated(baseUrl, masterKey);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(24),
                      gradient: const LinearGradient(
                        colors: [Color(0xFF0F172A), Color(0xFF064E3B)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      border: Border.all(
                        color: AppTheme.emerald.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Column(
                      children: [
                        Container(
                          width: 62,
                          height: 62,
                          decoration: BoxDecoration(
                            color: AppTheme.emerald.withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(color: AppTheme.emerald),
                          ),
                          child: const Icon(
                            Icons.tv_rounded,
                            size: 34,
                            color: AppTheme.emerald,
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'REMOTE BOARD',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.5,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Cartelería Digital TV • Uruguay',
                          style: TextStyle(
                            fontSize: 13,
                            color: Colors.white.withValues(alpha: 0.75),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Container(
                            decoration: BoxDecoration(
                              color: AppTheme.bgDark,
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: TabBar(
                              controller: _tabController,
                              onTap: (_) => setState(() => _error = null),
                              indicatorSize: TabBarIndicatorSize.tab,
                              dividerColor: Colors.transparent,
                              indicator: BoxDecoration(
                                color: AppTheme.emerald,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              labelColor: Colors.black,
                              labelStyle: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 13,
                              ),
                              unselectedLabelColor: Colors.white70,
                              tabs: const [
                                Tab(
                                  icon: Icon(Icons.storefront_rounded, size: 18),
                                  text: 'Mi Comercio',
                                ),
                                Tab(
                                  icon: Icon(Icons.shield_rounded, size: 18),
                                  text: 'SuperAdmin',
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 18),
                          SizedBox(
                            height: 225,
                            child: TabBarView(
                              controller: _tabController,
                              children: [
                                // Tab 1: Dueño de Comercio
                                Column(
                                  crossAxisAlignment:
                                      CrossAxisAlignment.stretch,
                                  children: [
                                    TextField(
                                      controller: _slugCtrl,
                                      textInputAction: TextInputAction.next,
                                      decoration: const InputDecoration(
                                        labelText: 'Identificador del comercio',
                                        hintText: 'ej. panaderia-demo o belvedere',
                                        prefixIcon: Icon(Icons.tag_rounded),
                                      ),
                                    ),
                                    const SizedBox(height: 12),
                                    TextField(
                                      controller: _pinCtrl,
                                      keyboardType: TextInputType.number,
                                      obscureText: true,
                                      maxLength: 6,
                                      onSubmitted: (_) => _submitStoreOwner(),
                                      decoration: const InputDecoration(
                                        labelText: 'PIN (4 a 6 dígitos)',
                                        hintText: '••••••',
                                        counterText: '',
                                        prefixIcon: Icon(Icons.lock_rounded),
                                      ),
                                    ),
                                    const Spacer(),
                                    FilledButton.icon(
                                      onPressed:
                                          _loading ? null : _submitStoreOwner,
                                      icon: _loading
                                          ? const SizedBox(
                                              width: 18,
                                              height: 18,
                                              child: CircularProgressIndicator(
                                                strokeWidth: 2,
                                                color: Colors.black,
                                              ),
                                            )
                                          : const Icon(Icons.login_rounded),
                                      label: const Text('INGRESAR A MI PANEL'),
                                    ),
                                  ],
                                ),

                                // Tab 2: SuperAdmin
                                Column(
                                  crossAxisAlignment:
                                      CrossAxisAlignment.stretch,
                                  children: [
                                    Text(
                                      'Administrá todos los comercios y kioskos, creá cuentas nuevas, suspendé o reactivá pantallas TV.',
                                      style: TextStyle(
                                        fontSize: 12.5,
                                        color: Colors.white
                                            .withValues(alpha: 0.72),
                                      ),
                                    ),
                                    const SizedBox(height: 14),
                                    TextField(
                                      controller: _masterKeyCtrl,
                                      obscureText: true,
                                      onSubmitted: (_) => _submitSuperAdmin(),
                                      decoration: const InputDecoration(
                                        labelText: 'Master Key (SuperAdmin)',
                                        prefixIcon: Icon(Icons.vpn_key_rounded),
                                      ),
                                    ),
                                    const Spacer(),
                                    FilledButton.icon(
                                      onPressed:
                                          _loading ? null : _submitSuperAdmin,
                                      icon: _loading
                                          ? const SizedBox(
                                              width: 18,
                                              height: 18,
                                              child: CircularProgressIndicator(
                                                strokeWidth: 2,
                                                color: Colors.black,
                                              ),
                                            )
                                          : const Icon(
                                              Icons.admin_panel_settings_rounded,
                                            ),
                                      label: const Text('ENTRAR A SUPERADMIN'),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          if (_error != null) ...[
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: AppTheme.danger.withValues(alpha: 0.14),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(
                                  color: AppTheme.danger.withValues(alpha: 0.5),
                                ),
                              ),
                              child: Row(
                                children: [
                                  const Icon(
                                    Icons.error_outline_rounded,
                                    color: AppTheme.danger,
                                    size: 18,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      _error!,
                                      style: const TextStyle(
                                        color: Color(0xFFFCA5A5),
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextButton.icon(
                    onPressed: () {
                      setState(() => _showServerConfig = !_showServerConfig);
                    },
                    icon: Icon(
                      _showServerConfig
                          ? Icons.expand_less_rounded
                          : Icons.settings_ethernet_rounded,
                      size: 18,
                    ),
                    label: Text(
                      _showServerConfig
                          ? 'Ocultar servidor'
                          : 'Servidor: ${_serverCtrl.text}',
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  if (_showServerConfig)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: TextField(
                        controller: _serverCtrl,
                        keyboardType: TextInputType.url,
                        decoration: const InputDecoration(
                          labelText: 'URL del Servidor Remote Board',
                          hintText: AppSession.defaultBaseUrl,
                          prefixIcon: Icon(Icons.cloud_rounded),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
