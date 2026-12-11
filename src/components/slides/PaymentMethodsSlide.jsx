import React, { useRef, useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, QrCode } from 'lucide-react';
import { OfficialFooter } from '../common/OfficialFooter';
import {
  normalizeLanguage,
  getPaymentMethodsCatalogForLang,
  getDefaultMediosPagoForLang,
  t
} from '../../utils/i18n';

export const DEFAULT_MEDIOS_PAGO = {
  enabled: false,
  titulo: '¡ACEPTAMOS TODOS LOS MEDIOS DE PAGO!',
  subtitulo: 'Pagá cómodo, rápido y sin vueltas en nuestro mostrador',
  notaPie: 'Consultá promociones vigentes • Pagos con QR, Tarjetas sin contacto y Efectivo',
  tema: 'mercado', // 'mercado' | 'vip' | 'esmeralda'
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

export const PAYMENT_THEMES = [
  {
    id: 'mercado',
    label: '💙 Celeste Mercado Pago',
    bgGradient: 'linear-gradient(135deg, #00338d 0%, #006fb9 52%, #00204a 100%)',
    accent: '#FFE600',
    subtitleColor: '#FEF08A',
    cardBorder: '#38BDF8'
  },
  {
    id: 'vip',
    label: '🖤 Oscuro Ejecutivo Oro',
    bgGradient: 'linear-gradient(135deg, #090d16 0%, #151f32 52%, #030712 100%)',
    accent: '#FACC15',
    subtitleColor: '#FDE68A',
    cardBorder: '#FACC15'
  },
  {
    id: 'esmeralda',
    label: '💚 Verde Financiero',
    bgGradient: 'linear-gradient(135deg, #064e3b 0%, #047857 52%, #022c22 100%)',
    accent: '#FDE047',
    subtitleColor: '#A7F3D0',
    cardBorder: '#34D399'
  }
];

/**
 * Catálogo de medios de pago uruguayos e internacionales con logos vectoriales SVG 100% offline.
 */
export const PAYMENT_METHODS_CATALOG = [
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

function BrandVectorLogo({ id, large = false, language = 'es' }) {
  const lang = normalizeLanguage(language);
  const svgStyle = large
    ? { width: '188px', height: '58px', display: 'block' }
    : { width: '154px', height: '56px', display: 'block' };

  switch (id) {
    case 'wechatPay':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#07C160" />
          <ellipse cx="42" cy="36" rx="18" ry="14" fill="#FFFFFF" />
          <circle cx="36" cy="34" r="2.2" fill="#07C160" />
          <circle cx="48" cy="34" r="2.2" fill="#07C160" />
          <ellipse cx="56" cy="44" rx="14" ry="11" fill="#E6FFF1" stroke="#07C160" strokeWidth="2" />
          <circle cx="52" cy="43" r="1.8" fill="#07C160" />
          <circle cx="60" cy="43" r="1.8" fill="#07C160" />
          <text x="82" y="36" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
            微信支付
          </text>
          <text x="82" y="56" fill="#D1FAE5" fontSize="14" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            WeChat Pay
          </text>
        </svg>
      );
    case 'alipay':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#1677FF" />
          <rect x="18" y="14" width="48" height="48" rx="12" fill="#FFFFFF" />
          <text x="42" y="49" textAnchor="middle" fill="#1677FF" fontSize="30" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
            支
          </text>
          <text x="82" y="36" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
            支付宝
          </text>
          <text x="82" y="56" fill="#DBEAFE" fontSize="14" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            Alipay
          </text>
        </svg>
      );
    case 'unionPay':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#0F172A" />
          <path d="M22,16 h24 l-8,44 h-24 z" fill="#E21836" />
          <path d="M46,16 h24 l-8,44 h-24 z" fill="#00447C" />
          <path d="M70,16 h24 l-8,44 h-24 z" fill="#007B84" />
          <text x="108" y="37" fill="#FFFFFF" fontSize="21" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
            中国银联
          </text>
          <text x="108" y="56" fill="#94A3B8" fontSize="14" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            UnionPay
          </text>
        </svg>
      );
    case 'applePay':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#111827" stroke="#E5E7EB" strokeWidth="2" />
          <text x="130" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="29" fontWeight="900" fontFamily="-apple-system, Montserrat, Arial, sans-serif">
             Pay
          </text>
        </svg>
      );
    case 'googlePay':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <text x="72" y="48" textAnchor="middle" fill="#4285F4" fontSize="31" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
            G
          </text>
          <text x="150" y="48" textAnchor="middle" fill="#374151" fontSize="28" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            Pay
          </text>
        </svg>
      );
    case 'mercadoPago':
      return (
        <svg viewBox="0 0 260 76" style={svgStyle}>
          <rect x="1" y="2" width="258" height="72" rx="14" fill="#FFE600" />
          {/* Óvalo oficial Mercado Pago (handshake azul marino #2D3277 sobre amarillo #FFE600) */}
          <ellipse cx="46" cy="38" rx="30" ry="21" fill="#FFFFFF" stroke="#2D3277" strokeWidth="3.2" />
          <path
            d="M 24,36 C 29,28 37,27 44,32 C 50,27 58,28 65,36"
            fill="none"
            stroke="#2D3277"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 28,42 C 36,48 51,48 60,41"
            fill="none"
            stroke="#2D3277"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M 35,37 L 41,42 L 47,36 L 53,41"
            fill="none"
            stroke="#009EE3"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="86"
            y="34"
            fill="#2D3277"
            fontSize="23"
            fontWeight="800"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="-0.6"
          >
            mercado
          </text>
          <text
            x="86"
            y="58"
            fill="#2D3277"
            fontSize="25"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="-0.6"
          >
            pago
          </text>
        </svg>
      );

    case 'visa':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          {/* Oficial VISA Wordmark: azul #1A1F71 + ala dorada #F7B600 en la V */}
          <polygon points="32,20 53,20 45,32 38,24" fill="#F7B600" />
          <text
            x="114"
            y="54"
            textAnchor="middle"
            fill="#1A1F71"
            fontSize="44"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="2"
          >
            VISA
          </text>
          <rect x="26" y="61" width="168" height="4" rx="2" fill="#F7B600" />
        </svg>
      );

    case 'mastercard':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          {/* Círculos oficiales Mastercard (#EB001B, #F79E1B, intersección #FF5F00) */}
          <circle cx="91" cy="31" r="20" fill="#EB001B" />
          <circle cx="129" cy="31" r="20" fill="#F79E1B" />
          <path
            d="M 110,15.3 A 20,20 0 0,1 110,46.7 A 20,20 0 0,1 110,15.3 Z"
            fill="#FF5F00"
          />
          <text
            x="110"
            y="64"
            textAnchor="middle"
            fill="#111827"
            fontSize="14.5"
            fontWeight="800"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="0.4"
          >
            mastercard
          </text>
        </svg>
      );

    case 'debito':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#0F172A" />
          <rect x="16" y="22" width="30" height="22" rx="4" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <line x1="16" y1="33" x2="46" y2="33" stroke="#92400E" strokeWidth="1.5" />
          <line x1="31" y1="22" x2="31" y2="44" stroke="#92400E" strokeWidth="1.5" />
          <path d="M 55,28 Q 60,33 55,38" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 61,24 Q 69,33 61,42" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
          <text x="80" y="31" fill="#7DD3FC" fontSize="11.5" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif" letterSpacing="1">
            TARJETA
          </text>
          <text x="80" y="54" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
            DÉBITO
          </text>
        </svg>
      );

    case 'credito':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#1E1B4B" />
          <rect x="2" y="13" width="216" height="10" fill="#FACC15" />
          <rect x="18" y="34" width="26" height="18" rx="3" fill="#FDE047" />
          <text x="55" y="52" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
            CRÉDITO
          </text>
        </svg>
      );

    case 'oca':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          {/* Identidad oficial actual OCA Uruguay: tipografía geométrica azul institucional + acento OCA Blue */}
          <text
            x="110"
            y="49"
            textAnchor="middle"
            fill="#004B93"
            fontSize="44"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="5"
          >
            OCA
          </text>
          <rect x="34" y="57" width="152" height="6" rx="3" fill="#009EE3" />
        </svg>
      );

    case 'brou':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#003876" />
          {/* Sol de Mayo dorado simplificado oficial BROU */}
          <g transform="translate(38, 38)">
            <circle cx="0" cy="0" r="10" fill="#F2A900" />
            <line x1="0" y1="-17" x2="0" y2="-12" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
            <line x1="0" y1="12" x2="0" y2="17" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
            <line x1="-17" y1="0" x2="-12" y2="0" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
            <line x1="12" y1="0" x2="17" y2="0" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
            <line x1="-12" y1="-12" x2="-8.5" y2="-8.5" stroke="#F2A900" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="8.5" y1="8.5" x2="12" y2="12" stroke="#F2A900" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="12" y1="-12" x2="8.5" y2="-8.5" stroke="#F2A900" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="-8.5" y1="8.5" x2="-12" y2="12" stroke="#F2A900" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <text x="68" y="39" fill="#FFFFFF" fontSize="25" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif" letterSpacing="1">
            BROU
          </text>
          <text x="68" y="56" fill="#FDE047" fontSize="13" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            MiDinero • Transf.
          </text>
        </svg>
      );

    case 'anda':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#00853E" />
          <rect x="2" y="59" width="216" height="14" fill="#005C2B" />
          <text
            x="110"
            y="47"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="3"
          >
            ANDA
          </text>
        </svg>
      );

    case 'cabal':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#004B8D" />
          <path d="M 2,52 Q 110,66 218,46 L 218,73 L 2,73 Z" fill="#00AEEF" />
          <text
            x="110"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="33"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="2.5"
          >
            CABAL
          </text>
        </svg>
      );

    case 'efectivo':
    default:
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="2" y="3" width="216" height="70" rx="12" fill="#047857" />
          <circle cx="42" cy="38" r="18" fill="#FDE047" />
          <text
            x="42"
            y="46"
            textAnchor="middle"
            fill="#064E3B"
            fontSize="25"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
          >
            $
          </text>
          <text
            x="132"
            y="46"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="23"
            fontWeight="900"
            fontFamily="Montserrat, PingFang SC, Microsoft YaHei, Arial, sans-serif"
            letterSpacing="1"
          >
            {lang === 'zh' ? '现金支付' : lang === 'en' ? 'CASH' : 'EFECTIVO'}
          </text>
        </svg>
      );
  }
}

export function PaymentMethodsSlide({ mediosPago = {}, storeName = 'Mi Comercio', language = 'es' }) {
  const lang = normalizeLanguage(language || mediosPago?._language || 'es');
  const langDefaults = getDefaultMediosPagoForLang(lang);
  const catalogForLang = getPaymentMethodsCatalogForLang(lang);
  const rawMethods = mediosPago?.metodos || {};
  const normalizedMethods = {
    ...langDefaults.metodos,
    ...rawMethods,
    mercadoPago:
      lang !== 'es'
        ? false
        : rawMethods.mercadoPago !== undefined
        ? Boolean(rawMethods.mercadoPago)
        : rawMethods.mercadopago !== undefined
        ? Boolean(rawMethods.mercadopago)
        : langDefaults.metodos.mercadoPago
  };

  const cfg = {
    ...langDefaults,
    ...mediosPago,
    titulo: mediosPago?.titulo || langDefaults.titulo,
    subtitulo: mediosPago?.subtitulo ?? langDefaults.subtitulo,
    notaPie: mediosPago?.notaPie ?? mediosPago?.nota ?? langDefaults.notaPie,
    destacarMercadoPago:
      lang !== 'es'
        ? false
        : mediosPago?.destacarMercadoPago !== undefined
        ? Boolean(mediosPago.destacarMercadoPago)
        : mediosPago?.mostrarQrHero !== undefined
        ? Boolean(mediosPago.mostrarQrHero)
        : langDefaults.destacarMercadoPago,
    metodos: normalizedMethods
  };

  const themeObj = PAYMENT_THEMES.find((t) => t.id === cfg.tema) || PAYMENT_THEMES[0];
  const brandUpper = (storeName || 'Mi Comercio').toUpperCase();

  const activeMethods = catalogForLang.filter((m) => cfg.metodos[m.id]);
  const showMpHero = Boolean(lang === 'es' && cfg.destacarMercadoPago && cfg.metodos.mercadoPago);
  const gridMethods = (showMpHero ? activeMethods.filter((m) => m.id !== 'mercadoPago') : activeMethods).slice(0, 8);

  // Distribución horizontal fija compatible con WebView antiguo de Android TV (sin CSS Grid moderno ni flex gap)
  const cols = gridMethods.length <= 3 ? Math.max(1, gridMethods.length) : gridMethods.length <= 6 && gridMethods.length !== 4 ? 3 : 4;
  const cardWidthPct = cols === 1 ? '46%' : cols === 2 ? '44%' : cols === 3 ? '30.5%' : '23%';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 30px 18px 30px',
        background: themeObj.bgGradient,
        color: '#FFFFFF',
        fontFamily: 'Montserrat, Roboto, sans-serif',
        userSelect: 'none',
        boxSizing: 'border-box'
      }}
    >
      {/* CABECERA SUPERIOR */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
          zIndex: 10
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FFE600',
            color: '#000000',
            border: '3px solid #FFFFFF',
            borderRadius: '16px',
            padding: '8px 18px',
            boxShadow: '0 8px 20px rgba(0,0,0,0.45)'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#000000',
              color: '#FFE600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '12px',
              flexShrink: 0
            }}
          >
            <CreditCard style={{ width: '22px', height: '22px', color: '#FFE600' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 900,
                letterSpacing: '1.4px',
                textTransform: 'uppercase',
                color: '#1E3A8A',
                lineHeight: 1.1
              }}
            >
              {lang === 'zh' ? '快捷安全收银结账' : lang === 'en' ? 'FAST & SECURE PAYMENTS' : 'PAGOS RÁPIDOS Y SEGUROS'}
            </span>
            <span
              style={{
                fontSize: '24px',
                fontWeight: 900,
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                color: '#000000',
                lineHeight: 1.15
              }}
            >
              {brandUpper}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.78)',
            border: `3px solid ${themeObj.accent}`,
            color: themeObj.accent,
            borderRadius: '999px',
            padding: '9px 20px',
            fontWeight: 900,
            fontSize: '16px',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            boxShadow: '0 8px 18px rgba(0,0,0,0.4)'
          }}
        >
          <ShieldCheck style={{ width: '22px', height: '22px', marginRight: '8px', color: themeObj.accent }} />
          <span>{t(lang, 'pay.slideBadge')}</span>
        </div>
      </div>

      {/* BLOQUE CENTRAL */}
      <div
        style={{
          width: '100%',
          maxWidth: '1180px',
          margin: '0 auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10,
          overflow: 'hidden'
        }}
      >
        {/* TÍTULO Y SUBTÍTULO */}
        <div style={{ textAlign: 'center', marginBottom: '14px' }}>
          <h1
            style={{
              margin: 0,
              fontSize: '44px',
              fontWeight: 900,
              lineHeight: 1.08,
              textTransform: 'uppercase',
              letterSpacing: '-0.5px',
              color: '#FFFFFF',
              textShadow: '0 4px 14px rgba(0,0,0,0.8)'
            }}
          >
            {cfg.titulo || DEFAULT_MEDIOS_PAGO.titulo}
          </h1>
          {cfg.subtitulo && (
            <p
              style={{
                margin: '6px 0 0 0',
                fontSize: '20px',
                fontWeight: 700,
                color: themeObj.subtitleColor,
                textShadow: '0 2px 8px rgba(0,0,0,0.65)'
              }}
            >
              {cfg.subtitulo}
            </p>
          )}
        </div>

        {/* BANNER DESTACADO MERCADO PAGO */}
        {showMpHero && (
          <div
            style={{
              width: '94%',
              maxWidth: '980px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 22px',
              marginBottom: '14px',
              borderRadius: '20px',
              background: 'linear-gradient(90deg, #009EE3 0%, #0077B6 60%, #005587 100%)',
              border: '4px solid #FFE600',
              boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '6px 8px',
                  borderRadius: '14px',
                  marginRight: '18px',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}
              >
                <BrandVectorLogo id="mercadoPago" large />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0 }}>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 900,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    color: '#FFE600',
                    marginBottom: '2px'
                  }}
                >
                  ★ PAGÁ CON TU CELULAR O TARJETA ★
                </span>
                <span
                  style={{
                    fontSize: '26px',
                    fontWeight: 900,
                    color: '#FFFFFF',
                    lineHeight: 1.15,
                    textShadow: '0 2px 6px rgba(0,0,0,0.45)'
                  }}
                >
                  MERCADO PAGO • CÓDIGO QR & SIN CONTACTO
                </span>
                <span
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#E0F2FE',
                    marginTop: '2px'
                  }}
                >
                  Dinero en cuenta, Débito y Crédito al instante
                </span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFE600',
                color: '#000000',
                padding: '10px 16px',
                borderRadius: '14px',
                border: '3px solid #FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '16px',
                flexShrink: 0,
                boxShadow: '0 6px 14px rgba(0,0,0,0.35)'
              }}
            >
              <QrCode style={{ width: '36px', height: '36px', color: '#000000' }} />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 900,
                  letterSpacing: '0.8px',
                  textTransform: 'uppercase',
                  color: '#000000',
                  marginTop: '3px'
                }}
              >
                ESCANEÁ QR
              </span>
            </div>
          </div>
        )}

        {/* GRILLA HORIZONTAL DE TARJETAS */}
        {gridMethods.length > 0 && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'stretch'
            }}
          >
            {gridMethods.map((item) => (
              <div
                key={item.id}
                style={{
                  width: cardWidthPct,
                  margin: '6px',
                  borderRadius: '16px',
                  padding: '10px 10px 9px 10px',
                  backgroundColor: '#FFFFFF',
                  border: `3px solid ${themeObj.cardBorder}`,
                  boxShadow: '0 8px 18px rgba(0,0,0,0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box'
                }}
              >
                <BrandVectorLogo id={item.id} language={lang} />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '6px',
                    color: '#0F172A',
                    fontWeight: 900,
                    fontSize: '12px',
                    letterSpacing: '0.6px',
                    textTransform: 'uppercase'
                  }}
                >
                  <CheckCircle2 style={{ width: '14px', height: '14px', color: '#059669', marginRight: '5px', flexShrink: 0 }} />
                  <span>{item.shortLabel || item.label.split(' (')[0]}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PIE INFERIOR */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid rgba(255,255,255,0.28)',
          paddingTop: '10px',
          flexShrink: 0,
          zIndex: 10,
          color: '#FFFFFF'
        }}
      >
        <div style={{ color: '#FFFFFF' }}>
          <OfficialFooter textColor="text-white" storeName={storeName} language={lang} />
        </div>
        {cfg.notaPie && (
          <div
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.78)',
              border: '2px solid #FACC15',
              borderRadius: '12px',
              padding: '6px 14px',
              fontSize: '13px',
              fontWeight: 800,
              color: '#FDE047'
            }}
          >
            {cfg.notaPie}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Vista previa 16:9 escalada exactamente desde 1280x720 para el panel móvil / escritorio.
 */
export function PaymentLivePreview({ mediosPago, storeName = 'Mi Comercio', language = 'es' }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      setScale((el.clientWidth || 320) / 1280);
    };
    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(() => updateScale());
      obs.observe(el);
      return () => obs.disconnect();
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border-2 border-sky-500/50 shadow-2xl select-none"
    >
      <div
        style={{
          width: '1280px',
          height: '720px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          pointerEvents: 'none'
        }}
      >
        <PaymentMethodsSlide mediosPago={mediosPago} storeName={storeName} language={language} />
      </div>
    </div>
  );
}
