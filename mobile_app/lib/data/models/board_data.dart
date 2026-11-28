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

  factory PromoItem.empty() {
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
    );
  }

  factory PromoItem.fromJson(Map<String, dynamic> json) {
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
    'mercadopago': true,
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
      titulo: 'MEDIOS DE PAGO',
      subtitulo: 'Aceptamos Débito, Crédito y Mercado Pago en tu compra',
      nota: 'Consultá por cuotas sin recargo • Pagá con QR al instante',
      tema: 'azul_mp',
      mostrarQrHero: true,
      metodos: Map<String, bool>.from(defaultMetodos),
    );
  }

  factory PaymentMethodsConfig.fromJson(Map<String, dynamic>? json) {
    if (json == null) return PaymentMethodsConfig.defaults();
    final rawMethods = (json['metodos'] as Map<String, dynamic>?) ?? const {};
    final merged = Map<String, bool>.from(defaultMetodos);
    for (final entry in rawMethods.entries) {
      merged[entry.key] = entry.value == true;
    }
    return PaymentMethodsConfig(
      enabled: json['enabled'] == true,
      titulo: (json['titulo'] ?? 'MEDIOS DE PAGO').toString(),
      subtitulo: (json['subtitulo'] ??
              'Aceptamos Débito, Crédito y Mercado Pago en tu compra')
          .toString(),
      nota: (json['nota'] ??
              'Consultá por cuotas sin recargo • Pagá con QR al instante')
          .toString(),
      tema: (json['tema'] ?? 'azul_mp').toString(),
      mostrarQrHero: json['mostrarQrHero'] != false,
      metodos: merged,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'enabled': enabled,
      'titulo': titulo,
      'subtitulo': subtitulo,
      'nota': nota,
      'tema': tema,
      'mostrarQrHero': mostrarQrHero,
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

class BoardData {
  const BoardData({
    required this.storeSlug,
    required this.storeType,
    required this.nombreComercio,
    required this.planStatus,
    required this.isPaused,
    required this.rotationSeconds,
    required this.promociones,
    required this.mediosPago,
    required this.activeScreens,
    this.updatedAt,
    this.rawJson = const {},
  });

  final String storeSlug;
  final String storeType; // 'comercio' | 'kiosko'
  final String nombreComercio;
  final String planStatus;
  final bool isPaused;
  final int rotationSeconds;
  final List<PromoItem> promociones;
  final PaymentMethodsConfig mediosPago;
  final Map<String, bool> activeScreens;
  final String? updatedAt;
  final Map<String, dynamic> rawJson;

  bool get isSuspended => planStatus == 'suspended';
  bool get isKiosko => storeType == 'kiosko';

  factory BoardData.fromJson(Map<String, dynamic> json) {
    final rawPromos = (json['promociones'] as List<dynamic>?) ?? const [];
    final rawScreens =
        (json['activeScreens'] as Map<String, dynamic>?) ?? const {};
    final screens = <String, bool>{};
    for (final entry in rawScreens.entries) {
      screens[entry.key] = entry.value == true;
    }

    return BoardData(
      storeSlug: (json['storeSlug'] ?? 'belvedere').toString(),
      storeType: (json['storeType'] ?? 'comercio').toString(),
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
      nombreComercio: nombreComercio ?? this.nombreComercio,
      planStatus: planStatus ?? this.planStatus,
      isPaused: isPaused ?? this.isPaused,
      rotationSeconds: rotationSeconds ?? this.rotationSeconds,
      promociones: promociones ?? this.promociones,
      mediosPago: mediosPago ?? this.mediosPago,
      activeScreens: activeScreens ?? this.activeScreens,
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
