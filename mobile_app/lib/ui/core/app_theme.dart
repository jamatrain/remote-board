import 'package:flutter/material.dart';

class PromoThemeMeta {
  const PromoThemeMeta({
    required this.id,
    required this.label,
    required this.emoji,
    required this.isSeasonal,
    required this.gradient,
    required this.accent,
  });

  final String id;
  final String label;
  final String emoji;
  final bool isSeasonal;
  final List<Color> gradient;
  final Color accent;
}

class PromoLayoutMeta {
  const PromoLayoutMeta({
    required this.id,
    required this.label,
    required this.description,
  });

  final String id;
  final String label;
  final String description;
}

class PaymentMethodMeta {
  const PaymentMethodMeta({
    required this.id,
    required this.label,
    required this.subtitle,
    required this.color,
  });

  final String id;
  final String label;
  final String subtitle;
  final Color color;
}

class AppTheme {
  static const Color bgDark = Color(0xFF070B14);
  static const Color surfaceDark = Color(0xFF111827);
  static const Color cardDark = Color(0xFF172033);
  static const Color emerald = Color(0xFF10B981);
  static const Color gold = Color(0xFFFACC15);
  static const Color cyan = Color(0xFF06B6D4);
  static const Color danger = Color(0xFFEF4444);

  static ThemeData buildDarkTheme() {
    final colorScheme = ColorScheme.fromSeed(
      seedColor: emerald,
      brightness: Brightness.dark,
      surface: surfaceDark,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: bgDark,
      appBarTheme: const AppBarTheme(
        backgroundColor: surfaceDark,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: cardDark,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: Colors.white.withValues(alpha: 0.08)),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: const Color(0xFF0B1120),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: emerald, width: 1.8),
        ),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: emerald,
          foregroundColor: Colors.black,
          textStyle: const TextStyle(fontWeight: FontWeight.w800),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        ),
      ),
    );
  }

  static const List<PromoThemeMeta> promoThemes = [
    PromoThemeMeta(
      id: 'navidad',
      label: 'Navidad',
      emoji: '🎄',
      isSeasonal: true,
      gradient: [Color(0xFF7F1D1D), Color(0xFF991B1B), Color(0xFF14532D)],
      accent: Color(0xFFFDE047),
    ),
    PromoThemeMeta(
      id: 'cyberweek',
      label: 'Cyber Week',
      emoji: '💻',
      isSeasonal: true,
      gradient: [Color(0xFF090D1F), Color(0xFF1E1B4B), Color(0xFF0E7490)],
      accent: Color(0xFF22D3EE),
    ),
    PromoThemeMeta(
      id: 'liquidacion',
      label: 'Liquidación',
      emoji: '🏷️',
      isSeasonal: true,
      gradient: [Color(0xFF9A3412), Color(0xFFDC2626), Color(0xFF7F1D1D)],
      accent: Color(0xFFFACC15),
    ),
    PromoThemeMeta(
      id: 'halloween',
      label: 'Halloween',
      emoji: '🎃',
      isSeasonal: true,
      gradient: [Color(0xFF1E1035), Color(0xFF4C1D95), Color(0xFF9A3412)],
      accent: Color(0xFFFB923C),
    ),
    PromoThemeMeta(
      id: 'blackfriday',
      label: 'Black Promo',
      emoji: '🖤',
      isSeasonal: true,
      gradient: [Color(0xFF09090B), Color(0xFF18181B), Color(0xFF27272A)],
      accent: Color(0xFFFACC15),
    ),
    PromoThemeMeta(
      id: 'especial',
      label: 'Día Especial',
      emoji: '🎁',
      isSeasonal: true,
      gradient: [Color(0xFF831843), Color(0xFF9D174D), Color(0xFF581C87)],
      accent: Color(0xFFF472B6),
    ),
    PromoThemeMeta(
      id: 'orange',
      label: 'Naranja',
      emoji: '🔥',
      isSeasonal: false,
      gradient: [Color(0xFFEA580C), Color(0xFFDC2626)],
      accent: Color(0xFFFDE047),
    ),
    PromoThemeMeta(
      id: 'emerald',
      label: 'Esmeralda',
      emoji: '💚',
      isSeasonal: false,
      gradient: [Color(0xFF047857), Color(0xFF065F46)],
      accent: Color(0xFF6EE7B7),
    ),
    PromoThemeMeta(
      id: 'blue',
      label: 'Azul',
      emoji: '💙',
      isSeasonal: false,
      gradient: [Color(0xFF1D4ED8), Color(0xFF1E3A8A)],
      accent: Color(0xFF38BDF8),
    ),
    PromoThemeMeta(
      id: 'purple',
      label: 'Violeta',
      emoji: '💜',
      isSeasonal: false,
      gradient: [Color(0xFF7E22CE), Color(0xFF4C1D95)],
      accent: Color(0xFFE879F9),
    ),
    PromoThemeMeta(
      id: 'crimson',
      label: 'Rojo',
      emoji: '❤️',
      isSeasonal: false,
      gradient: [Color(0xFFB91C1C), Color(0xFF7F1D1D)],
      accent: Color(0xFFFCA5A5),
    ),
    PromoThemeMeta(
      id: 'gold',
      label: 'Dorado',
      emoji: '✨',
      isSeasonal: false,
      gradient: [Color(0xFFB45309), Color(0xFF78350F)],
      accent: Color(0xFFFDE047),
    ),
  ];

  static const List<PromoThemeMeta> chinesePromoThemes = [
    PromoThemeMeta(
      id: 'cny',
      label: '2027 羊年春节',
      emoji: '🏮',
      isSeasonal: true,
      gradient: [Color(0xFF7F1D1D), Color(0xFFDC2626), Color(0xFF92400E)],
      accent: Color(0xFFFACC15),
    ),
    PromoThemeMeta(
      id: 'double11',
      label: '双11狂欢',
      emoji: '🛍️',
      isSeasonal: true,
      gradient: [Color(0xFF4C0519), Color(0xFFBE123C), Color(0xFFC2410C)],
      accent: Color(0xFFFDE047),
    ),
    PromoThemeMeta(
      id: 'midautumn',
      label: '中秋佳节',
      emoji: '🥮',
      isSeasonal: true,
      gradient: [Color(0xFF0B132B), Color(0xFF1E3A8A), Color(0xFF78350F)],
      accent: Color(0xFFFACC15),
    ),
  ];

  static PromoThemeMeta promoThemeById(String id) {
    final all = [...chinesePromoThemes, ...promoThemes];
    return all.firstWhere(
      (t) => t.id == id,
      orElse: () => promoThemes[6],
    );
  }

  static const List<PromoLayoutMeta> promoLayouts = [
    PromoLayoutMeta(
      id: 'inclinado',
      label: 'Inclinado',
      description: 'Clásico impactante con precio destacado',
    ),
    PromoLayoutMeta(
      id: 'urgencia',
      label: 'Liquidación / Antes-Ahora',
      description: 'Muestra precio anterior tachado y nuevo precio',
    ),
    PromoLayoutMeta(
      id: 'dividido',
      label: 'Dividido 50/50',
      description: 'Texto a la izquierda, precio gigante a la derecha',
    ),
    PromoLayoutMeta(
      id: 'vitrina',
      label: 'Vitrina Premium',
      description: 'Marco elegante tipo escaparate comercial',
    ),
    PromoLayoutMeta(
      id: 'lista',
      label: 'Combo / Lista',
      description: 'Ideal para varios productos o menú del día',
    ),
    PromoLayoutMeta(
      id: 'clasico',
      label: 'Clásico Limpio',
      description: 'Minimalista de máxima lectura a distancia',
    ),
  ];

  static const List<PaymentMethodMeta> paymentMethodsCatalog = [
    PaymentMethodMeta(
      id: 'mercadoPago',
      label: 'Mercado Pago',
      subtitle: 'QR y App de Mercado Libre',
      color: Color(0xFF009EE3),
    ),
    PaymentMethodMeta(
      id: 'debito',
      label: 'Débito',
      subtitle: 'Todas las tarjetas de débito',
      color: Color(0xFF10B981),
    ),
    PaymentMethodMeta(
      id: 'credito',
      label: 'Crédito',
      subtitle: 'Pagos en cuotas',
      color: Color(0xFF6366F1),
    ),
    PaymentMethodMeta(
      id: 'visa',
      label: 'VISA',
      subtitle: 'Débito y Crédito',
      color: Color(0xFF1A1F71),
    ),
    PaymentMethodMeta(
      id: 'mastercard',
      label: 'Mastercard',
      subtitle: 'Débito y Crédito',
      color: Color(0xFFEB001B),
    ),
    PaymentMethodMeta(
      id: 'oca',
      label: 'OCA',
      subtitle: 'Tarjeta Uruguay',
      color: Color(0xFF005DAA),
    ),
    PaymentMethodMeta(
      id: 'brou',
      label: 'BROU / MiDinero',
      subtitle: 'RedBROU y prepagas UY',
      color: Color(0xFF0284C7),
    ),
    PaymentMethodMeta(
      id: 'anda',
      label: 'ANDA',
      subtitle: 'Tarjeta ANDA',
      color: Color(0xFF15803D),
    ),
    PaymentMethodMeta(
      id: 'cabal',
      label: 'CABAL',
      subtitle: 'Tarjeta CABAL',
      color: Color(0xFF0369A1),
    ),
    PaymentMethodMeta(
      id: 'efectivo',
      label: 'Efectivo',
      subtitle: 'Pesos Uruguayos',
      color: Color(0xFF059669),
    ),
  ];
}
