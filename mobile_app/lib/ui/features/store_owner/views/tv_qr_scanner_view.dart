import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../../core/app_theme.dart';

/// Extrae el `tvId` de una URL de vinculación (`/pair?tv=AB12CD`) o de un código directo.
String? extractTvIdFromQr(String raw) {
  final trimmed = raw.trim();
  if (trimmed.isEmpty) return null;

  final uri = Uri.tryParse(trimmed);
  if (uri != null && uri.hasQuery) {
    final param = uri.queryParameters['tv'] ?? uri.queryParameters['pair'];
    if (param != null && param.trim().isNotEmpty) {
      return param.trim().toUpperCase();
    }
  }

  final cleaned = trimmed.replaceAll(RegExp(r'[^A-Za-z0-9]'), '').toUpperCase();
  if (cleaned.length >= 4 && cleaned.length <= 12) {
    return cleaned;
  }
  return null;
}

class TvQrScannerView extends StatefulWidget {
  const TvQrScannerView({
    super.key,
    required this.storeName,
  });

  final String storeName;

  @override
  State<TvQrScannerView> createState() => _TvQrScannerViewState();
}

class _TvQrScannerViewState extends State<TvQrScannerView> {
  final MobileScannerController _scannerController = MobileScannerController(
    detectionSpeed: DetectionSpeed.noDuplicates,
  );
  bool _handled = false;
  bool _torchOn = false;

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  void _onDetect(BarcodeCapture capture) {
    if (_handled) return;
    for (final barcode in capture.barcodes) {
      final raw = barcode.rawValue;
      if (raw == null || raw.trim().isEmpty) continue;
      final tvId = extractTvIdFromQr(raw);
      if (tvId != null) {
        _handled = true;
        Navigator.of(context).pop(tvId);
        return;
      }
    }
  }

  Future<void> _openManualCodeDialog() async {
    final ctrl = TextEditingController();
    final code = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.surfaceDark,
        title: const Text('Ingresar Código TV'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Escribí el código de 6 letras/números que aparece arriba a la derecha en la pantalla del televisor.',
              style: TextStyle(fontSize: 12.5, color: Colors.white70),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: ctrl,
              textCapitalization: TextCapitalization.characters,
              autofocus: true,
              decoration: const InputDecoration(
                labelText: 'Código TV (ej. AB12CD)',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancelar'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(ctrl.text.trim()),
            child: const Text('Vincular'),
          ),
        ],
      ),
    );

    if (!mounted || code == null || code.isEmpty) return;
    final tvId = extractTvIdFromQr(code);
    if (tvId != null) {
      _handled = true;
      Navigator.of(context).pop(tvId);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Vincular TV con QR'),
        actions: [
          IconButton(
            tooltip: 'Linterna',
            onPressed: () async {
              await _scannerController.toggleTorch();
              if (mounted) setState(() => _torchOn = !_torchOn);
            },
            icon: Icon(
              _torchOn ? Icons.flash_on_rounded : Icons.flash_off_rounded,
              color: _torchOn ? AppTheme.gold : Colors.white,
            ),
          ),
        ],
      ),
      body: Stack(
        fit: StackFit.expand,
        children: [
          MobileScanner(
            controller: _scannerController,
            onDetect: _onDetect,
          ),
          // Marco visor centrado
          Center(
            child: Container(
              width: 250,
              height: 250,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: AppTheme.gold, width: 3.5),
              ),
            ),
          ),
          // Instrucciones y botón de código manual abajo
          Positioned(
            left: 20,
            right: 20,
            bottom: 28,
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.bgDark.withValues(alpha: 0.92),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.white24),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    'Apuntá al código QR de la pantalla TV para vincularla a ${widget.storeName}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: _openManualCodeDialog,
                      icon: const Icon(Icons.keyboard_rounded),
                      label: const Text('Ingresar Código TV manualmente'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
