class PromoItem {
  const PromoItem({
    required this.id,
    required this.tag,
    required this.titulo,
    required this.subtitulo,
    required this.precio,
    required this.precioAnterior,
    required this.nota,
    required this.tema,
    required this.modelo,
    required this.active,
    this.animacionNivel = 3,
  });

  final String id;
  final String tag;
  final String titulo;
  final String subtitulo;
  final String precio;
  final String precioAnterior;
  final String nota;
  final String tema;
  final String modelo;
  final bool active;
  final int animacionNivel;

  factory PromoItem.empty({String language = 'es'}) {
    if (language == 'zh') {
      return PromoItem(
        id: 'promo-${DateTime.now().millisecondsSinceEpoch}',
        tag: '新春特惠',
        titulo: '',
        subtitulo: '进店专享超值优惠活动',
        precio: '¥ 68',
        precioAnterior: '',
        nota: '限量供应 • 售完即止',
        tema: 'cny',
        modelo: 'inclinado',
        active: true,
        animacionNivel: 3,
      );
    }
    if (language == 'en') {
      return PromoItem(
        id: 'promo-${DateTime.now().millisecondsSinceEpoch}',
        tag: 'HOT DEAL',
        titulo: '',
        subtitulo: 'Limited-time in-store special',
        precio: r'$ 9.90',
        precioAnterior: '',
        nota: 'While supplies last',
        tema: 'orange',
        modelo: 'inclinado',
        active: true,
        animacionNivel: 3,
      );
    }
    return PromoItem(
      id: 'promo-${DateTime.now().millisecondsSinceEpoch}',
      tag: 'SUPER OFERTA',
      titulo: '',
      subtitulo: 'Aprovechá hoy en nuestro local',
      precio: r'$ 190',
      precioAnterior: '',
      nota: 'Hasta agotar stock',
      tema: 'orange',
      modelo: 'inclinado',
      active: true,
      animacionNivel: 3,
    );
  }

  factory PromoItem.fromJson(Map<String, dynamic> json) {
    final rawAnim = (json['animacionNivel'] as num?)?.round() ?? 3;
    return PromoItem(
      id: (json['id'] ?? 'promo-${DateTime.now().millisecondsSinceEpoch}')
          .toString(),
      tag: (json['tag'] ?? 'OFERTA').toString(),
      titulo: (json['titulo'] ?? '').toString(),
      subtitulo: (json['subtitulo'] ?? '').toString(),
      precio: (json['precio'] ?? '').toString(),
      precioAnterior: (json['precioAnterior'] ?? '').toString(),
      nota: (json['nota'] ?? '').toString(),
      tema: (json['tema'] ?? 'orange').toString(),
      modelo: (json['modelo'] ?? 'inclinado').toString(),
      active: json['active'] != false,
      animacionNivel: rawAnim.clamp(1, 5),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'tag': tag,
      'titulo': titulo,
      'subtitulo': subtitulo,
      'precio': precio,
      'precioAnterior': precioAnterior,
      'nota': nota,
      'tema': tema,
      'modelo': modelo,
      'active': active,
      'animacionNivel': animacionNivel.clamp(1, 5),
    };
  }

  PromoItem copyWith({
    String? id,
    String? tag,
    String? titulo,
    String? subtitulo,
    String? precio,
    String? precioAnterior,
    String? nota,
    String? tema,
    String? modelo,
    bool? active,
    int? animacionNivel,
  }) {
    return PromoItem(
      id: id ?? this.id,
      tag: tag ?? this.tag,
      titulo: titulo ?? this.titulo,
      subtitulo: subtitulo ?? this.subtitulo,
      precio: precio ?? this.precio,
      precioAnterior: precioAnterior ?? this.precioAnterior,
      nota: nota ?? this.nota,
      tema: tema ?? this.tema,
      modelo: modelo ?? this.modelo,
      active: active ?? this.active,
      animacionNivel: (animacionNivel ?? this.animacionNivel).clamp(1, 5),
    );
  }
}

class PaymentMethodsConfig {
  const PaymentMethodsConfig({
    required this.enabled,
    required this.titulo,
    required this.subtitulo,
    required this.nota,
    required this.tema,
    required this.mostrarQrHero,
    required this.metodos,
  });

  final bool enabled;
  final String titulo;
  final String subtitulo;
  final String nota;
  final String tema; // 'azul_mp' | 'oscuro_gold' | 'esmeralda' | 'claro_uy'
  final bool mostrarQrHero;
  final Map<String, bool> metodos;

  static const Map<String, bool> defaultMetodos = {
    'mercadoPago': true,
    'debito': true,
    'credito': true,
    'visa': true,
    'mastercard': true,
    'oca': true,
    'brou': true,
    'anda': false,
    'cabal': false,
    'efectivo': true,
  };

  factory PaymentMethodsConfig.defaults() {
    return PaymentMethodsConfig(
      enabled: false,
      titulo: '¡ACEPTAMOS TODOS LOS MEDIOS DE PAGO!',
      subtitulo: 'Pagá cómodo, rápido y sin vueltas en nuestro mostrador',
      nota: 'Consultá promociones vigentes • Pagos con QR, Tarjetas sin contacto y Efectivo',
      tema: 'mercado',
      mostrarQrHero: true,
      metodos: Map<String, bool>.from(defaultMetodos),
    );
  }

  factory PaymentMethodsConfig.fromJson(Map<String, dynamic>? json) {
    if (json == null) return PaymentMethodsConfig.defaults();
    final rawMethods = (json['metodos'] as Map<String, dynamic>?) ?? const {};
    final merged = Map<String, bool>.from(defaultMetodos);
    for (final entry in rawMethods.entries) {
      final key = entry.key == 'mercadopago' ? 'mercadoPago' : entry.key;
      merged[key] = entry.value == true;
    }
    final rawTema = (json['tema'] ?? 'mercado').toString();
    final normalizedTema = switch (rawTema) {
      'azul_mp' => 'mercado',
      'oscuro_gold' => 'vip',
      _ => rawTema,
    };
    return PaymentMethodsConfig(
      enabled: json['enabled'] == true,
      titulo: (json['titulo'] ?? '¡ACEPTAMOS TODOS LOS MEDIOS DE PAGO!')
          .toString(),
      subtitulo: (json['subtitulo'] ??
              'Pagá cómodo, rápido y sin vueltas en nuestro mostrador')
          .toString(),
      nota: (json['notaPie'] ??
              json['nota'] ??
              'Consultá promociones vigentes • Pagos con QR, Tarjetas sin contacto y Efectivo')
          .toString(),
      tema: normalizedTema,
      mostrarQrHero: json.containsKey('destacarMercadoPago')
          ? json['destacarMercadoPago'] != false
          : json['mostrarQrHero'] != false,
      metodos: merged,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'enabled': enabled,
      'titulo': titulo,
      'subtitulo': subtitulo,
      'notaPie': nota,
      'tema': tema,
      'destacarMercadoPago': mostrarQrHero,
      'metodos': metodos,
    };
  }

  PaymentMethodsConfig copyWith({
    bool? enabled,
    String? titulo,
    String? subtitulo,
    String? nota,
    String? tema,
    bool? mostrarQrHero,
    Map<String, bool>? metodos,
  }) {
    return PaymentMethodsConfig(
      enabled: enabled ?? this.enabled,
      titulo: titulo ?? this.titulo,
      subtitulo: subtitulo ?? this.subtitulo,
      nota: nota ?? this.nota,
      tema: tema ?? this.tema,
      mostrarQrHero: mostrarQrHero ?? this.mostrarQrHero,
      metodos: metodos ?? this.metodos,
    );
  }
}

class LotteryGameData {
  const LotteryGameData({
    required this.fecha,
    required this.numeros,
  });

  final String fecha;
  final List<String> numeros;

  bool get hasNumbers => numeros.any((n) => n.trim().isNotEmpty);

  factory LotteryGameData.empty() =>
      const LotteryGameData(fecha: '', numeros: []);

  factory LotteryGameData.fromJson(Map<String, dynamic>? json) {
    if (json == null) return LotteryGameData.empty();
    final rawNums = (json['numeros'] as List<dynamic>?) ?? const [];
    return LotteryGameData(
      fecha: (json['fecha'] ?? '').toString(),
      numeros: rawNums.map((e) => e.toString()).toList(),
    );
  }
}

class CincoDeOroData {
  const CincoDeOroData({
    required this.fecha,
    required this.numerosOro,
    required this.bolillaExtra,
    required this.numerosRevancha,
    required this.pozoOro,
    required this.pozoRevancha,
    required this.proximoSorteo,
  });

  final String fecha;
  final List<String> numerosOro;
  final String bolillaExtra;
  final List<String> numerosRevancha;
  final String pozoOro;
  final String pozoRevancha;
  final String proximoSorteo;

  bool get hasNumbers => numerosOro.any((n) => n.trim().isNotEmpty);

  factory CincoDeOroData.empty() => const CincoDeOroData(
        fecha: '',
        numerosOro: [],
        bolillaExtra: '',
        numerosRevancha: [],
        pozoOro: r'$ 0',
        pozoRevancha: r'$ 0',
        proximoSorteo: '',
      );

  factory CincoDeOroData.fromJson(Map<String, dynamic>? json) {
    if (json == null) return CincoDeOroData.empty();
    return CincoDeOroData(
      fecha: (json['fecha'] ?? '').toString(),
      numerosOro: ((json['numerosOro'] as List<dynamic>?) ?? const [])
          .map((e) => e.toString())
          .toList(),
      bolillaExtra: (json['bolillaExtra'] ?? '').toString(),
      numerosRevancha:
          ((json['numerosRevancha'] as List<dynamic>?) ?? const [])
              .map((e) => e.toString())
              .toList(),
      pozoOro: (json['pozoOro'] ?? r'$ 0').toString(),
      pozoRevancha: (json['pozoRevancha'] ?? r'$ 0').toString(),
      proximoSorteo: (json['proximoSorteo'] ?? '').toString(),
    );
  }
}

class BoardData {
  const BoardData({
    required this.storeSlug,
    required this.storeType,
    this.language = 'es',
    required this.nombreComercio,
    required this.planStatus,
    required this.isPaused,
    required this.rotationSeconds,
    required this.promociones,
    required this.mediosPago,
    required this.activeScreens,
    this.quinielaVespertina = const LotteryGameData(fecha: '', numeros: []),
    this.tombolaVespertina = const LotteryGameData(fecha: '', numeros: []),
    this.quinielaNocturna = const LotteryGameData(fecha: '', numeros: []),
    this.tombolaNocturna = const LotteryGameData(fecha: '', numeros: []),
    this.cincoDeOro = const CincoDeOroData(
      fecha: '',
      numerosOro: [],
      bolillaExtra: '',
      numerosRevancha: [],
      pozoOro: r'$ 0',
      pozoRevancha: r'$ 0',
      proximoSorteo: '',
    ),
    this.updatedAt,
    this.rawJson = const {},
  });

  final String storeSlug;
  final String storeType; // 'comercio' | 'kiosko'
  final String language; // 'es' | 'en' | 'zh'
  final String nombreComercio;
  final String planStatus;
  final bool isPaused;
  final int rotationSeconds;
  final List<PromoItem> promociones;
  final PaymentMethodsConfig mediosPago;
  final Map<String, bool> activeScreens;
  final LotteryGameData quinielaVespertina;
  final LotteryGameData tombolaVespertina;
  final LotteryGameData quinielaNocturna;
  final LotteryGameData tombolaNocturna;
  final CincoDeOroData cincoDeOro;
  final String? updatedAt;
  final Map<String, dynamic> rawJson;

  bool get isSuspended => planStatus == 'suspended';
  bool get isKiosko => storeType == 'kiosko' && language == 'es';

  factory BoardData.fromJson(Map<String, dynamic> json) {
    final rawPromos = (json['promociones'] as List<dynamic>?) ?? const [];
    final rawScreens =
        (json['activeScreens'] as Map<String, dynamic>?) ?? const {};
    final screens = <String, bool>{};
    for (final entry in rawScreens.entries) {
      screens[entry.key] = entry.value == true;
    }

    final rawLang = (json['language'] ??
            (json['mediosPago'] as Map<String, dynamic>?)?['_language'] ??
            'es')
        .toString()
        .toLowerCase();
    final resolvedLang = rawLang.startsWith('zh')
        ? 'zh'
        : rawLang.startsWith('en')
            ? 'en'
            : 'es';

    return BoardData(
      storeSlug: (json['storeSlug'] ?? 'belvedere').toString(),
      storeType: resolvedLang != 'es'
          ? 'comercio'
          : (json['storeType'] ?? 'comercio').toString(),
      language: resolvedLang,
      nombreComercio: (json['nombreComercio'] ?? 'Mi Comercio').toString(),
      planStatus: (json['planStatus'] ?? 'active').toString(),
      isPaused: json['isPaused'] == true,
      rotationSeconds: (json['rotationSeconds'] as num?)?.toInt() ?? 20,
      promociones: rawPromos
          .whereType<Map<String, dynamic>>()
          .map(PromoItem.fromJson)
          .toList(),
      mediosPago: PaymentMethodsConfig.fromJson(
        json['mediosPago'] as Map<String, dynamic>?,
      ),
      activeScreens: screens,
      quinielaVespertina: LotteryGameData.fromJson(
        json['quinielaVespertina'] as Map<String, dynamic>?,
      ),
      tombolaVespertina: LotteryGameData.fromJson(
        json['tombolaVespertina'] as Map<String, dynamic>?,
      ),
      quinielaNocturna: LotteryGameData.fromJson(
        json['quinielaNocturna'] as Map<String, dynamic>?,
      ),
      tombolaNocturna: LotteryGameData.fromJson(
        json['tombolaNocturna'] as Map<String, dynamic>?,
      ),
      cincoDeOro: CincoDeOroData.fromJson(
        json['cincoDeOro'] as Map<String, dynamic>?,
      ),
      updatedAt: json['updatedAt']?.toString(),
      rawJson: json,
    );
  }

  Map<String, dynamic> toSavePayload() {
    return {
      'nombreComercio': nombreComercio,
      'isPaused': isPaused,
      'rotationSeconds': rotationSeconds,
      'activeScreens': activeScreens,
      'promociones': promociones.map((p) => p.toJson()).toList(),
      'mediosPago': mediosPago.toJson(),
      'configUpdatedAt': DateTime.now().toUtc().toIso8601String(),
    };
  }

  BoardData copyWith({
    String? nombreComercio,
    bool? isPaused,
    int? rotationSeconds,
    List<PromoItem>? promociones,
    PaymentMethodsConfig? mediosPago,
    Map<String, bool>? activeScreens,
    String? planStatus,
  }) {
    return BoardData(
      storeSlug: storeSlug,
      storeType: storeType,
      language: language,
      nombreComercio: nombreComercio ?? this.nombreComercio,
      planStatus: planStatus ?? this.planStatus,
      isPaused: isPaused ?? this.isPaused,
      rotationSeconds: rotationSeconds ?? this.rotationSeconds,
      promociones: promociones ?? this.promociones,
      mediosPago: mediosPago ?? this.mediosPago,
      activeScreens: activeScreens ?? this.activeScreens,
      quinielaVespertina: quinielaVespertina,
      tombolaVespertina: tombolaVespertina,
      quinielaNocturna: quinielaNocturna,
      tombolaNocturna: tombolaNocturna,
      cincoDeOro: cincoDeOro,
      updatedAt: updatedAt,
      rawJson: rawJson,
    );
  }
}

class TvSyncStatus {
  const TvSyncStatus({
    required this.connectedTvs,
    required this.tvIsUpToDate,
    this.lastTvSyncAt,
  });

  final int connectedTvs;
  final bool tvIsUpToDate;
  final String? lastTvSyncAt;

  factory TvSyncStatus.fromJson(Map<String, dynamic> json) {
    return TvSyncStatus(
      connectedTvs: (json['connectedTvs'] as num?)?.toInt() ?? 0,
      tvIsUpToDate: json['tvIsUpToDate'] == true,
      lastTvSyncAt: json['lastTvSyncAt']?.toString(),
    );
  }
}
