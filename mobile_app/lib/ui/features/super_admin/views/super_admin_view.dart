import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../../data/models/store_summary.dart';
import '../../../core/app_theme.dart';
import '../view_models/super_admin_view_model.dart';

class SuperAdminView extends StatefulWidget {
  const SuperAdminView({
    super.key,
    required this.viewModel,
    required this.onLogout,
  });

  final SuperAdminViewModel viewModel;
  final VoidCallback onLogout;

  @override
  State<SuperAdminView> createState() => _SuperAdminViewState();
}

class _SuperAdminViewState extends State<SuperAdminView> {
  @override
  void initState() {
    super.initState();
    widget.viewModel.loadDashboard();
  }

  void _showSnack(String message, {bool isError = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: isError ? AppTheme.danger : AppTheme.emerald,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  void _copyLink(String label, String url) {
    Clipboard.setData(ClipboardData(text: url));
    _showSnack('$label copiado al portapapeles');
  }

  Future<void> _openCreateStoreSheet() async {
    final nameCtrl = TextEditingController();
    final slugCtrl = TextEditingController();
    final pinCtrl = TextEditingController(text: '123456');
    String storeType = 'comercio';
    String language = 'es';

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppTheme.surfaceDark,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 24,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Nuevo Comercio / Kiosko',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    const SizedBox(height: 14),
                    SegmentedButton<String>(
                      segments: const [
                        ButtonSegment(
                          value: 'es',
                          label: Text('🇪🇸 ES'),
                        ),
                        ButtonSegment(
                          value: 'en',
                          label: Text('🇺🇸 EN'),
                        ),
                        ButtonSegment(
                          value: 'zh',
                          label: Text('🇨🇳 中文'),
                        ),
                      ],
                      selected: {language},
                      onSelectionChanged: (selection) {
                        setModalState(() {
                          language = selection.first;
                          if (language != 'es') storeType = 'comercio';
                        });
                      },
                    ),
                    const SizedBox(height: 12),
                    SegmentedButton<String>(
                      segments: [
                        const ButtonSegment(
                          value: 'comercio',
                          icon: Icon(Icons.campaign_rounded),
                          label: Text('Comercio (Publicidad)'),
                        ),
                        ButtonSegment(
                          value: 'kiosko',
                          enabled: language == 'es',
                          icon: const Icon(Icons.casino_rounded),
                          label: const Text('Kiosko (Juegos)'),
                        ),
                      ],
                      selected: {storeType},
                      onSelectionChanged: (selection) {
                        setModalState(() => storeType = selection.first);
                      },
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Nombre del Comercio',
                        hintText: 'ej. Panadería Del Sol',
                      ),
                      onChanged: (val) {
                        final auto = val
                            .toLowerCase()
                            .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
                            .replaceAll(RegExp(r'^-|-$'), '');
                        slugCtrl.text = auto;
                      },
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: slugCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Slug (URL del local)',
                        hintText: 'ej. panaderia-del-sol',
                        prefixText: '/s/',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: pinCtrl,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      decoration: const InputDecoration(
                        labelText: 'PIN inicial (6 dígitos recomendados)',
                        counterText: '',
                      ),
                    ),
                    const SizedBox(height: 18),
                    FilledButton.icon(
                      onPressed: () async {
                        if (nameCtrl.text.trim().isEmpty) return;
                        Navigator.of(ctx).pop();
                        final err = await widget.viewModel.createStore(
                          nombreComercio: nameCtrl.text.trim(),
                          slug: slugCtrl.text.trim().isEmpty
                              ? nameCtrl.text.trim()
                              : slugCtrl.text.trim(),
                          pin: pinCtrl.text.trim(),
                          storeType: language != 'es' ? 'comercio' : storeType,
                          language: language,
                        );
                        if (err != null) {
                          _showSnack(err, isError: true);
                        } else {
                          _showSnack('Comercio creado y sincronizado');
                        }
                      },
                      icon: const Icon(Icons.add_business_rounded),
                      label: const Text('CREAR COMERCIO'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Future<void> _openResetPinDialog(StoreSummary store) async {
    final pinCtrl = TextEditingController();
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.surfaceDark,
        title: Text('Cambiar PIN • ${store.nombreComercio}'),
        content: TextField(
          controller: pinCtrl,
          keyboardType: TextInputType.number,
          maxLength: 6,
          autofocus: true,
          decoration: const InputDecoration(
            labelText: 'Nuevo PIN (4 a 6 dígitos)',
            hintText: '739148',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancelar'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Guardar PIN'),
          ),
        ],
      ),
    );

    if (confirmed == true &&
        pinCtrl.text.trim().length >= 4 &&
        pinCtrl.text.trim().length <= 6) {
      final err =
          await widget.viewModel.resetPin(store.slug, pinCtrl.text.trim());
      if (err != null) {
        _showSnack(err, isError: true);
      } else {
        _showSnack('PIN actualizado para ${store.nombreComercio}');
      }
    }
  }

  Future<void> _confirmDelete(StoreSummary store) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.surfaceDark,
        title: const Text('Eliminar Comercio'),
        content: Text(
          '¿Seguro que deseas eliminar "${store.nombreComercio}" (${store.slug})? '
          'Su pantalla TV se desconectará inmediatamente.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancelar'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: AppTheme.danger,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Eliminar'),
          ),
        ],
      ),
    );

    if (ok == true) {
      final err = await widget.viewModel.deleteStore(store.slug);
      if (err != null) {
        _showSnack(err, isError: true);
      } else {
        _showSnack('Comercio eliminado');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        final dash = vm.dashboard;
        final activeComercios =
            vm.stores.where((s) => !s.isSuspended && !s.isKiosko).toList();
        final activeKioskos =
            vm.stores.where((s) => !s.isSuspended && s.isKiosko).toList();
        final suspendedStores = vm.stores.where((s) => s.isSuspended).toList();

        Widget buildStoreCard(StoreSummary store) {
          return _StoreCard(
            store: store,
            baseUrl: vm.baseUrl,
            isBusy: vm.isBusy,
            onCopyTv: () => _copyLink(
              'Link TV',
              store.slug == 'belvedere'
                  ? '${vm.baseUrl}/tv'
                  : '${vm.baseUrl}/s/${store.slug}/tv',
            ),
            onCopyAdmin: () => _copyLink(
              'Link Panel Web',
              store.slug == 'belvedere'
                  ? vm.baseUrl
                  : '${vm.baseUrl}/s/${store.slug}',
            ),
            onToggleSuspend: () async {
              final err = await vm.toggleSuspend(store);
              if (err != null) {
                _showSnack(err, isError: true);
              } else {
                _showSnack(
                  store.isSuspended
                      ? 'Cuenta reactivada'
                      : 'Cuenta suspendida y pantalla TV bloqueada',
                );
              }
            },
            onResetPin: () => _openResetPinDialog(store),
            onDelete: store.slug == 'belvedere'
                ? null
                : () => _confirmDelete(store),
          );
        }

        List<Widget> buildSection({
          required String title,
          required Color accentColor,
          required List<StoreSummary> items,
          required String emptyText,
        }) {
          return [
            const SizedBox(height: 18),
            Row(
              children: [
                Expanded(
                  child: Text(
                    title,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 1.1,
                      color: accentColor,
                    ),
                  ),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: accentColor.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: accentColor.withValues(alpha: 0.45),
                    ),
                  ),
                  child: Text(
                    '${items.length}',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w900,
                      color: accentColor,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (items.isEmpty)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Text(
                  emptyText,
                  style: const TextStyle(fontSize: 12, color: Colors.white38),
                ),
              )
            else
              for (final store in items) buildStoreCard(store),
          ];
        }

        return Scaffold(
          appBar: AppBar(
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'SuperAdmin SaaS',
                  style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18),
                ),
                Text(
                  dash?.supabaseEnabled == true
                      ? '☁️ Supabase PostgreSQL'
                      : 'Remote Board Multi-Comercio',
                  style: TextStyle(
                    fontSize: 11.5,
                    color: Colors.white.withValues(alpha: 0.7),
                  ),
                ),
              ],
            ),
            actions: [
              IconButton(
                onPressed: vm.isLoading ? null : vm.loadDashboard,
                icon: const Icon(Icons.refresh_rounded),
                tooltip: 'Actualizar',
              ),
              IconButton(
                onPressed: widget.onLogout,
                icon: const Icon(Icons.logout_rounded),
                tooltip: 'Cerrar sesión',
              ),
            ],
          ),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: vm.isBusy ? null : _openCreateStoreSheet,
            backgroundColor: AppTheme.emerald,
            foregroundColor: Colors.black,
            icon: const Icon(Icons.add_rounded),
            label: const Text(
              'Nuevo Local',
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
          ),
          body: RefreshIndicator(
            onRefresh: vm.loadDashboard,
            child: vm.isLoading && dash == null
                ? const Center(child: CircularProgressIndicator())
                : ListView(
                    padding: const EdgeInsets.fromLTRB(16, 14, 16, 96),
                    children: [
                      if (vm.error != null)
                        _AlertBanner(
                          title: 'Error de conexión',
                          detail: vm.error!,
                        ),
                      if (dash?.supabaseLastError != null)
                        _AlertBanner(
                          title: 'Error de persistencia en Supabase',
                          detail: dash!.supabaseLastError!,
                        ),
                      GridView.count(
                        crossAxisCount: 2,
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        mainAxisSpacing: 10,
                        crossAxisSpacing: 10,
                        childAspectRatio: 2.1,
                        children: [
                          _KpiCard(
                            label: '🛍️ COMERCIOS ACTIVOS',
                            value: '${activeComercios.length}',
                            color: AppTheme.cyan,
                          ),
                          _KpiCard(
                            label: '🎰 KIOSKOS ACTIVOS',
                            value: '${activeKioskos.length}',
                            color: AppTheme.emerald,
                          ),
                          _KpiCard(
                            label: '🔴 SUSPENDIDOS',
                            value: '${suspendedStores.length}',
                            color: AppTheme.danger,
                          ),
                          _KpiCard(
                            label: '📺 TVS EN VIVO',
                            value: '${vm.connectedTvsCount}',
                            color: AppTheme.gold,
                          ),
                        ],
                      ),
                      ...buildSection(
                        title: '🛍️ COMERCIOS ACTIVOS',
                        accentColor: AppTheme.cyan,
                        items: activeComercios,
                        emptyText: 'No hay comercios activos registrados.',
                      ),
                      ...buildSection(
                        title: '🎰 KIOSKOS ACTIVOS',
                        accentColor: AppTheme.emerald,
                        items: activeKioskos,
                        emptyText: 'No hay kioskos activos registrados.',
                      ),
                      ...buildSection(
                        title: '🔴 CUENTAS SUSPENDIDAS',
                        accentColor: AppTheme.danger,
                        items: suspendedStores,
                        emptyText: 'No hay cuentas suspendidas.',
                      ),
                    ],
                  ),
          ),
        );
      },
    );
  }
}

class _AlertBanner extends StatelessWidget {
  const _AlertBanner({required this.title, required this.detail});

  final String title;
  final String detail;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppTheme.danger.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppTheme.danger.withValues(alpha: 0.6)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              color: Color(0xFFFCA5A5),
              fontWeight: FontWeight.w800,
              fontSize: 13,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            detail,
            style: const TextStyle(fontSize: 12, color: Colors.white70),
          ),
        ],
      ),
    );
  }
}

class _KpiCard extends StatelessWidget {
  const _KpiCard({
    required this.label,
    required this.value,
    required this.color,
  });

  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              label,
              style: const TextStyle(
                fontSize: 10.5,
                fontWeight: FontWeight.w700,
                color: Colors.white54,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              value,
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w900,
                color: color,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StoreCard extends StatelessWidget {
  const _StoreCard({
    required this.store,
    required this.baseUrl,
    required this.isBusy,
    required this.onCopyTv,
    required this.onCopyAdmin,
    required this.onToggleSuspend,
    required this.onResetPin,
    this.onDelete,
  });

  final StoreSummary store;
  final String baseUrl;
  final bool isBusy;
  final VoidCallback onCopyTv;
  final VoidCallback onCopyAdmin;
  final VoidCallback onToggleSuspend;
  final VoidCallback onResetPin;
  final VoidCallback? onDelete;

  @override
  Widget build(BuildContext context) {
    final statusColor = store.isSuspended ? AppTheme.danger : AppTheme.emerald;
    final statusLabel = store.isSuspended ? 'SUSPENDIDA' : 'ACTIVA';
    final String langLabel;
    final Color langColor;
    if (store.language == 'zh') {
      langLabel = '🇨🇳 中文 (CNY ¥)';
      langColor = AppTheme.gold;
    } else if (store.language == 'en') {
      langLabel = '🇺🇸 English (USD \$)';
      langColor = const Color(0xFF818CF8);
    } else {
      langLabel = '🇪🇸 Español (UYU \$)';
      langColor = AppTheme.cyan;
    }

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        store.nombreComercio,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '/s/${store.slug} • ${store.isKiosko ? "🎰 Kiosko" : "🛍️ Comercio"} • ${store.promosActivas} promos',
                        style: const TextStyle(
                          fontSize: 12,
                          color: Colors.white60,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 9,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: langColor.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: langColor.withValues(alpha: 0.5),
                          ),
                        ),
                        child: Text(
                          langLabel,
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            color: langColor,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: statusColor.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: statusColor.withValues(alpha: 0.5),
                    ),
                  ),
                  child: Text(
                    statusLabel,
                    style: TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w900,
                      color: statusColor,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                OutlinedButton.icon(
                  onPressed: onCopyTv,
                  icon: const Icon(Icons.tv_rounded, size: 16),
                  label: const Text('Link TV'),
                ),
                OutlinedButton.icon(
                  onPressed: onCopyAdmin,
                  icon: const Icon(Icons.link_rounded, size: 16),
                  label: const Text('Web'),
                ),
                OutlinedButton.icon(
                  onPressed: isBusy ? null : onResetPin,
                  icon: const Icon(Icons.key_rounded, size: 16),
                  label: const Text('PIN'),
                ),
                FilledButton.tonalIcon(
                  onPressed: isBusy ? null : onToggleSuspend,
                  style: FilledButton.styleFrom(
                    backgroundColor: store.isSuspended
                        ? AppTheme.emerald.withValues(alpha: 0.2)
                        : AppTheme.danger.withValues(alpha: 0.2),
                    foregroundColor:
                        store.isSuspended ? AppTheme.emerald : AppTheme.danger,
                  ),
                  icon: Icon(
                    store.isSuspended
                        ? Icons.play_arrow_rounded
                        : Icons.block_rounded,
                    size: 16,
                  ),
                  label: Text(store.isSuspended ? 'Reactivar' : 'Suspender'),
                ),
                if (onDelete != null)
                  IconButton(
                    onPressed: isBusy ? null : onDelete,
                    icon: const Icon(
                      Icons.delete_outline_rounded,
                      color: AppTheme.danger,
                    ),
                    tooltip: 'Eliminar comercio',
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
