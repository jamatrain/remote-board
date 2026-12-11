class StoreSummary {
  const StoreSummary({
    required this.slug,
    required this.storeType,
    this.language = 'es',
    required this.nombreComercio,
    required this.planStatus,
    required this.isPaused,
    required this.rotationSeconds,
    required this.promosActivas,
    required this.promosTotales,
    required this.connectedTvs,
    this.paidUntil,
    this.createdAt,
    this.updatedAt,
  });

  final String slug;
  final String storeType; // 'comercio' | 'kiosko'
  final String language; // 'es' | 'en' | 'zh'
  final String nombreComercio;
  final String planStatus; // 'active' | 'trial' | 'past_due' | 'suspended'
  final bool isPaused;
  final int rotationSeconds;
  final int promosActivas;
  final int promosTotales;
  final int connectedTvs;
  final String? paidUntil;
  final String? createdAt;
  final String? updatedAt;

  bool get isSuspended => planStatus == 'suspended';
  bool get isKiosko => storeType == 'kiosko';

  factory StoreSummary.fromJson(Map<String, dynamic> json) {
    return StoreSummary(
      slug: (json['slug'] ?? '').toString(),
      storeType: (json['storeType'] ?? 'comercio').toString(),
      language: (json['language'] ?? 'es').toString(),
      nombreComercio: (json['nombreComercio'] ?? json['slug'] ?? '').toString(),
      planStatus: (json['planStatus'] ?? 'active').toString(),
      isPaused: json['isPaused'] == true,
      rotationSeconds: (json['rotationSeconds'] as num?)?.toInt() ?? 20,
      promosActivas: (json['promosActivas'] as num?)?.toInt() ?? 0,
      promosTotales: (json['promosTotales'] as num?)?.toInt() ?? 0,
      connectedTvs: (json['connectedTvs'] as num?)?.toInt() ?? 0,
      paidUntil: json['paidUntil']?.toString(),
      createdAt: json['createdAt']?.toString(),
      updatedAt: json['updatedAt']?.toString(),
    );
  }
}

class SuperAdminDashboardData {
  const SuperAdminDashboardData({
    required this.supabaseEnabled,
    required this.stores,
    this.supabaseLastError,
    this.globalDrawsUpdatedAt,
  });

  final bool supabaseEnabled;
  final String? supabaseLastError;
  final String? globalDrawsUpdatedAt;
  final List<StoreSummary> stores;

  factory SuperAdminDashboardData.fromJson(Map<String, dynamic> json) {
    final rawList = (json['stores'] as List<dynamic>?) ?? const [];
    return SuperAdminDashboardData(
      supabaseEnabled: json['supabaseEnabled'] == true,
      supabaseLastError: json['supabaseLastError']?.toString(),
      globalDrawsUpdatedAt: json['globalDrawsUpdatedAt']?.toString(),
      stores: rawList
          .whereType<Map<String, dynamic>>()
          .map(StoreSummary.fromJson)
          .toList(),
    );
  }
}
