import 'package:flutter/material.dart';
import 'app_theme.dart';

class AppStrings {
  static String normalizeLang(String? raw) {
    final clean = (raw ?? 'es').trim().toLowerCase();
    if (clean.startsWith('zh')) return 'zh';
    if (clean.startsWith('en')) return 'en';
    return 'es';
  }

  static String languageLabel(String lang) {
    return switch (normalizeLang(lang)) {
      'zh' => '🇨🇳 中文',
      'en' => '🇺🇸 English',
      _ => '🇪🇸 Español',
    };
  }

  static List<PaymentMethodMeta> paymentMethodsForLang(String lang) {
    final l = normalizeLang(lang);
    if (l == 'zh') {
      return const [
        PaymentMethodMeta(
          id: 'wechatPay',
          label: '微信支付 (WeChat Pay)',
          subtitle: '扫码即付 • 门店收银首选',
          color: Color(0xFF07C160),
        ),
        PaymentMethodMeta(
          id: 'alipay',
          label: '支付宝 (Alipay)',
          subtitle: '扫码支付 / 碰一下结账',
          color: Color(0xFF1677FF),
        ),
        PaymentMethodMeta(
          id: 'unionPay',
          label: '中国银联 (UnionPay)',
          subtitle: '闪付 / 云闪付 / 刷卡',
          color: Color(0xFFE21836),
        ),
        PaymentMethodMeta(
          id: 'visa',
          label: 'VISA 国际卡',
          subtitle: '支持国际借记卡与信用卡',
          color: Color(0xFF1A1F71),
        ),
        PaymentMethodMeta(
          id: 'mastercard',
          label: 'Mastercard 万事达',
          subtitle: '支持国际刷卡与非接触闪付',
          color: Color(0xFFEB001B),
        ),
        PaymentMethodMeta(
          id: 'debito',
          label: '借记卡 / 储蓄卡',
          subtitle: '支持芯片卡与闪付',
          color: Color(0xFF0EA5E9),
        ),
        PaymentMethodMeta(
          id: 'credito',
          label: '信用卡',
          subtitle: '支持多家银行信用卡',
          color: Color(0xFF6366F1),
        ),
        PaymentMethodMeta(
          id: 'efectivo',
          label: '人民币现金 (¥)',
          subtitle: '收银台现金结账',
          color: Color(0xFF10B981),
        ),
      ];
    }
    if (l == 'en') {
      return const [
        PaymentMethodMeta(
          id: 'applePay',
          label: 'Apple Pay',
          subtitle: 'Contactless tap-to-pay on iPhone & Watch',
          color: Color(0xFF1F2937),
        ),
        PaymentMethodMeta(
          id: 'googlePay',
          label: 'Google Pay',
          subtitle: 'Fast NFC mobile wallet payments',
          color: Color(0xFF4285F4),
        ),
        PaymentMethodMeta(
          id: 'visa',
          label: 'VISA',
          subtitle: 'Debit & Credit cards worldwide',
          color: Color(0xFF1A1F71),
        ),
        PaymentMethodMeta(
          id: 'mastercard',
          label: 'Mastercard',
          subtitle: 'Debit & Credit cards worldwide',
          color: Color(0xFFEB001B),
        ),
        PaymentMethodMeta(
          id: 'debito',
          label: 'Debit Cards',
          subtitle: 'Chip & contactless tap-to-pay',
          color: Color(0xFF0EA5E9),
        ),
        PaymentMethodMeta(
          id: 'credito',
          label: 'Credit Cards',
          subtitle: 'All major credit cards accepted',
          color: Color(0xFF6366F1),
        ),
        PaymentMethodMeta(
          id: 'efectivo',
          label: 'Cash (\$ USD)',
          subtitle: 'Counter cash payments',
          color: Color(0xFF10B981),
        ),
      ];
    }
    return AppTheme.paymentMethodsCatalog;
  }

  static List<PromoThemeMeta> promoThemesForLang(String lang) {
    final l = normalizeLang(lang);
    if (l == 'zh') {
      return [
        const PromoThemeMeta(
          id: 'cny',
          label: '2027 羊年春节',
          emoji: '🏮',
          isSeasonal: true,
          gradient: [Color(0xFF7F1D1D), Color(0xFFDC2626), Color(0xFF92400E)],
          accent: Color(0xFFFACC15),
        ),
        const PromoThemeMeta(
          id: 'double11',
          label: '双11狂欢',
          emoji: '🛍️',
          isSeasonal: true,
          gradient: [Color(0xFF4C0519), Color(0xFFBE123C), Color(0xFFC2410C)],
          accent: Color(0xFFFDE047),
        ),
        const PromoThemeMeta(
          id: 'midautumn',
          label: '中秋佳节',
          emoji: '🥮',
          isSeasonal: true,
          gradient: [Color(0xFF0B132B), Color(0xFF1E3A8A), Color(0xFF78350F)],
          accent: Color(0xFFFACC15),
        ),
        ...AppTheme.promoThemes,
      ];
    }
    return AppTheme.promoThemes;
  }

  static const Map<String, Map<String, String>> _strings = {
    'es': {
      'tab.promos': 'Ofertas',
      'tab.payments': 'Pagos',
      'tab.remote': 'Control TV',
      'tab.settings': 'Ajustes',
      'promo.saved': 'Publicidad guardada y enviada a la TV',
      'promo.newTitle': 'Nueva Publicidad TV',
      'promo.editTitle': 'Editar Publicidad TV',
      'promo.saveBtn': 'GUARDAR Y ENVIAR A LA TV',
      'pay.enableTitle': 'Activar Slide "Medios de Pago" en TV',
      'pay.enableSub': 'Muestra logos de Mercado Pago, Débito, Crédito y tarjetas de Uruguay',
      'pay.qrBanner': 'Banner destacado "Pagá con QR Mercado Pago"',
      'pay.sectionTitle': 'MEDIOS ACEPTADOS EN TU LOCAL',
      'pay.titleLabel': 'Título',
      'pay.subLabel': 'Subtítulo',
      'pay.noteLabel': 'Nota al pie',
      'pay.saveBtn': 'GUARDAR Y VER AHORA EN TV',
      'tv.unpairTitle': 'Desvincular Televisor',
      'tv.unpairBtn': 'Desvincular TV',
      'cancel': 'Cancelar',
    },
    'en': {
      'tab.promos': 'Promos',
      'tab.payments': 'Payments',
      'tab.remote': 'TV Remote',
      'tab.settings': 'Settings',
      'promo.saved': 'Promo saved and sent to TV',
      'promo.newTitle': 'New TV Promo',
      'promo.editTitle': 'Edit TV Promo',
      'promo.saveBtn': 'SAVE & PUBLISH TO TV',
      'pay.enableTitle': 'Enable "Payment Methods" Slide on TV',
      'pay.enableSub': 'Display accepted cards, Apple Pay, Google Pay & cash',
      'pay.qrBanner': 'Highlight contactless checkout banner',
      'pay.sectionTitle': 'ACCEPTED PAYMENT METHODS',
      'pay.titleLabel': 'Headline',
      'pay.subLabel': 'Subtitle',
      'pay.noteLabel': 'Footer note',
      'pay.saveBtn': 'SAVE & SHOW ON TV NOW',
      'tv.unpairTitle': 'Unpair Television',
      'tv.unpairBtn': 'Unpair TV',
      'cancel': 'Cancel',
    },
    'zh': {
      'tab.promos': '促销海报',
      'tab.payments': '收款方式',
      'tab.remote': '电视遥控',
      'tab.settings': '设置',
      'promo.saved': '促销海报已保存并推送至电视',
      'promo.newTitle': '新建电视促销海报',
      'promo.editTitle': '编辑电视促销海报',
      'promo.saveBtn': '保存并发送至电视',
      'pay.enableTitle': '在电视轮播中开启“收款方式”屏',
      'pay.enableSub': '展示门店支持的微信支付、支付宝、银联、银行卡与现金',
      'pay.qrBanner': '高亮显示扫码支付横幅',
      'pay.sectionTitle': '本店支持的收款方式',
      'pay.titleLabel': '主标题',
      'pay.subLabel': '副标题',
      'pay.noteLabel': '底部提示',
      'pay.saveBtn': '保存并立即在电视展示',
      'tv.unpairTitle': '解绑电视设备',
      'tv.unpairBtn': '解绑电视',
      'cancel': '取消',
    },
  };

  static String t(String lang, String key) {
    final l = normalizeLang(lang);
    return _strings[l]?[key] ?? _strings['es']?[key] ?? key;
  }
}
