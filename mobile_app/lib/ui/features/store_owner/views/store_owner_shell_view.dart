import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../../data/models/board_data.dart';
import '../../../core/app_theme.dart';
import '../view_models/store_owner_view_model.dart';
import 'payment_methods_view.dart';
import 'promo_editor_sheet.dart';

class StoreOwnerShellView extends StatefulWidget {
  const StoreOwnerShellView({
    super.key,
    required this.viewModel,
    required this.onLogout,
    required this.onPinUpdated,
  });

  final StoreOwnerViewModel viewModel;
  final VoidCallback onLogout;
  final Future<void> Function(String newPin) onPinUpdated;

  @override
  State<StoreOwnerShellView> createState() => _StoreOwnerShellViewState();
}

class _StoreOwnerShellViewState extends State<StoreOwnerShellView> {
  int _tabIndex = 0;

  @override
  void initState() {
    super.initState();
    widget.viewModel.loadBoard();
  }

  void _showSnack(String msg, {bool isError = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor: isError ? AppTheme.danger : AppTheme.emerald,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  Future<void> _openPromoEditor({PromoItem? promo, int? index}) async {
    final board = widget.viewModel.board;
    if (board == null) return;

    final result = await showModalBottomSheet<PromoItem>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => PromoEditorSheet(
        storeName: board.nombreComercio,
        initialPromo: promo,
      ),
    );

    if (result != null) {
      final err =
          await widget.viewModel.upsertPromo(result, editIndex: index);
      if (err != null) {
        _showSnack(err, isError: true);
      } else {
        _showSnack('Publicidad guardada y enviada a la TV');
      }
    }
  }

  Future<void> _openChangePinDialog() async {
    final pinCtrl = TextEditingController();
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.surfaceDark,
        title: const Text('Cambiar PIN de seguridad'),
        content: TextField(
          controller: pinCtrl,
          keyboardType: TextInputType.number,
          maxLength: 4,
          autofocus: true,
          decoration: const InputDecoration(
            labelText: 'Nuevo PIN (4 dígitos)',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancelar'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Actualizar'),
          ),
        ],
      ),
    );

    if (ok == true && pinCtrl.text.trim().length == 4) {
      final newPin = pinCtrl.text.trim();
      final err = await widget.viewModel.changePin(newPin);
      if (err != null) {
        _showSnack(err, isError: true);
      } else {
        await widget.onPinUpdated(newPin);
        _showSnack('PIN actualizado correctamente');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        final board = vm.board;

        if (vm.isLoading && board == null) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }

        if (board != null && board.isSuspended) {
          return _SuspendedAccountScreen(
            storeName: board.nombreComercio,
            storeSlug: board.storeSlug,
            onRefresh: vm.loadBoard,
            onLogout: widget.onLogout,
          );
        }

        if (board == null) {
          return Scaffold(
            appBar: AppBar(
              title: const Text('Remote Board'),
              actions: [
                IconButton(
                  onPressed: widget.onLogout,
                  icon: const Icon(Icons.logout_rounded),
                ),
              ],
            ),
            body: Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.cloud_off_rounded,
                      size: 56,
                      color: AppTheme.danger,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      vm.error ?? 'No se pudo cargar el tablero.',
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: vm.loadBoard,
                      child: const Text('Reintentar'),
                    ),
                  ],
                ),
              ),
            ),
          );
        }

        return Scaffold(
          appBar: AppBar(
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  board.nombreComercio,
                  style: const TextStyle(
                    fontWeight: FontWeight.w900,
                    fontSize: 17,
                  ),
                ),
                Text(
                  '${board.isKiosko ? "🎰 Kiosko" : "🛍️ Comercio"} • /s/${board.storeSlug}',
                  style: TextStyle(
                    fontSize: 11.5,
                    color: Colors.white.withValues(alpha: 0.7),
                  ),
                ),
              ],
            ),
            actions: [
              IconButton(
                onPressed: () {
                  Clipboard.setData(ClipboardData(text: vm.tvUrl));
                  _showSnack('Link TV copiado: ${vm.tvUrl}');
                },
                icon: const Icon(Icons.tv_rounded),
                tooltip: 'Copiar Link TV',
              ),
              IconButton(
                onPressed: vm.loadBoard,
                icon: const Icon(Icons.refresh_rounded),
                tooltip: 'Sincronizar',
              ),
              IconButton(
                onPressed: widget.onLogout,
                icon: const Icon(Icons.logout_rounded),
                tooltip: 'Salir',
              ),
            ],
          ),
          floatingActionButton: _tabIndex == 0
              ? FloatingActionButton.extended(
                  onPressed: vm.isSaving ? null : () => _openPromoEditor(),
                  backgroundColor: AppTheme.emerald,
                  foregroundColor: Colors.black,
                  icon: const Icon(Icons.add_rounded),
                  label: const Text(
                    'Nueva Promo',
                    style: TextStyle(fontWeight: FontWeight.w800),
                  ),
                )
              : null,
          bottomNavigationBar: NavigationBar(
            selectedIndex: _tabIndex,
            backgroundColor: AppTheme.surfaceDark,
            indicatorColor: AppTheme.emerald.withValues(alpha: 0.22),
            onDestinationSelected: (i) => setState(() => _tabIndex = i),
            destinations: const [
              NavigationDestination(
                icon: Icon(Icons.campaign_outlined),
                selectedIcon: Icon(Icons.campaign_rounded),
                label: 'Publicidad & TV',
              ),
              NavigationDestination(
                icon: Icon(Icons.credit_card_outlined),
                selectedIcon: Icon(Icons.credit_card_rounded),
                label: 'Medios de Pago',
              ),
              NavigationDestination(
                icon: Icon(Icons.tune_outlined),
                selectedIcon: Icon(Icons.tune_rounded),
                label: 'Ajustes',
              ),
            ],
          ),
          body: IndexedStack(
            index: _tabIndex,
            children: [
              _PromosAndControlTab(
                vm: vm,
                board: board,
                onEditPromo: (p, i) => _openPromoEditor(promo: p, index: i),
                onDeletePromo: (i) async {
                  final err = await vm.deletePromo(i);
                  if (err != null) {
                    _showSnack(err, isError: true);
                  } else {
                    _showSnack('Publicidad eliminada');
                  }
                },
                onTogglePromo: (i, active) async {
                  final err = await vm.togglePromoActive(i, active);
                  if (err != null) _showSnack(err, isError: true);
                },
                onSendControl: (action) async {
                  final err = await vm.sendTvControl(action);
                  if (err != null) {
                    _showSnack(err, isError: true);
                  } else {
                    _showSnack('Comando enviado al TV');
                  }
                },
                onSyncLaBanca: () async {
                  final msg = await vm.syncLaBanca();
                  _showSnack(msg, isError: msg.startsWith('Error'));
                },
              ),
              PaymentMethodsView(
                initialConfig: board.mediosPago,
                isSaving: vm.isSaving,
                onSave: (cfg, {bool showNowOnTv = false}) async {
                  final err = await vm.savePaymentMethods(
                    cfg,
                    showNowOnTv: showNowOnTv,
                  );
                  if (err != null) {
                    _showSnack(err, isError: true);
                  } else {
                    _showSnack(
                      showNowOnTv
                          ? 'Medios de Pago guardados y lanzados en TV'
                          : 'Medios de Pago guardados',
                    );
                  }
                },
              ),
              _SettingsTab(
                board: board,
                tvUrl: vm.tvUrl,
                isSaving: vm.isSaving,
                onSaveSettings: (name, seconds) async {
                  final err = await vm.updateSettings(
                    nombreComercio: name,
                    rotationSeconds: seconds,
                  );
                  if (err != null) {
                    _showSnack(err, isError: true);
                  } else {
                    _showSnack('Ajustes guardados y sincronizados');
                  }
                },
                onChangePin: _openChangePinDialog,
              ),
            ],
          ),
        );
      },
    );
  }
}

class _PromosAndControlTab extends StatelessWidget {
  const _PromosAndControlTab({
    required this.vm,
    required this.board,
    required this.onEditPromo,
    required this.onDeletePromo,
    required this.onTogglePromo,
    required this.onSendControl,
    required this.onSyncLaBanca,
  });

  final StoreOwnerViewModel vm;
  final BoardData board;
  final void Function(PromoItem promo, int index) onEditPromo;
  final Future<void> Function(int index) onDeletePromo;
  final Future<void> Function(int index, bool active) onTogglePromo;
  final Future<void> Function(String action) onSendControl;
  final Future<void> Function() onSyncLaBanca;

  @override
  Widget build(BuildContext context) {
    final tvStatus = vm.tvStatus;

    return RefreshIndicator(
      onRefresh: vm.loadBoard,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 96),
        children: [
          // Control Remoto TV
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.settings_remote_rounded,
                        color: AppTheme.emerald,
                        size: 20,
                      ),
                      const SizedBox(width: 8),
                      const Expanded(
                        child: Text(
                          'CONTROL REMOTO EN VIVO',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.1,
                            color: AppTheme.emerald,
                          ),
                        ),
                      ),
                      if (tvStatus != null)
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: (tvStatus.connectedTvs > 0
                                    ? AppTheme.emerald
                                    : Colors.amber)
                                .withValues(alpha: 0.18),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            tvStatus.connectedTvs > 0
                                ? '🟢 ${tvStatus.connectedTvs} TV online'
                                : '📶 Modo Hotspot',
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed:
                              vm.isSaving ? null : () => onSendControl('prev'),
                          icon: const Icon(Icons.skip_previous_rounded),
                          label: const Text('Ant.'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: FilledButton.tonalIcon(
                          onPressed: vm.isSaving
                              ? null
                              : () => onSendControl('togglePause'),
                          icon: Icon(
                            board.isPaused
                                ? Icons.play_arrow_rounded
                                : Icons.pause_rounded,
                          ),
                          label: Text(board.isPaused ? 'Play' : 'Pausa'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed:
                              vm.isSaving ? null : () => onSendControl('next'),
                          icon: const Icon(Icons.skip_next_rounded),
                          label: const Text('Sig.'),
                        ),
                      ),
                    ],
                  ),
                  if (board.isKiosko) ...[
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      child: OutlinedButton.icon(
                        onPressed: vm.isSaving ? null : onSyncLaBanca,
                        icon: const Icon(Icons.casino_rounded),
                        label: const Text('Sincronizar Sorteos La Banca'),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),

          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'TUS PUBLICIDADES (${board.promociones.length})',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 1.1,
                  color: Colors.white60,
                ),
              ),
              Text(
                'Giro: ${board.rotationSeconds}s',
                style: const TextStyle(fontSize: 12, color: Colors.white54),
              ),
            ],
          ),
          const SizedBox(height: 10),

          if (board.promociones.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    Icon(
                      Icons.campaign_rounded,
                      size: 46,
                      color: AppTheme.gold.withValues(alpha: 0.7),
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Todavía no cargaste ofertas',
                      style:
                          TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Tocá "Nueva Promo" para crear tu primera placa publicitaria con motivos de Navidad, Cyber Week o Liquidación.',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 12.5, color: Colors.white60),
                    ),
                  ],
                ),
              ),
            )
          else
            for (var i = 0; i < board.promociones.length; i++)
              _PromoListCard(
                promo: board.promociones[i],
                onTap: () => onEditPromo(board.promociones[i], i),
                onToggle: (v) => onTogglePromo(i, v),
                onDelete: () => onDeletePromo(i),
              ),
        ],
      ),
    );
  }
}

class _PromoListCard extends StatelessWidget {
  const _PromoListCard({
    required this.promo,
    required this.onTap,
    required this.onToggle,
    required this.onDelete,
  });

  final PromoItem promo;
  final VoidCallback onTap;
  final ValueChanged<bool> onToggle;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final theme = AppTheme.promoThemeById(promo.tema);
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Container(
                width: 52,
                height: 52,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(14),
                  gradient: LinearGradient(colors: theme.gradient),
                  border: Border.all(color: theme.accent),
                ),
                alignment: Alignment.center,
                child: Text(theme.emoji, style: const TextStyle(fontSize: 24)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      promo.titulo.isEmpty ? 'Sin título' : promo.titulo,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 15,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${promo.precio} • ${theme.label} • ${promo.modelo}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: Colors.white60,
                      ),
                    ),
                  ],
                ),
              ),
              Switch(value: promo.active, onChanged: onToggle),
              IconButton(
                onPressed: onDelete,
                icon: const Icon(
                  Icons.delete_outline_rounded,
                  color: AppTheme.danger,
                  size: 20,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SettingsTab extends StatefulWidget {
  const _SettingsTab({
    required this.board,
    required this.tvUrl,
    required this.isSaving,
    required this.onSaveSettings,
    required this.onChangePin,
  });

  final BoardData board;
  final String tvUrl;
  final bool isSaving;
  final Future<void> Function(String name, int seconds) onSaveSettings;
  final VoidCallback onChangePin;

  @override
  State<_SettingsTab> createState() => _SettingsTabState();
}

class _SettingsTabState extends State<_SettingsTab> {
  late final TextEditingController _nameCtrl;
  late double _rotationSec;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.board.nombreComercio);
    _rotationSec = widget.board.rotationSeconds.clamp(5, 120).toDouble();
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'CONFIGURACIÓN DEL LOCAL',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    color: Colors.white60,
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _nameCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Nombre visible en la TV',
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  'Tiempo de giro por pantalla: ${_rotationSec.round()} segundos',
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                Slider(
                  value: _rotationSec,
                  min: 5,
                  max: 120,
                  divisions: 23,
                  label: '${_rotationSec.round()}s',
                  onChanged: (v) => setState(() => _rotationSec = v),
                ),
                const SizedBox(height: 10),
                FilledButton.icon(
                  onPressed: widget.isSaving
                      ? null
                      : () => widget.onSaveSettings(
                            _nameCtrl.text,
                            _rotationSec.round(),
                          ),
                  icon: const Icon(Icons.save_rounded),
                  label: const Text('GUARDAR AJUSTES'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.tv_rounded, color: AppTheme.cyan),
            title: const Text('URL de tu Televisor'),
            subtitle: Text(widget.tvUrl, style: const TextStyle(fontSize: 12)),
            trailing: IconButton(
              icon: const Icon(Icons.copy_rounded),
              onPressed: () {
                Clipboard.setData(ClipboardData(text: widget.tvUrl));
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('URL de TV copiada')),
                );
              },
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.key_rounded, color: AppTheme.gold),
            title: const Text('Cambiar PIN de 4 dígitos'),
            subtitle: const Text('Protegé el acceso al panel del local'),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: widget.onChangePin,
          ),
        ),
      ],
    );
  }
}

class _SuspendedAccountScreen extends StatelessWidget {
  const _SuspendedAccountScreen({
    required this.storeName,
    required this.storeSlug,
    required this.onRefresh,
    required this.onLogout,
  });

  final String storeName;
  final String storeSlug;
  final VoidCallback onRefresh;
  final VoidCallback onLogout;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.lock_rounded,
                      size: 56,
                      color: AppTheme.danger,
                    ),
                    const SizedBox(height: 14),
                    const Text(
                      'CUENTA SUSPENDIDA',
                      style: TextStyle(
                        color: AppTheme.danger,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.5,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      storeName,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Tu suscripción se encuentra temporalmente inactiva y la pantalla TV fue bloqueada. Contactá al administrador para reactivarla sin perder tus ofertas.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.white70, fontSize: 13.5),
                    ),
                    const SizedBox(height: 20),
                    FilledButton.icon(
                      onPressed: onRefresh,
                      icon: const Icon(Icons.refresh_rounded),
                      label: const Text('Verificar estado'),
                    ),
                    const SizedBox(height: 8),
                    TextButton(
                      onPressed: onLogout,
                      child: const Text('Cambiar de cuenta'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
