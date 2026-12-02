import React, { useRef, useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, QrCode } from 'lucide-react';
import { OfficialFooter } from '../common/OfficialFooter';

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

function BrandVectorLogo({ id, large = false }) {
  const svgStyle = large
    ? { width: '176px', height: '58px', display: 'block' }
    : { width: '148px', height: '54px', display: 'block' };

  switch (id) {
    case 'mercadoPago':
      return (
        <svg viewBox="0 0 240 76" style={svgStyle}>
          <rect x="2" y="4" width="236" height="68" rx="16" fill="#009EE3" />
          {/* Emblema ovalado Mercado Pago */}
          <ellipse cx="46" cy="38" rx="28" ry="19" fill="#FFFFFF" stroke="#002B5C" strokeWidth="2.5" />
          <path
            d="M 27,38 C 33,29 41,29 47,35 C 52,29 59,30 65,38"
            fill="none"
            stroke="#009EE3"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M 32,43 C 40,49 52,49 60,42"
            fill="none"
            stroke="#002B5C"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <text
            x="84"
            y="34"
            fill="#FFFFFF"
            fontSize="20"
            fontWeight="800"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="-0.5"
          >
            mercado
          </text>
          <text
            x="84"
            y="57"
            fill="#FFE600"
            fontSize="24"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="-0.5"
          >
            pago
          </text>
        </svg>
      );

    case 'visa':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#1434CB" />
          <rect x="4" y="56" width="212" height="15" rx="0" fill="#F7B600" />
          <rect x="4" y="5" width="212" height="66" rx="12" fill="none" stroke="#1E40AF" strokeWidth="2" />
          <text
            x="110"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="2"
          >
            VISA
          </text>
        </svg>
      );

    case 'mastercard':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#111827" />
          <circle cx="92" cy="31" r="19" fill="#EB001B" />
          <circle cx="128" cy="31" r="19" fill="#F79E1B" />
          <path
            d="M 110,16.5 A 19,19 0 0,1 110,45.5 A 19,19 0 0,1 110,16.5 Z"
            fill="#FF5F00"
          />
          <text
            x="110"
            y="63"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13.5"
            fontWeight="800"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="0.8"
          >
            mastercard
          </text>
        </svg>
      );

    case 'debito':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
          {/* Chip EMV */}
          <rect x="20" y="24" width="28" height="22" rx="4" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <line x1="20" y1="35" x2="48" y2="35" stroke="#92400E" strokeWidth="1.5" />
          <line x1="34" y1="24" x2="34" y2="46" stroke="#92400E" strokeWidth="1.5" />
          {/* Contactless */}
          <path d="M 58,29 Q 63,35 58,41" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 64,25 Q 72,35 64,45" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <text x="84" y="32" fill="#7DD3FC" fontSize="12" fontWeight="800" fontFamily="Montserrat, Arial, sans-serif">
            TARJETA
          </text>
          <text x="84" y="54" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
            DÉBITO
          </text>
        </svg>
      );

    case 'credito':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#1E1B4B" stroke="#FACC15" strokeWidth="3" />
          <rect x="4" y="15" width="212" height="10" fill="#FACC15" />
          <rect x="20" y="36" width="24" height="17" rx="3" fill="#FDE047" />
          <text x="56" y="53" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
            CRÉDITO
          </text>
        </svg>
      );

    case 'oca':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#005DAA" />
          <rect x="4" y="56" width="140" height="15" fill="#009EE3" />
          <rect x="144" y="56" width="72" height="15" fill="#EF4444" />
          <text
            x="110"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="4"
          >
            OCA
          </text>
        </svg>
      );

    case 'brou':
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#003B73" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="40" cy="38" r="15" fill="#FACC15" />
          <circle cx="40" cy="38" r="9" fill="#003B73" />
          <circle cx="40" cy="38" r="5" fill="#FACC15" />
          <text x="68" y="39" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, Arial, sans-serif">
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
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#15803D" stroke="#86EFAC" strokeWidth="2.5" />
          <text
            x="110"
            y="48"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="34"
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
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#0369A1" stroke="#38BDF8" strokeWidth="2.5" />
          <text
            x="110"
            y="48"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="32"
            fontWeight="900"
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="2"
          >
            CABAL
          </text>
        </svg>
      );

    case 'efectivo':
    default:
      return (
        <svg viewBox="0 0 220 76" style={svgStyle}>
          <rect x="4" y="5" width="212" height="66" rx="12" fill="#047857" stroke="#6EE7B7" strokeWidth="2.5" />
          <circle cx="42" cy="38" r="17" fill="#FDE047" />
          <text
            x="42"
            y="46"
            textAnchor="middle"
            fill="#064E3B"
            fontSize="24"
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
            fontFamily="Montserrat, Arial, sans-serif"
            letterSpacing="1"
          >
            EFECTIVO
          </text>
        </svg>
      );
  }
}

export function PaymentMethodsSlide({ mediosPago = {}, storeName = 'Mi Comercio' }) {
  const rawMethods = mediosPago?.metodos || {};
  const normalizedMethods = {
    ...DEFAULT_MEDIOS_PAGO.metodos,
    ...rawMethods,
    mercadoPago:
      rawMethods.mercadoPago !== undefined
        ? Boolean(rawMethods.mercadoPago)
        : rawMethods.mercadopago !== undefined
        ? Boolean(rawMethods.mercadopago)
        : DEFAULT_MEDIOS_PAGO.metodos.mercadoPago
  };

  const cfg = {
    ...DEFAULT_MEDIOS_PAGO,
    ...mediosPago,
    notaPie: mediosPago?.notaPie ?? mediosPago?.nota ?? DEFAULT_MEDIOS_PAGO.notaPie,
    destacarMercadoPago:
      mediosPago?.destacarMercadoPago !== undefined
        ? Boolean(mediosPago.destacarMercadoPago)
        : mediosPago?.mostrarQrHero !== undefined
        ? Boolean(mediosPago.mostrarQrHero)
        : DEFAULT_MEDIOS_PAGO.destacarMercadoPago,
    metodos: normalizedMethods
  };

  const themeObj = PAYMENT_THEMES.find((t) => t.id === cfg.tema) || PAYMENT_THEMES[0];
  const brandUpper = (storeName || 'Mi Comercio').toUpperCase();

  const activeMethods = PAYMENT_METHODS_CATALOG.filter((m) => cfg.metodos[m.id]);
  const showMpHero = Boolean(cfg.destacarMercadoPago && cfg.metodos.mercadoPago);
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
              PAGOS RÁPIDOS Y SEGUROS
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
          <span>SIN RECARGO • AL INSTANTE</span>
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
                <BrandVectorLogo id={item.id} />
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
          <OfficialFooter textColor="text-white" storeName={storeName} />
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
export function PaymentLivePreview({ mediosPago, storeName = 'Mi Comercio' }) {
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
        <PaymentMethodsSlide mediosPago={mediosPago} storeName={storeName} />
      </div>
    </div>
  );
}
