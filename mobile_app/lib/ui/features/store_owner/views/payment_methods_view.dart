import 'package:flutter/material.dart';
import '../../../../data/models/board_data.dart';
import '../../../core/app_strings.dart';
import '../../../core/app_theme.dart';

class PaymentMethodsView extends StatefulWidget {
  const PaymentMethodsView({
    super.key,
    required this.initialConfig,
    required this.isSaving,
    required this.onSave,
    this.language = 'es',
  });

  final PaymentMethodsConfig initialConfig;
  final bool isSaving;
  final String language;
  final Future<void> Function(
    PaymentMethodsConfig config, {
    bool showNowOnTv,
  }) onSave;

  @override
  State<PaymentMethodsView> createState() => _PaymentMethodsViewState();
}

class _PaymentMethodsViewState extends State<PaymentMethodsView> {
  late PaymentMethodsConfig _config;
  late final TextEditingController _titleCtrl;
  late final TextEditingController _subCtrl;
  late final TextEditingController _noteCtrl;

  @override
  void initState() {
    super.initState();
    _config = widget.initialConfig;
    _titleCtrl = TextEditingController(text: _config.titulo);
    _subCtrl = TextEditingController(text: _config.subtitulo);
    _noteCtrl = TextEditingController(text: _config.nota);
  }

  @override
  void didUpdateWidget(covariant PaymentMethodsView oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialConfig != widget.initialConfig) {
      _config = widget.initialConfig;
      _titleCtrl.text = _config.titulo;
      _subCtrl.text = _config.subtitulo;
      _noteCtrl.text = _config.nota;
    }
  }

  @override
  void dispose() {
    _titleCtrl.dispose();
    _subCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  void _toggleMethod(String id, bool value) {
    final nextMap = Map<String, bool>.from(_config.metodos);
    nextMap[id] = value;
    setState(() {
      _config = _config.copyWith(enabled: true, metodos: nextMap);
    });
  }

  @override
  Widget build(BuildContext context) {
    final lang = AppStrings.normalizeLang(widget.language);
    final methodsCatalog = AppStrings.paymentMethodsForLang(lang);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 36),
      children: [
        Card(
          child: SwitchListTile(
            title: Text(
              AppStrings.t(lang, 'pay.enableTitle'),
              style: const TextStyle(fontWeight: FontWeight.w800),
            ),
            subtitle: Text(
              AppStrings.t(lang, 'pay.enableSub'),
              style: const TextStyle(fontSize: 12),
            ),
            value: _config.enabled,
            onChanged: (v) =>
                setState(() => _config = _config.copyWith(enabled: v)),
          ),
        ),
        if (lang == 'es') ...[
          const SizedBox(height: 12),
          Card(
            child: SwitchListTile(
              title: Text(
                AppStrings.t(lang, 'pay.qrBanner'),
                style: const TextStyle(fontWeight: FontWeight.w700),
              ),
              value: _config.mostrarQrHero,
              onChanged: (v) => setState(
                () => _config = _config.copyWith(enabled: true, mostrarQrHero: v),
              ),
            ),
          ),
        ],
        const SizedBox(height: 14),
        Text(
          AppStrings.t(lang, 'pay.sectionTitle'),
          style: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w800,
            color: Colors.white60,
          ),
        ),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              for (final m in methodsCatalog)
                CheckboxListTile(
                  value: _config.metodos[m.id] == true,
                  activeColor: m.color,
                  title: Text(
                    m.label,
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                  subtitle: Text(
                    m.subtitle,
                    style: const TextStyle(fontSize: 12, color: Colors.white60),
                  ),
                  onChanged: (val) => _toggleMethod(m.id, val == true),
                ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextField(
                  controller: _titleCtrl,
                  decoration: InputDecoration(labelText: AppStrings.t(lang, 'pay.titleLabel')),
                  onChanged: (v) => _config = _config.copyWith(titulo: v),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _subCtrl,
                  decoration: InputDecoration(labelText: AppStrings.t(lang, 'pay.subLabel')),
                  onChanged: (v) => _config = _config.copyWith(subtitulo: v),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _noteCtrl,
                  decoration: InputDecoration(labelText: AppStrings.t(lang, 'pay.noteLabel')),
                  onChanged: (v) => _config = _config.copyWith(nota: v),
                ),
                const SizedBox(height: 14),
                FilledButton.icon(
                  onPressed: widget.isSaving
                      ? null
                      : () => widget.onSave(_config, showNowOnTv: true),
                  icon: const Icon(Icons.tv_rounded),
                  label: Text(AppStrings.t(lang, 'pay.saveBtn')),
                ),
                const SizedBox(height: 8),
                OutlinedButton(
                  onPressed: widget.isSaving
                      ? null
                      : () => widget.onSave(_config, showNowOnTv: false),
                  child: const Text('Solo guardar cambios'),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
