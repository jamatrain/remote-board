import React, { useRef, useState, useEffect } from 'react';
import { CreditCard, Smartphone, ShieldCheck, CheckCircle2, QrCode, Banknote } from 'lucide-react';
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
    gradient: 'from-[#003da5] via-[#007eb5] to-[#002855]',
    accent: '#ffe600',
    cardBorder: '#38bdf8'
  },
  {
    id: 'vip',
    label: '🖤 Oscuro Ejecutivo Oro',
    gradient: 'from-[#090d16] via-[#111827] to-[#030712]',
    accent: '#facc15',
    cardBorder: '#facc15'
  },
  {
    id: 'esmeralda',
    label: '💚 Verde Financiero',
    gradient: 'from-[#064e3b] via-[#047857] to-[#022c22]',
    accent: '#fde047',
    cardBorder: '#34d399'
  }
];

/**
 * Catálogo de medios de pago uruguayos e internacionales con logos vectoriales SVG 100% offline.
 */
export const PAYMENT_METHODS_CATALOG = [
  { id: 'mercadoPago', label: 'Mercado Pago (QR / App)', badge: 'QR & Link' },
  { id: 'debito', label: 'Tarjetas de Débito', badge: 'Sin Contacto' },
  { id: 'credito', label: 'Tarjetas de Crédito', badge: 'Cuotas' },
  { id: 'visa', label: 'VISA (Débito / Crédito)', badge: 'Internacional' },
  { id: 'mastercard', label: 'Mastercard', badge: 'Internacional' },
  { id: 'oca', label: 'OCA (Uruguay)', badge: 'Local UY' },
  { id: 'brou', label: 'BROU / MiDinero / Transf.', badge: 'Local UY' },
  { id: 'anda', label: 'Tarjeta ANDA', badge: 'Local UY' },
  { id: 'cabal', label: 'Tarjeta CABAL', badge: 'Regional' },
  { id: 'efectivo', label: 'Efectivo ($ UYU)', badge: 'Contado' }
];

function BrandVectorLogo({ id }) {
  switch (id) {
    case 'mercadoPago':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1">
          <svg viewBox="0 0 220 72" className="w-40 h-14">
            <rect x="2" y="4" width="216" height="64" rx="16" fill="#009EE3" />
            {/* Óvalo emblema apretón de manos estilo Mercado Pago / MeLi */}
            <ellipse cx="44" cy="36" rx="26" ry="18" fill="#ffffff" stroke="#002855" strokeWidth="2.5" />
            <path
              d="M 27,37 C 34,28 42,28 48,35 C 53,29 59,30 62,37"
              fill="none"
              stroke="#009EE3"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 32,42 C 39,47 49,47 56,41"
              fill="none"
              stroke="#002855"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <text x="80" y="33" fill="#ffffff" fontSize="18" fontWeight="900" fontFamily="Montserrat, sans-serif">
              mercado
            </text>
            <text x="80" y="53" fill="#FFE600" fontSize="21" fontWeight="900" fontFamily="Montserrat, sans-serif">
              pago
            </text>
          </svg>
        </div>
      );

    case 'debito':
      return (
        <svg viewBox="0 0 210 70" className="w-36 h-14">
          <rect x="8" y="6" width="194" height="58" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
          {/* Chip EMV dorado */}
          <rect x="22" y="22" width="26" height="20" rx="4" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
          <line x1="22" y1="32" x2="48" y2="32" stroke="#854d0e" strokeWidth="1.5" />
          <line x1="35" y1="22" x2="35" y2="42" stroke="#854d0e" strokeWidth="1.5" />
          {/* Ondas Contactless */}
          <path d="M 58,27 Q 63,32 58,37" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 63,23 Q 71,32 63,41" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <text x="82" y="34" fill="#38bdf8" fontSize="12" fontWeight="800">TARJETA</text>
          <text x="82" y="52" fill="#ffffff" fontSize="22" fontWeight="900">DÉBITO</text>
        </svg>
      );

    case 'credito':
      return (
        <svg viewBox="0 0 210 70" className="w-36 h-14">
          <rect x="8" y="6" width="194" height="58" rx="12" fill="#1e1b4b" stroke="#facc15" strokeWidth="3" />
          <rect x="8" y="16" width="194" height="11" fill="#facc15" />
          <rect x="22" y="36" width="24" height="16" rx="3" fill="#fde047" />
          <text x="58" y="51" fill="#ffffff" fontSize="22" fontWeight="900">CRÉDITO</text>
        </svg>
      );

    case 'visa':
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#1A1F71" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="6" y="52" width="188" height="12" rx="4" fill="#F7B600" />
          <text
            x="100"
            y="44"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="36"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="2"
            fontFamily="Montserrat, sans-serif"
          >
            VISA
          </text>
        </svg>
      );

    case 'mastercard':
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#111827" stroke="#ffffff" strokeWidth="2" />
          <circle cx="82" cy="31" r="19" fill="#EB001B" />
          <circle cx="118" cy="31" r="19" fill="#F79E1B" fillOpacity="0.92" />
          <text x="100" y="60" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800" letterSpacing="0.5">
            mastercard
          </text>
        </svg>
      );

    case 'oca':
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#0055A5" stroke="#38bdf8" strokeWidth="3" />
          <circle cx="48" cy="35" r="18" fill="#00A8E8" stroke="#ffffff" strokeWidth="3" />
          <circle cx="48" cy="35" r="7" fill="#0055A5" />
          <text x="122" y="46" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900" letterSpacing="2">
            OCA
          </text>
        </svg>
      );

    case 'brou':
      return (
        <svg viewBox="0 0 210 70" className="w-36 h-14">
          <rect x="6" y="6" width="198" height="58" rx="12" fill="#003876" stroke="#facc15" strokeWidth="3" />
          <polygon points="24,48 38,20 52,48" fill="#facc15" />
          <text x="124" y="34" textAnchor="middle" fill="#facc15" fontSize="18" fontWeight="900">
            BROU • MiDinero
          </text>
          <text x="124" y="51" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
            DÉBITO & TRANSFERENCIA
          </text>
        </svg>
      );

    case 'anda':
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#004B93" stroke="#ffffff" strokeWidth="2.5" />
          <text x="100" y="45" textAnchor="middle" fill="#ffffff" fontSize="32" fontWeight="900" letterSpacing="3">
            ANDA
          </text>
        </svg>
      );

    case 'cabal':
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#1d4ed8" stroke="#fde047" strokeWidth="2.5" />
          <text x="100" y="45" textAnchor="middle" fill="#fde047" fontSize="30" fontWeight="900" letterSpacing="2">
            CABAL
          </text>
        </svg>
      );

    case 'efectivo':
    default:
      return (
        <svg viewBox="0 0 200 70" className="w-36 h-14">
          <rect x="6" y="6" width="188" height="58" rx="12" fill="#065f46" stroke="#4ade80" strokeWidth="3" />
          <circle cx="42" cy="35" r="16" fill="#fde047" />
          <text x="42" y="42" textAnchor="middle" fill="#064e3b" fontSize="22" fontWeight="900">$</text>
          <text x="124" y="43" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
            EFECTIVO
          </text>
        </svg>
      );
  }
}

export function PaymentMethodsSlide({ mediosPago = {}, storeName = 'Mi Comercio' }) {
  const cfg = {
    ...DEFAULT_MEDIOS_PAGO,
    ...mediosPago,
    metodos: {
      ...DEFAULT_MEDIOS_PAGO.metodos,
      ...(mediosPago?.metodos || {})
    }
  };

  const themeObj = PAYMENT_THEMES.find((t) => t.id === cfg.tema) || PAYMENT_THEMES[0];
  const brandUpper = (storeName || 'Mi Comercio').toUpperCase();

  const activeMethods = PAYMENT_METHODS_CATALOG.filter((m) => cfg.metodos[m.id]);
  const showMpHero = Boolean(cfg.destacarMercadoPago && cfg.metodos.mercadoPago);
  const gridMethods = showMpHero ? activeMethods.filter((m) => m.id !== 'mercadoPago') : activeMethods;

  const gridColsClass =
    gridMethods.length <= 3
      ? 'grid-cols-3'
      : gridMethods.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-4';

  return (
    <div
      className={`w-full h-full relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br ${themeObj.gradient} text-white select-none`}
    >
      {/* Fondo geométrico luminoso de confianza financiera */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div
          className="absolute -top-24 -right-24 w-[70vh] h-[70vh] rounded-full"
          style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-24 -left-24 w-[70vh] h-[70vh] rounded-full"
          style={{ background: 'radial-gradient(circle, #ffe600 0%, transparent 70%)' }}
        />
      </div>

      {/* CABECERA SUPERIOR */}
      <div className="w-full flex items-center justify-between z-10 gap-4">
        <div
          className="px-6 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3"
          style={{ backgroundColor: '#ffe600', color: '#000000', border: '3px solid #ffffff' }}
        >
          <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-yellow-300 shadow">
            <CreditCard className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest text-blue-900 font-black">
              PAGOS RÁPIDOS Y SEGUROS
            </span>
            <span className="text-2xl sm:text-3xl font-black tracking-wider text-black uppercase">
              {brandUpper}
            </span>
          </div>
        </div>

        <div
          className="px-5 py-2.5 rounded-full font-black text-base sm:text-xl uppercase tracking-wider flex items-center gap-2 shadow-xl"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', border: `3px solid ${themeObj.accent}`, color: themeObj.accent }}
        >
          <ShieldCheck className="w-6 h-6" />
          <span>SIN RECARGO • AL INSTANTE</span>
        </div>
      </div>

      {/* BLOQUE CENTRAL: TÍTULO + HERO MERCADO PAGO + GRILLA DE TARJETAS */}
      <div className="w-full max-w-6xl mx-auto my-auto z-10 flex flex-col items-center gap-4 py-1">
        <div className="text-center">
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-white"
            style={{ textShadow: '0 4px 16px rgba(0,0,0,0.85)' }}
          >
            {cfg.titulo || DEFAULT_MEDIOS_PAGO.titulo}
          </h1>
          {cfg.subtitulo && (
            <p className="text-xl sm:text-2xl font-bold text-yellow-200 mt-1">{cfg.subtitulo}</p>
          )}
        </div>

        {/* BANNER DESTACADO MERCADO PAGO (QR + APP + POS) */}
        {showMpHero && (
          <div
            className="w-full max-w-4xl rounded-3xl px-7 py-4 flex items-center justify-between gap-6 shadow-2xl animate-float-price"
            style={{
              background: 'linear-gradient(90deg, #009EE3 0%, #007eb5 60%, #005f8a 100%)',
              border: '4px solid #ffe600',
              boxShadow: '0 14px 36px rgba(0,0,0,0.65)'
            }}
          >
            <div className="flex items-center gap-5">
              <div className="bg-white p-2 rounded-2xl shadow-lg">
                <BrandVectorLogo id="mercadoPago" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-black uppercase tracking-widest text-[#ffe600]">
                  ★ PAGÁ CON TU CELULAR O TARJETA ★
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  MERCADO PAGO • CÓDIGO QR & SIN CONTACTO
                </span>
                <span className="text-sm sm:text-base font-bold text-sky-100">
                  Dinero en cuenta, Débito y Crédito al instante
                </span>
              </div>
            </div>

            <div className="bg-[#ffe600] text-black px-4 py-3 rounded-2xl flex flex-col items-center justify-center border-2 border-white shadow-xl flex-shrink-0">
              <QrCode className="w-10 h-10 stroke-[2.5]" />
              <span className="text-[11px] font-black uppercase tracking-wider mt-0.5">ESCANEÁ QR</span>
            </div>
          </div>
        )}

        {/* GRILLA DE LOGOS DE MEDIOS DE PAGO HABILITADOS */}
        {gridMethods.length > 0 && (
          <div className={`w-full grid ${gridColsClass} gap-3.5 mt-1`}>
            {gridMethods.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl px-3 py-3 flex flex-col items-center justify-center gap-1.5 shadow-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.96)',
                  border: `3px solid ${themeObj.cardBorder}`,
                  boxShadow: '0 10px 24px rgba(0,0,0,0.45)'
                }}
              >
                <BrandVectorLogo id={item.id} />
                <div className="flex items-center gap-1 text-slate-900 font-black text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{item.label.split(' (')[0]}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PIE INFERIOR */}
      <div className="w-full z-10 flex items-center justify-between border-t border-white/25 pt-2.5">
        <OfficialFooter textColor="text-white" storeName={storeName} />
        {cfg.notaPie && (
          <div className="bg-black/70 border border-yellow-400/60 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-yellow-300">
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
