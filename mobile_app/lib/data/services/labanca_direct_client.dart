import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/board_data.dart';

class LaBancaDirectResult {
  const LaBancaDirectResult({
    required this.updated,
    required this.drawsPayload,
    required this.summary,
  });

  final bool updated;
  final Map<String, dynamic> drawsPayload;
  final String summary;
}

/// Consulta `info-api.labanca.com.uy` directamente desde el teléfono Android
/// (IP residencial/móvil de Uruguay) para evitar el bloqueo de Cloudflare que
/// sufren los servidores cloud de Render.
class LaBancaDirectClient {
  LaBancaDirectClient({http.Client? client})
      : _client = client ?? http.Client();

  final http.Client _client;

  static const List<String> _numberKeys = [
    'firstNumber',
    'secondNumber',
    'thirdNumber',
    'fourthNumber',
    'fifthNumber',
    'sixthNumber',
    'seventhNumber',
    'eighthNumber',
    'ninthNumber',
    'tenthNumber',
    'eleventhNumber',
    'twelfthNumber',
    'thirteenthNumber',
    'fourteenthNumber',
    'fifteenthNumber',
    'sixteenthNumber',
    'seventeenthNumber',
    'eighteenthNumber',
    'nineteenthNumber',
    'twentiethNumber',
  ];

  static const List<String> _weekDays = [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
  ];

  String _formatDate(dynamic raw) {
    final s = (raw ?? '').toString().trim();
    if (s.isEmpty) return '';
    final parts = s.split('-');
    if (parts.length >= 3) {
      final y = parts[0].length >= 2
          ? parts[0].substring(parts[0].length - 2)
          : parts[0];
      final m = parts[1].padLeft(2, '0');
      final d = parts[2].length >= 2 ? parts[2].substring(0, 2) : parts[2];
      return '$d/$m/$y';
    }
    return s;
  }

  String _formatProximoSorteo(dynamic raw) {
    final s = (raw ?? '').toString().trim();
    if (s.isEmpty) return '';
    final parts = s.split('-');
    if (parts.length >= 3) {
      final y = int.tryParse(parts[0]);
      final m = int.tryParse(parts[1]);
      final dStr = parts[2].length >= 2 ? parts[2].substring(0, 2) : parts[2];
      final d = int.tryParse(dStr);
      if (y != null && m != null && d != null) {
        final dt = DateTime(y, m, d);
        return '${_weekDays[dt.weekday - 1]} $d';
      }
    }
    return s;
  }

  String _formatCurrency(dynamic val) {
    if (val == null) return r'$ 0';
    final numVal = num.tryParse(val.toString().trim());
    if (numVal == null) return r'$ 0';
    final intStr = numVal.round().toString();
    final buf = StringBuffer();
    for (var i = 0; i < intStr.length; i++) {
      final posFromEnd = intStr.length - i;
      if (i > 0 && posFromEnd % 3 == 0) {
        buf.write('.');
      }
      buf.write(intStr[i]);
    }
    return '\$ ${buf.toString()}';
  }

  String _padNum(dynamic val, int width) {
    if (val == null) return ''.padLeft(width, '0');
    return val.toString().trim().padLeft(width, '0');
  }

  bool _first10Same(List<String> nextNums, List<String> oldNums) {
    if (oldNums.length < 10 || nextNums.length < 10) return false;
    for (var i = 0; i < 10; i++) {
      if (nextNums[i] != oldNums[i]) return false;
    }
    return true;
  }

  Future<Map<String, dynamic>?> _fetchGame(int id) async {
    final uri = Uri.parse(
      'https://info-api.labanca.com.uy/info-api/v1/game/result/$id/last/1',
    );
    final res = await _client.get(
      uri,
      headers: const {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'es-UY,es;q=0.9',
        'Referer': 'https://www.labanca.com.uy/',
        'Origin': 'https://www.labanca.com.uy',
        'User-Agent':
            'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
      },
    ).timeout(const Duration(seconds: 15));

    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw Exception('La Banca HTTP ${res.statusCode}');
    }
    final decoded = jsonDecode(res.body);
    if (decoded is Map<String, dynamic>) {
      final data = decoded['data'];
      if (data is List && data.isNotEmpty && data.first is Map<String, dynamic>) {
        return data.first as Map<String, dynamic>;
      }
    }
    return null;
  }

  Future<LaBancaDirectResult> fetchLatestDraws(BoardData? current) async {
    final results = await Future.wait([
      _fetchGame(1),
      _fetchGame(2),
      _fetchGame(3),
      _fetchGame(4),
      _fetchGame(5),
    ]);

    final qVesp = results[0];
    final qNoct = results[1];
    final tVesp = results[2];
    final tNoct = results[3];
    final cOro = results[4];

    var updated = false;
    final updatedNames = <String>[];
    final payload = <String, dynamic>{
      '_syncGlobalDraws': true,
    };

    String latestFecha = '';

    // 1. Quiniela Vespertina
    if (qVesp != null) {
      final nums = _numberKeys.map((k) => _padNum(qVesp[k], 3)).toList();
      final fecha = _formatDate(qVesp['drawDate']);
      if (fecha.isNotEmpty) latestFecha = fecha;
      final old = current?.quinielaVespertina;
      if (old == null ||
          !_first10Same(nums, old.numeros) ||
          old.fecha != fecha) {
        payload['quinielaVespertina'] = {'fecha': fecha, 'numeros': nums};
        updated = true;
        updatedNames.add('Quiniela Vesp. ($fecha)');
      }
    }

    // 2. Quiniela Nocturna
    if (qNoct != null) {
      final nums = _numberKeys.map((k) => _padNum(qNoct[k], 3)).toList();
      final fecha = _formatDate(qNoct['drawDate']);
      if (fecha.isNotEmpty) latestFecha = fecha;
      final old = current?.quinielaNocturna;
      if (old == null ||
          !_first10Same(nums, old.numeros) ||
          old.fecha != fecha) {
        payload['quinielaNocturna'] = {'fecha': fecha, 'numeros': nums};
        updated = true;
        updatedNames.add('Quiniela Noct. ($fecha)');
      }
    }

    // 3. Tómbola Vespertina
    if (tVesp != null) {
      final nums = _numberKeys.map((k) => _padNum(tVesp[k], 2)).toList();
      final fecha = _formatDate(tVesp['drawDate'] ?? qVesp?['drawDate']);
      final old = current?.tombolaVespertina;
      if (old == null ||
          !_first10Same(nums, old.numeros) ||
          old.fecha != fecha) {
        payload['tombolaVespertina'] = {'fecha': fecha, 'numeros': nums};
        updated = true;
        updatedNames.add('Tómbola Vesp. ($fecha)');
      }
    }

    // 4. Tómbola Nocturna
    if (tNoct != null) {
      final nums = _numberKeys.map((k) => _padNum(tNoct[k], 2)).toList();
      final fecha = _formatDate(tNoct['drawDate'] ?? qNoct?['drawDate']);
      final old = current?.tombolaNocturna;
      if (old == null ||
          !_first10Same(nums, old.numeros) ||
          old.fecha != fecha) {
        payload['tombolaNocturna'] = {'fecha': fecha, 'numeros': nums};
        updated = true;
        updatedNames.add('Tómbola Noct. ($fecha)');
      }
    }

    // 5. 5 de Oro
    if (cOro != null) {
      final fecha = _formatDate(cOro['fecha']);
      final numerosOro = [
        _padNum(cOro['bolilla1'], 2),
        _padNum(cOro['bolilla2'], 2),
        _padNum(cOro['bolilla3'], 2),
        _padNum(cOro['bolilla4'], 2),
        _padNum(cOro['bolilla5'], 2),
      ];
      final bolillaExtra = _padNum(cOro['bolillaExtra'], 2);
      final numerosRevancha = [
        _padNum(cOro['bolilla1Rev'], 2),
        _padNum(cOro['bolilla2Rev'], 2),
        _padNum(cOro['bolilla3Rev'], 2),
        _padNum(cOro['bolilla4Rev'], 2),
        _padNum(cOro['bolilla5Rev'], 2),
      ];
      final aciertosOro = int.tryParse('${cOro['aciertosOro'] ?? 0}') ?? 0;
      final aciertosPlata = int.tryParse('${cOro['aciertosPlata'] ?? 0}') ?? 0;
      final aciertosRevancha =
          int.tryParse('${cOro['aciertosRevancha'] ?? 0}') ?? 0;
      final pozoOro = _formatCurrency(cOro['estimadoOro'] ?? cOro['pozoOro']);
      final pozoRevancha =
          _formatCurrency(cOro['estimadoRevancha'] ?? cOro['pozoRevancha']);
      final proximoSorteo = _formatProximoSorteo(cOro['fechaProxima']);

      final old = current?.cincoDeOro;
      final changed = old == null ||
          old.fecha != fecha ||
          old.pozoOro != pozoOro ||
          old.pozoRevancha != pozoRevancha ||
          old.proximoSorteo != proximoSorteo ||
          old.numerosOro.join(',') != numerosOro.join(',');

      if (changed) {
        final rawCinco = current?.rawJson['cincoDeOro'];
        final baseCinco = rawCinco is Map<String, dynamic>
            ? Map<String, dynamic>.from(rawCinco)
            : <String, dynamic>{};
        baseCinco.addAll({
          'fecha': fecha,
          'numerosOro': numerosOro,
          'bolillaExtra': bolillaExtra,
          'numerosRevancha': numerosRevancha,
          'aciertosOro': aciertosOro,
          'aciertosPlata': aciertosPlata,
          'aciertosRevancha': aciertosRevancha,
          'pozoOro': pozoOro,
          'pozoRevancha': pozoRevancha,
          'proximoSorteo': proximoSorteo,
        });
        payload['cincoDeOro'] = baseCinco;
        updated = true;
        updatedNames.add('5 de Oro ($fecha)');
      }
    }

    if (latestFecha.isNotEmpty) {
      payload['fechaGeneral'] = latestFecha;
    }

    final summary = updated
        ? '¡Actualizado desde tu red UY! ${updatedNames.join(", ")}'
        : 'Verificado directo con La Banca: los sorteos ya estaban al día';

    return LaBancaDirectResult(
      updated: updated,
      drawsPayload: payload,
      summary: summary,
    );
  }
}
