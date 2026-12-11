import 'package:flutter/material.dart';
import '../../../../data/models/board_data.dart';
import '../../../core/app_strings.dart';
import '../../../core/app_theme.dart';
import '../view_models/store_owner_view_model.dart';
import 'payment_methods_view.dart';
import 'promo_editor_sheet.dart';
import 'tv_qr_scanner_view.dart';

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
        language: board.language,
      ),
    );

    if (result != null) {
      final err =
          await widget.viewModel.upsertPromo(result, editIndex: index);
      if (err != null) {
        _showSnack(err, isError: true);
      } else {
        _showSnack(AppStrings.t(board.language, 'promo.saved'));
      }
    }
  }

  Future<void> _openTvQrScanner() async {
    final board = widget.viewModel.board;
    if (board == null) return;

    final tvId = await Navigator.of(context).push<String>(
      MaterialPageRoute(
        builder: (_) => TvQrScannerView(storeName: board.nombreComercio),
      ),
    );

    if (tvId == null || tvId.isEmpty) return;
    final err = await widget.viewModel.pairTv(tvId);
    if (err != null) {
      _showSnack(err, isError: true);
    } else {
      _showSnack('¡Televisor ($tvId) vinculado a ${board.nombreComercio}!');
    }
  }

  Future<void> _confirmUnpairTv() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.surfaceDark,
        title: const Text('Desvincular Televisor'),
        content: const Text(
          'El televisor dejará de mostrar este comercio y volverá a la pantalla con el código QR para vincularlo nuevamente. ¿Continuar?',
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
            child: const Text('Desvincular TV'),
          ),
        ],
      ),
    );

    if (ok != true) return;
    final err = await widget.viewModel.unpairTv();
    if (err != null) {
      _showSnack(err, isError: true);
    } else {
      _showSnack('TV desvinculado: volvió a la pantalla con QR');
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
          maxLength: 6,
          autofocus: true,
          decoration: const InputDecoration(
            labelText: 'Nuevo PIN (6 dígitos recomendados)',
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

    if (ok == true &&
        pinCtrl.text.trim().length >= 4 &&
        pinCtrl.text.trim().length <= 6) {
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
                onPressed: vm.isSaving ? null : _openTvQrScanner,
                icon: const Icon(Icons.qr_code_scanner_rounded),
                tooltip: 'Vincular TV con QR',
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
                  label: Text(
                    board.language == 'zh' ? '新建促销' : 'Nueva Promo',
                    style: const TextStyle(fontWeight: FontWeight.w800),
                  ),
                )
              : null,
          bottomNavigationBar: NavigationBar(
            selectedIndex: _tabIndex,
            backgroundColor: AppTheme.surfaceDark,
            indicatorColor: AppTheme.emerald.withValues(alpha: 0.22),
            onDestinationSelected: (i) => setState(() => _tabIndex = i),
            destinations: [
              NavigationDestination(
                icon: const Icon(Icons.campaign_outlined),
                selectedIcon: const Icon(Icons.campaign_rounded),
                label: board.language == 'zh' ? '促销与遥控' : 'Publicidad & TV',
              ),
              NavigationDestination(
                icon: const Icon(Icons.credit_card_outlined),
                selectedIcon: const Icon(Icons.credit_card_rounded),
                label: AppStrings.t(board.language, 'tab.payments'),
              ),
              NavigationDestination(
                icon: const Icon(Icons.tune_outlined),
                selectedIcon: const Icon(Icons.tune_rounded),
                label: AppStrings.t(board.language, 'tab.settings'),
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
                onSendControl: (action, {String? slideId}) async {
                  final err = await vm.sendTvControl(action, slideId: slideId);
                  if (err != null) {
                    _showSnack(err, isError: true);
                  } else {
                    _showSnack(
                      slideId != null
                          ? 'Mostrando pantalla en el TV'
                          : 'Comando enviado al TV',
                    );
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
                language: board.language,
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
                tvStatus: vm.tvStatus,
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
                onPairTvQr: _openTvQrScanner,
                onUnpairTv: _confirmUnpairTv,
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
  final Future<void> Function(String action, {String? slideId}) onSendControl;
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
          if (board.isKiosko) ...[
            const SizedBox(height: 16),
            _DrawsPreviewCard(
              board: board,
              isBusy: vm.isSaving,
              onShowOnTv: (slideId) => onSendControl('goto', slideId: slideId),
            ),
          ],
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
    required this.tvStatus,
    required this.isSaving,
    required this.onSaveSettings,
    required this.onChangePin,
    required this.onPairTvQr,
    required this.onUnpairTv,
  });

  final BoardData board;
  final TvSyncStatus? tvStatus;
  final bool isSaving;
  final Future<void> Function(String name, int seconds) onSaveSettings;
  final VoidCallback onChangePin;
  final VoidCallback onPairTvQr;
  final VoidCallback onUnpairTv;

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
          child: Column(
            children: [
              ListTile(
                leading: Icon(
                  Icons.qr_code_scanner_rounded,
                  color: (widget.tvStatus?.connectedTvs ?? 0) > 0
                      ? AppTheme.emerald
                      : AppTheme.gold,
                ),
                title: Text(
                  (widget.tvStatus?.connectedTvs ?? 0) > 0
                      ? 'Vincular otro TV con QR (${widget.tvStatus!.connectedTvs} online)'
                      : 'Vincular Televisor con QR',
                ),
                subtitle: const Text(
                  'Escaneá el QR de la pantalla Android TV para asociarla a este comercio',
                  style: TextStyle(fontSize: 12),
                ),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: widget.isSaving ? null : widget.onPairTvQr,
              ),
              const Divider(height: 1, color: Colors.white12),
              ListTile(
                leading: const Icon(Icons.link_off_rounded, color: AppTheme.danger),
                title: const Text(
                  'Desvincular Televisor (Volver al QR)',
                  style: TextStyle(
                    color: Color(0xFFFCA5A5),
                    fontWeight: FontWeight.w700,
                  ),
                ),
                subtitle: const Text(
                  'Cierra este tablero en la Android TV y vuelve a mostrar el QR de vinculación',
                  style: TextStyle(fontSize: 12),
                ),
                trailing: const Icon(
                  Icons.chevron_right_rounded,
                  color: AppTheme.danger,
                ),
                onTap: widget.isSaving ? null : widget.onUnpairTv,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.key_rounded, color: AppTheme.gold),
            title: const Text('Cambiar PIN de seguridad (4–6 dígitos)'),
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


class _DrawsPreviewCard extends StatefulWidget {
  const _DrawsPreviewCard({
    required this.board,
    required this.isBusy,
    required this.onShowOnTv,
  });

  final BoardData board;
  final bool isBusy;
  final Future<void> Function(String slideId) onShowOnTv;

  @override
  State<_DrawsPreviewCard> createState() => _DrawsPreviewCardState();
}

class _DrawsPreviewCardState extends State<_DrawsPreviewCard> {
  String _selectedId = 'quinielaVespertina';

  static const _tabs = [
    ('quinielaVespertina', 'Quiniela Vesp.'),
    ('tombolaVespertina', 'Tómbola Vesp.'),
    ('quinielaNocturna', 'Quiniela Noct.'),
    ('tombolaNocturna', 'Tómbola Noct.'),
    ('cincoDeOroSorteo', '5 de Oro'),
  ];

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.casino_rounded,
                  color: AppTheme.gold,
                  size: 19,
                ),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    'PREVISUALIZACIÓN DE SORTEOS',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 1.0,
                      color: AppTheme.gold,
                    ),
                  ),
                ),
                TextButton.icon(
                  onPressed: widget.isBusy
                      ? null
                      : () => widget.onShowOnTv(_selectedId),
                  icon: const Icon(Icons.tv_rounded, size: 16),
                  label: const Text(
                    'Ver en TV',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                  ),
                  style: TextButton.styleFrom(
                    foregroundColor: AppTheme.emerald,
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    minimumSize: const Size(0, 32),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              height: 34,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _tabs.length,
                separatorBuilder: (_, _) => const SizedBox(width: 6),
                itemBuilder: (context, idx) {
                  final (id, label) = _tabs[idx];
                  final selected = _selectedId == id;
                  return ChoiceChip(
                    label: Text(
                      label,
                      style: TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w800,
                        color: selected ? Colors.black : Colors.white70,
                      ),
                    ),
                    selected: selected,
                    selectedColor: AppTheme.gold,
                    backgroundColor: const Color(0xFF0B1120),
                    visualDensity: VisualDensity.compact,
                    onSelected: (_) => setState(() => _selectedId = id),
                  );
                },
              ),
            ),
            const SizedBox(height: 12),
            if (_selectedId == 'cincoDeOroSorteo')
              _buildCincoDeOroPreview(widget.board.cincoDeOro)
            else
              _buildLotteryGridPreview(),
          ],
        ),
      ),
    );
  }

  Widget _buildLotteryGridPreview() {
    final isTombola = _selectedId.startsWith('tombola');
    final game = switch (_selectedId) {
      'quinielaVespertina' => widget.board.quinielaVespertina,
      'tombolaVespertina' => widget.board.tombolaVespertina,
      'quinielaNocturna' => widget.board.quinielaNocturna,
      'tombolaNocturna' => widget.board.tombolaNocturna,
      _ => widget.board.quinielaVespertina,
    };

    if (!game.hasNumbers) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: const Color(0xFF0B1120),
          borderRadius: BorderRadius.circular(12),
        ),
        child: const Text(
          'Sin números cargados aún. Tocá "Sincronizar Sorteos La Banca" para actualizar.',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 12, color: Colors.white60),
        ),
      );
    }

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(14),
        gradient: LinearGradient(
          colors: isTombola
              ? const [Color(0xFF0C4A6E), Color(0xFF082F49)]
              : const [Color(0xFF1E1B4B), Color(0xFF0F172A)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        border: Border.all(
          color: (isTombola ? AppTheme.cyan : AppTheme.gold)
              .withValues(alpha: 0.45),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (game.fecha.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Text(
                'Sorteo ${game.fecha}',
                style: const TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                  color: Colors.white70,
                ),
              ),
            ),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (var i = 0; i < game.numeros.length && i < 20; i++)
                Container(
                  width: 56,
                  padding: const EdgeInsets.symmetric(vertical: 5),
                  decoration: BoxDecoration(
                    color: (!isTombola && i == 0)
                        ? AppTheme.gold
                        : isTombola
                            ? const Color(0xFF38BDF8)
                            : Colors.black.withValues(alpha: 0.35),
                    borderRadius: BorderRadius.circular(isTombola ? 16 : 8),
                    border: Border.all(
                      color: (!isTombola && i == 0)
                          ? Colors.white
                          : Colors.white.withValues(alpha: 0.18),
                    ),
                  ),
                  child: Column(
                    children: [
                      if (!isTombola)
                        Text(
                          '${i + 1}°',
                          style: TextStyle(
                            fontSize: 9,
                            fontWeight: FontWeight.w800,
                            color: i == 0 ? Colors.black87 : Colors.white54,
                          ),
                        ),
                      Text(
                        game.numeros[i].isEmpty ? '--' : game.numeros[i],
                        style: TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w900,
                          color: (isTombola || i == 0)
                              ? Colors.black
                              : Colors.white,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCincoDeOroPreview(CincoDeOroData data) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(14),
        gradient: const LinearGradient(
          colors: [Color(0xFF0F172A), Color(0xFF1E3A8A), Color(0xFF172554)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        border: Border.all(color: AppTheme.gold.withValues(alpha: 0.6)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                data.fecha.isEmpty ? '5 DE ORO' : '5 DE ORO • ${data.fecha}',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w900,
                  color: AppTheme.gold,
                ),
              ),
              if (data.proximoSorteo.isNotEmpty)
                Text(
                  'Próx: ${data.proximoSorteo}',
                  style: const TextStyle(fontSize: 11, color: Colors.white70),
                ),
            ],
          ),
          const SizedBox(height: 10),
          if (!data.hasNumbers)
            const Text(
              'Sin bolillas cargadas aún.',
              style: TextStyle(fontSize: 12, color: Colors.white60),
            )
          else ...[
            const Text(
              'POZO DE ORO',
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w800,
                color: Colors.white70,
              ),
            ),
            const SizedBox(height: 6),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: [
                for (final ball in data.numerosOro)
                  _goldBall(ball, isExtra: false),
                if (data.bolillaExtra.isNotEmpty)
                  _goldBall(data.bolillaExtra, isExtra: true),
              ],
            ),
            if (data.numerosRevancha.any((b) => b.trim().isNotEmpty)) ...[
              const SizedBox(height: 10),
              const Text(
                'REVANCHA',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                  color: Colors.white70,
                ),
              ),
              const SizedBox(height: 6),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  for (final ball in data.numerosRevancha)
                    _goldBall(ball, isExtra: false, isRevancha: true),
                ],
              ),
            ],
          ],
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Pozo Oro: ${data.pozoOro}',
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.gold,
                  ),
                ),
              ),
              Expanded(
                child: Text(
                  'Revancha: ${data.pozoRevancha}',
                  textAlign: TextAlign.end,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _goldBall(
    String number, {
    required bool isExtra,
    bool isRevancha = false,
  }) {
    final colors = isExtra
        ? const [Color(0xFFFDE68A), Color(0xFFF97316), Color(0xFF9A3412)]
        : isRevancha
            ? const [Color(0xFFBAE6FD), Color(0xFF0284C7), Color(0xFF0C4A6E)]
            : const [Color(0xFFFFF7A1), Color(0xFFFACC15), Color(0xFFCA8A04)];
    return Container(
      width: 34,
      height: 34,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          center: const Alignment(-0.3, -0.35),
          colors: colors,
        ),
        border: Border.all(
          color: isExtra ? Colors.white : Colors.white.withValues(alpha: 0.45),
          width: isExtra ? 1.6 : 1,
        ),
      ),
      child: Text(
        number,
        style: TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.w900,
          color: isRevancha ? Colors.white : Colors.black,
        ),
      ),
    );
  }
}
