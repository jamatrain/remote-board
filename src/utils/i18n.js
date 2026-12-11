// ============================================================================
// REMOTE BOARD WEB APP — Multi-Language Dictionary & Regional Payment Catalog
// Supported languages: 'es' (Español), 'en' (English), 'zh' (简体中文)
// ============================================================================

export const SUPPORTED_LANGUAGES = ['es', 'en', 'zh'];

export const LANGUAGE_OPTIONS = [
  { id: 'es', label: '🇪🇸 Español', short: 'ES' },
  { id: 'en', label: '🇺🇸 English', short: 'EN' },
  { id: 'zh', label: '🇨🇳 中文', short: '中文' }
];

export const UY_ONLY_PAYMENT_IDS = new Set([
  'mercadoPago',
  'oca',
  'brou',
  'anda',
  'cabal'
]);

export function normalizeLanguage(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  if (clean.startsWith('zh')) return 'zh';
  if (clean.startsWith('en')) return 'en';
  return 'es';
}

export function getCurrencySymbol(lang = 'es') {
  return normalizeLanguage(lang) === 'zh' ? '¥' : '$';
}

export function getPaymentMethodsCatalogForLang(lang = 'es') {
  const l = normalizeLanguage(lang);
  if (l === 'zh') {
    return [
      { id: 'wechatPay', label: '微信支付 (WeChat Pay)', shortLabel: '微信支付', badge: '扫码即付' },
      { id: 'alipay', label: '支付宝 (Alipay)', shortLabel: '支付宝', badge: '扫码即付' },
      { id: 'unionPay', label: '中国银联 (UnionPay)', shortLabel: '银联', badge: '闪付 / 刷卡' },
      { id: 'visa', label: 'VISA 国际卡', shortLabel: 'VISA', badge: '国际卡' },
      { id: 'mastercard', label: 'Mastercard 万事达', shortLabel: 'MASTERCARD', badge: '国际卡' },
      { id: 'debito', label: '借记卡 / 储蓄卡', shortLabel: '借记卡', badge: '免密闪付' },
      { id: 'credito', label: '信用卡', shortLabel: '信用卡', badge: '支持分期' },
      { id: 'efectivo', label: '人民币现金 (¥)', shortLabel: '现金支付', badge: '现金' }
    ];
  }
  if (l === 'en') {
    return [
      { id: 'applePay', label: 'Apple Pay (Tap to Pay)', shortLabel: 'APPLE PAY', badge: 'Contactless' },
      { id: 'googlePay', label: 'Google Pay (NFC)', shortLabel: 'GOOGLE PAY', badge: 'Contactless' },
      { id: 'visa', label: 'VISA (Debit / Credit)', shortLabel: 'VISA', badge: 'Worldwide' },
      { id: 'mastercard', label: 'Mastercard', shortLabel: 'MASTERCARD', badge: 'Worldwide' },
      { id: 'debito', label: 'Debit Cards', shortLabel: 'DEBIT', badge: 'Contactless' },
      { id: 'credito', label: 'Credit Cards', shortLabel: 'CREDIT', badge: 'Installments' },
      { id: 'efectivo', label: 'Cash ($ USD)', shortLabel: 'CASH', badge: 'Counter' }
    ];
  }
  return [
    { id: 'mercadoPago', label: 'Mercado Pago (QR / App)', shortLabel: 'MERCADO PAGO', badge: 'QR & Link' },
    { id: 'debito', label: 'Tarjetas de Débito', shortLabel: 'DÉBITO', badge: 'Sin Contacto' },
    { id: 'credito', label: 'Tarjetas de Crédito', shortLabel: 'CRÉDITO', badge: 'Cuotas' },
    { id: 'visa', label: 'VISA (Débito / Crédito)', shortLabel: 'VISA', badge: 'Internacional' },
    { id: 'mastercard', label: 'Mastercard', shortLabel: 'MASTERCARD', badge: 'Internacional' },
    { id: 'oca', label: 'OCA (Uruguay)', shortLabel: 'OCA', badge: 'Local UY' },
    { id: 'brou', label: 'BROU / MiDinero / Transf.', shortLabel: 'BROU / MIDINERO', badge: 'Local UY' },
    { id: 'anda', label: 'Tarjeta ANDA', shortLabel: 'ANDA', badge: 'Local UY' },
    { id: 'cabal', label: 'Tarjeta CABAL', shortLabel: 'CABAL', badge: 'Regional' },
    { id: 'efectivo', label: 'Efectivo ($ UYU)', shortLabel: 'EFECTIVO', badge: 'Contado' }
  ];
}

export function getDefaultMediosPagoForLang(lang = 'es') {
  const l = normalizeLanguage(lang);
  if (l === 'zh') {
    return {
      enabled: true,
      titulo: '本店支持多种主流支付方式！',
      subtitulo: '扫码支付或刷卡结账，快捷安全',
      notaPie: '支持微信支付、支付宝、银联、银行卡及现金结账',
      tema: 'esmeralda',
      destacarMercadoPago: false,
      metodos: {
        wechatPay: true,
        alipay: true,
        unionPay: true,
        visa: true,
        mastercard: true,
        debito: true,
        credito: true,
        efectivo: true
      }
    };
  }
  if (l === 'en') {
    return {
      enabled: true,
      titulo: 'WE ACCEPT ALL PAYMENT METHODS!',
      subtitulo: 'Fast, secure, and convenient checkout at the counter',
      notaPie: 'Contactless cards, mobile wallets & cash accepted',
      tema: 'vip',
      destacarMercadoPago: false,
      metodos: {
        applePay: true,
        googlePay: true,
        visa: true,
        mastercard: true,
        debito: true,
        credito: true,
        efectivo: true
      }
    };
  }
  return {
    enabled: false,
    titulo: '¡ACEPTAMOS TODOS LOS MEDIOS DE PAGO!',
    subtitulo: 'Pagá cómodo, rápido y sin vueltas en nuestro mostrador',
    notaPie: 'Consultá promociones vigentes • Pagos con QR, Tarjetas sin contacto y Efectivo',
    tema: 'mercado',
    destacarMercadoPago: true,
    metodos: {
      mercadoPago: true,
      debito: true,
      credito: true,
      visa: true,
      mastercard: true,
      oca: true,
      brou: true,
      anda: false,
      cabal: false,
      efectivo: true
    }
  };
}

export function getLocalizedThemeText(themeId, lang = 'es') {
  const l = normalizeLanguage(lang);
  const map = {
    es: {
      navidad: { label: '🎄 Navidad', banner: '🎄 ESPECIAL NAVIDAD & FIESTAS ✨' },
      liquidacion: { label: '🏷️ Liquidación', banner: '🚨 LIQUIDACIÓN FIN DE TEMPORADA • ¡TODO SE VA! 🚨' },
      halloween: { label: '🎃 Halloween', banner: '🎃 ESPECIAL HALLOWEEN • PRECIOS DE MIEDO 🦇' },
      cyberweek: { label: '💻 Cyber Week', banner: '💻 CYBER WEEK • DESCUENTOS WEB & LOCAL ⚡' },
      blackfriday: { label: '🖤 Black Promo', banner: '⚡ BLACK PROMO VIP • DESCUENTOS IRREPETIBLES ⚡' },
      especial: { label: '🎁 Día Especial', banner: '🎁 ¡EL REGALO PERFECTO ESTÁ ACÁ! ✨' },
      orange: { label: '🔥 Naranja' },
      yellow: { label: '⭐ Amarillo' },
      purple: { label: '⚡ Violeta' },
      red: { label: '🚨 Rojo' },
      blue: { label: '💎 Azul' },
      emerald: { label: '🍀 Verde' }
    },
    en: {
      navidad: { label: '🎄 Holiday', banner: '🎄 HOLIDAY SPECIAL & FESTIVE DEALS ✨' },
      liquidacion: { label: '🏷️ Clearance', banner: '🚨 END-OF-SEASON CLEARANCE • EVERYTHING MUST GO! 🚨' },
      halloween: { label: '🎃 Halloween', banner: '🎃 HALLOWEEN SPECIAL • SPOOKY SAVINGS 🦇' },
      cyberweek: { label: '💻 Cyber Week', banner: '💻 CYBER WEEK • FLASH IN-STORE DEALS ⚡' },
      blackfriday: { label: '🖤 Black Promo', banner: '⚡ BLACK FRIDAY VIP • LIMITED-TIME OFFERS ⚡' },
      especial: { label: '🎁 Special Day', banner: '🎁 THE PERFECT GIFT IS RIGHT HERE! ✨' },
      orange: { label: '🔥 Orange' },
      yellow: { label: '⭐ Gold' },
      purple: { label: '⚡ Purple' },
      red: { label: '🚨 Red' },
      blue: { label: '💎 Blue' },
      emerald: { label: '🍀 Emerald' }
    },
    zh: {
      cny: { label: '🏮 2027 羊年春节', banner: '🏮 2027 丁未羊年 • 新春大吉 • 喜迎春节特惠 🧧' },
      double11: { label: '🛍️ 双11狂欢', banner: '🔥 双11购物狂欢节 • 全场抄底直降 ⚡' },
      midautumn: { label: '🥮 中秋佳节', banner: '🌕 花好月圆 • 中秋礼盒特惠 🥮' },
      navidad: { label: '🎄 节日特惠', banner: '🎄 节日限定狂欢 • 礼盒特惠 ✨' },
      liquidacion: { label: '🏷️ 换季清仓', banner: '🚨 换季大清仓 • 全场超值直降 🚨' },
      halloween: { label: '🎃 万圣主题', banner: '🎃 万圣奇妙夜 • 惊喜特价 🦇' },
      cyberweek: { label: '💻 科技狂欢', banner: '💻 限时闪购周 • 门店专享立减 ⚡' },
      blackfriday: { label: '🖤 黑金尊享', banner: '⚡ 黑金会员特卖 • 限时劲爆折扣 ⚡' },
      especial: { label: '🎁 佳节好礼', banner: '🎁 心意好礼 • 门店精选推荐 ✨' },
      orange: { label: '🔥 烈焰橙' },
      yellow: { label: '⭐ 闪耀金' },
      purple: { label: '⚡ 极光紫' },
      red: { label: '🚨 喜庆红' },
      blue: { label: '💎 科技蓝' },
      emerald: { label: '🍀 翡翠绿' }
    }
  };
  return (map[l] && map[l][themeId]) || (map.es && map.es[themeId]) || {};
}

export function getLocalizedQuickTemplates(lang = 'es') {
  const l = normalizeLanguage(lang);
  if (l === 'zh') {
    return [
      {
        id: 'tpl-cny',
        label: '🏮 2027 羊年春节',
        tag: '2027 新春特惠',
        titulo: '2027 丁未羊年新春礼盒',
        subtitulo: '精选年货礼袋 + 吉祥坚果 + 贺岁好礼',
        precio: '¥ 168',
        precioAnterior: '¥ 238',
        nota: '2027 羊年大吉 • 新春限量发售',
        tema: 'cny',
        modelo: 'vitrina'
      },
      {
        id: 'tpl-double11',
        label: '🛍️ 双11狂欢',
        tag: '双11立减50%',
        titulo: '双11全场爆款直降',
        subtitulo: '满 ¥199 减 ¥50 • 进店立享会员折上折',
        precio: '¥ 88',
        precioAnterior: '¥ 168',
        nota: '双11限时抢购 • 售完即止',
        tema: 'double11',
        modelo: 'inclinado'
      },
      {
        id: 'tpl-midautumn',
        label: '🥮 中秋礼盒',
        tag: '中秋团圆',
        titulo: '御品广式月饼礼盒',
        subtitulo: '流心奶黄 + 双黄莲蓉 + 茗茶搭配',
        precio: '¥ 128',
        precioAnterior: '¥ 188',
        nota: '花好月圆 • 门店现货供应',
        tema: 'midautumn',
        modelo: 'columnas'
      },
      {
        id: 'tpl-menu-zh',
        label: '📋 价目表 / 菜单',
        tag: '今日招牌',
        titulo: '人气饮品与现烤点心',
        subtitulo: '生椰拿铁 ¥22 | 现烤牛角包 ¥18 | 杨枝甘露 ¥25',
        precio: '¥ 18 起',
        precioAnterior: '',
        nota: '每日新鲜现做 • 欢迎品尝',
        tema: 'orange',
        modelo: 'lista'
      }
    ];
  }
  if (l === 'en') {
    return [
      {
        id: 'tpl-holiday-en',
        label: '🎄 Holiday Combo',
        tag: 'HOLIDAY SPECIAL',
        titulo: 'FAMILY HOLIDAY BUNDLE',
        subtitulo: 'Artisan Cake + Sparkling Cider + Gift Box',
        precio: '$ 17.90',
        precioAnterior: '$ 24.90',
        nota: 'While supplies last',
        tema: 'navidad',
        modelo: 'vitrina'
      },
      {
        id: 'tpl-clear-en',
        label: '🚨 Clearance',
        tag: 'UP TO 50% OFF',
        titulo: 'SEASONAL CLEARANCE',
        subtitulo: '2-for-1 on selected in-store favorites',
        precio: '$ 9.90',
        precioAnterior: '$ 19.90',
        nota: 'In-store stock only',
        tema: 'liquidacion',
        modelo: 'inclinado'
      },
      {
        id: 'tpl-cyber-en',
        label: '💻 Cyber Week',
        tag: 'CYBER 40% OFF',
        titulo: 'WIRELESS PRO HEADPHONES',
        subtitulo: 'Active Noise Cancelling • 1-Year Warranty',
        precio: '$ 59',
        precioAnterior: '$ 99',
        nota: 'Today only at the counter',
        tema: 'cyberweek',
        modelo: 'columnas'
      },
      {
        id: 'tpl-menu-en',
        label: '📋 Menu / Price List',
        tag: 'DAILY MENU',
        titulo: 'FRESH COFFEE & BAKERY',
        subtitulo: 'Espresso $3.50 | Croissant $2.90 | Fresh Juice $4.20',
        precio: 'From $ 3.50',
        precioAnterior: '',
        nota: 'Prepared fresh all day',
        tema: 'orange',
        modelo: 'lista'
      }
    ];
  }
  return null; // Use existing Spanish QUICK_TEMPLATES in PromoSlide.jsx
}

const UI_STRINGS = {
  es: {
    // General & Auth
    'auth.title': 'Panel de Control',
    'auth.subtitle': 'Ingresá el PIN de seguridad (4 a 6 dígitos)',
    'auth.pinPlaceholder': 'PIN (6 dígitos)',
    'auth.loginBtn': 'Ingresar al Panel',
    'auth.wrongPin': 'PIN incorrecto. Verificá los dígitos.',
    'auth.rateLimited': 'Demasiados intentos fallidos. Esperá 15 minutos.',
    'auth.logout': 'Cerrar sesión',
    'auth.storeNotFoundTitle': 'Comercio no encontrado',
    'auth.storeNotFoundDesc': 'El identificador de comercio solicitado no existe en el sistema.',

    // Header & Tabs
    'header.openTv': 'Abrir TV',
    'header.copyTv': 'Copiar link TV',
    'header.copied': '¡Copiado!',
    'header.save': 'Guardar',
    'header.saving': 'Guardando...',
    'header.saved': '¡Guardado y enviado al TV!',
    'tab.promos': 'Ofertas & Placas',
    'tab.payments': 'Medios de Pago',
    'tab.settings': 'Ajustes TV',

    // Remote Control
    'remote.title': 'Control Remoto TV en Vivo',
    'remote.prev': 'Anterior',
    'remote.pause': 'Pausar',
    'remote.resume': 'Reanudar',
    'remote.next': 'Siguiente',
    'remote.reload': 'Recargar TV',
    'remote.tvOnline': 'TV conectado en vivo',
    'remote.tvOffline': 'TV sin conexión directa (usa caché offline)',

    // Promos
    'promo.newBtn': 'Nueva Publicidad',
    'promo.templatesTitle': 'Plantillas Rápidas (1 toque)',
    'promo.active': 'Activa en TV',
    'promo.hidden': 'Oculta',
    'promo.showNow': 'Ver ahora en TV',
    'promo.delete': 'Eliminar',
    'promo.tagLabel': 'Etiqueta superior',
    'promo.titleLabel': 'Título principal',
    'promo.subLabel': 'Subtítulo / Detalle',
    'promo.priceLabel': 'Precio oferta',
    'promo.oldPriceLabel': 'Precio anterior (tachado)',
    'promo.noteLabel': 'Nota al pie',
    'promo.themeLabel': 'Tema / Motivo',
    'promo.modelLabel': 'Diseño de placa',
    'promo.animLabel': 'Nivel de animación',
    'promo.saveAndSend': 'Guardar y Enviar al TV',
    'promo.empty': 'Todavía no creaste promociones. Tocá "Nueva Publicidad" o elegí una plantilla rápida.',

    // Payments
    'pay.enableTitle': 'Activar placa "Medios de Pago" en el TV',
    'pay.enableSub': 'Mostrá en pantalla grande qué tarjetas y pagos digitales aceptás',
    'pay.qrBanner': 'Destacar banner de pago con QR',
    'pay.methodsTitle': 'Medios aceptados en tu comercio',
    'pay.themeTitle': 'Estilo visual de la placa',
    'pay.titleLabel': 'Título principal',
    'pay.subLabel': 'Subtítulo',
    'pay.noteLabel': 'Nota al pie',
    'pay.saveShow': 'Guardar y Ver ahora en TV',
    'pay.slideBadge': 'SIN RECARGO • AL INSTANTE',
    'pay.qrHeroTitle': 'PAGÁ CON CÓDIGO QR',
    'pay.qrHeroSub': 'Escaneá y pagá en segundos desde tu celular',

    // Settings
    'cfg.rotationTitle': 'Tiempo por pantalla en TV',
    'cfg.seconds': 'segundos',
    'cfg.pairTitle': 'Vincular / Desvincular TV',
    'cfg.unpairBtn': 'Desvincular TV remotamente',
    'cfg.pinTitle': 'Cambiar PIN de seguridad',
    'cfg.newPinPh': 'Nuevo PIN (6 dígitos)',
    'cfg.changePinBtn': 'Actualizar PIN',
    'cfg.backupTitle': 'Respaldo local (JSON)',
    'cfg.exportBtn': 'Exportar respaldo',
    'cfg.importBtn': 'Importar respaldo',

    // TV Board & Footer
    'tv.paused': 'PAUSADO',
    'tv.updatedToast': 'Tablero actualizado en vivo',
    'tv.offlineBadge': 'MODO OFFLINE',
    'tv.fullscreen': 'Pantalla completa',
    'tv.suspendedTitle': 'Servicio temporalmente pausado',
    'tv.suspendedDesc': 'Contactá al soporte para reactivar la cartelería de este comercio.',
    'tv.emptyTitle': 'Sin placas activas',
    'tv.emptyDesc': 'Activá al menos una promoción o placa de medios de pago desde tu celular.',
    'footer.info': 'Cartelería Digital',
    'footer.tagline': 'Información y ofertas del local'
  },

  en: {
    // General & Auth
    'auth.title': 'Control Panel',
    'auth.subtitle': 'Enter your store security PIN (4–6 digits)',
    'auth.pinPlaceholder': '6-digit PIN',
    'auth.loginBtn': 'Sign In to Panel',
    'auth.wrongPin': 'Incorrect PIN. Please check the 4 digits.',
    'auth.rateLimited': 'Too many failed attempts. Please wait 15 minutes.',
    'auth.logout': 'Sign Out',
    'auth.storeNotFoundTitle': 'Store not found',
    'auth.storeNotFoundDesc': 'The requested store identifier does not exist.',

    // Header & Tabs
    'header.openTv': 'Open TV',
    'header.copyTv': 'Copy TV Link',
    'header.copied': 'Copied!',
    'header.save': 'Save',
    'header.saving': 'Saving...',
    'header.saved': 'Saved & pushed to TV!',
    'tab.promos': 'Promos & Boards',
    'tab.payments': 'Payment Methods',
    'tab.settings': 'TV Settings',

    // Remote Control
    'remote.title': 'Live TV Remote Control',
    'remote.prev': 'Previous',
    'remote.pause': 'Pause',
    'remote.resume': 'Resume',
    'remote.next': 'Next',
    'remote.reload': 'Reload TV',
    'remote.tvOnline': 'TV connected live',
    'remote.tvOffline': 'TV offline (playing from local cache)',

    // Promos
    'promo.newBtn': 'New Promo Board',
    'promo.templatesTitle': 'Quick Templates (1-tap)',
    'promo.active': 'Live on TV',
    'promo.hidden': 'Hidden',
    'promo.showNow': 'Show on TV Now',
    'promo.delete': 'Delete',
    'promo.tagLabel': 'Top badge',
    'promo.titleLabel': 'Headline',
    'promo.subLabel': 'Subtitle / Details',
    'promo.priceLabel': 'Offer price',
    'promo.oldPriceLabel': 'Original price (strikethrough)',
    'promo.noteLabel': 'Footer note',
    'promo.themeLabel': 'Theme / Motif',
    'promo.modelLabel': 'Board layout',
    'promo.animLabel': 'Animation level',
    'promo.saveAndSend': 'Save & Publish to TV',
    'promo.empty': 'No promos yet. Tap "New Promo Board" or pick a quick template below.',

    // Payments
    'pay.enableTitle': 'Enable "Payment Methods" slide on TV',
    'pay.enableSub': 'Display accepted cards, contactless wallets, and cash on your screen',
    'pay.qrBanner': 'Highlight contactless / QR checkout banner',
    'pay.methodsTitle': 'Accepted payment methods',
    'pay.themeTitle': 'Board visual theme',
    'pay.titleLabel': 'Main headline',
    'pay.subLabel': 'Subtitle',
    'pay.noteLabel': 'Footer note',
    'pay.saveShow': 'Save & Show on TV Now',
    'pay.slideBadge': 'NO EXTRA FEES • INSTANT',
    'pay.qrHeroTitle': 'TAP TO PAY & MOBILE WALLETS',
    'pay.qrHeroSub': 'Fast contactless checkout with phone or card',

    // Settings
    'cfg.rotationTitle': 'Time per slide on TV',
    'cfg.seconds': 'seconds',
    'cfg.pairTitle': 'Pair / Unpair TV Screen',
    'cfg.unpairBtn': 'Unpair TV remotely',
    'cfg.pinTitle': 'Change security PIN',
    'cfg.newPinPh': 'New 4-digit PIN',
    'cfg.changePinBtn': 'Update PIN',
    'cfg.backupTitle': 'Local Backup (JSON)',
    'cfg.exportBtn': 'Export backup',
    'cfg.importBtn': 'Import backup',

    // TV Board & Footer
    'tv.paused': 'PAUSED',
    'tv.updatedToast': 'Board updated live',
    'tv.offlineBadge': 'OFFLINE MODE',
    'tv.fullscreen': 'Fullscreen',
    'tv.suspendedTitle': 'Service temporarily paused',
    'tv.suspendedDesc': 'Please contact support to reactivate signage for this store.',
    'tv.emptyTitle': 'No active slides',
    'tv.emptyDesc': 'Enable at least one promotion or payment board from your phone.',
    'footer.info': 'Smart Digital Signage',
    'footer.tagline': 'In-store offers & live information'
  },

  zh: {
    // General & Auth
    'auth.title': '门店云控后台',
    'auth.subtitle': '请输入您的门店安全 PIN 码（4 至 6 位数字）',
    'auth.pinPlaceholder': '6 位数字 PIN 码',
    'auth.loginBtn': '登录控制后台',
    'auth.wrongPin': 'PIN 码错误，请核对 4 位数字。',
    'auth.rateLimited': '尝试次数过多，请 15 分钟后再试。',
    'auth.logout': '退出登录',
    'auth.storeNotFoundTitle': '未找到该门店',
    'auth.storeNotFoundDesc': '请求的门店标识符不存在，请检查链接。',

    // Header & Tabs
    'header.openTv': '打开电视屏',
    'header.copyTv': '复制电视链接',
    'header.copied': '已复制！',
    'header.save': '保存',
    'header.saving': '保存中...',
    'header.saved': '已保存并推送至电视！',
    'tab.promos': '促销海报',
    'tab.payments': '收款方式',
    'tab.settings': '电视设置',

    // Remote Control
    'remote.title': '电视实时遥控',
    'remote.prev': '上一页',
    'remote.pause': '暂停',
    'remote.resume': '继续轮播',
    'remote.next': '下一页',
    'remote.reload': '刷新电视',
    'remote.tvOnline': '电视已实时在线',
    'remote.tvOffline': '电视离线（正在使用本地缓存轮播）',

    // Promos
    'promo.newBtn': '新建促销海报',
    'promo.templatesTitle': '一键快捷模板',
    'promo.active': '电视展示中',
    'promo.hidden': '已隐藏',
    'promo.showNow': '立即投屏显示',
    'promo.delete': '删除',
    'promo.tagLabel': '顶部标签',
    'promo.titleLabel': '主标题',
    'promo.subLabel': '副标题 / 详情说明',
    'promo.priceLabel': '活动价 (¥)',
    'promo.oldPriceLabel': '划线原价 (¥)',
    'promo.noteLabel': '底部备注',
    'promo.themeLabel': '视觉主题 / 节日风格',
    'promo.modelLabel': '版式布局',
    'promo.animLabel': '动态脉冲等级',
    'promo.saveAndSend': '保存并推送至电视',
    'promo.empty': '暂未创建促销海报。点击“新建促销海报”或选择下方快捷模板即可开始。',

    // Payments
    'pay.enableTitle': '在电视轮播中开启“收款方式”屏',
    'pay.enableSub': '清晰展示本店支持的微信、支付宝、银联、银行卡及现金收款',
    'pay.qrBanner': '高亮显示扫码支付横幅',
    'pay.methodsTitle': '本店支持的收款方式',
    'pay.themeTitle': '看板配色风格',
    'pay.titleLabel': '主标题',
    'pay.subLabel': '副标题',
    'pay.noteLabel': '底部提示',
    'pay.saveShow': '保存并立即在电视展示',
    'pay.slideBadge': '零手续费 • 秒速结账',
    'pay.qrHeroTitle': '支持微信 / 支付宝扫码即付',
    'pay.qrHeroSub': '手机扫一扫，收银台快速结账',

    // Settings
    'cfg.rotationTitle': '单页轮播停留时间',
    'cfg.seconds': '秒',
    'cfg.pairTitle': '电视配对 / 解绑管理',
    'cfg.unpairBtn': '远程解绑电视',
    'cfg.pinTitle': '修改 4 位安全 PIN 码',
    'cfg.newPinPh': '新 PIN 码（4 位数字）',
    'cfg.changePinBtn': '更新 PIN 码',
    'cfg.backupTitle': '本地数据备份 (JSON)',
    'cfg.exportBtn': '导出备份',
    'cfg.importBtn': '导入备份',

    // TV Board & Footer
    'tv.paused': '已暂停',
    'tv.updatedToast': '电视画面已实时更新',
    'tv.offlineBadge': '离线缓存模式',
    'tv.fullscreen': '全屏显示',
    'tv.suspendedTitle': '服务已暂时停用',
    'tv.suspendedDesc': '请联系技术支持以重新激活本门店的数字标牌服务。',
    'tv.emptyTitle': '暂无启用的展示画面',
    'tv.emptyDesc': '请在手机控制端开启至少一张促销海报或收款方式看板。',
    'footer.info': '智能商业数字标牌',
    'footer.tagline': '门店精选优惠与实时资讯'
  }
};

export function t(lang, key) {
  const l = normalizeLanguage(lang);
  return (UI_STRINGS[l] && UI_STRINGS[l][key]) || UI_STRINGS.es[key] || key;
}
