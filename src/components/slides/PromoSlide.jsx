import React from 'react';
import { ShoppingBag, Flame, Zap, Sparkles, Gift, Percent, Star, Award } from 'lucide-react';

/**
 * Catálogo exportado de temas/motivos (incluyendo estacionales 100% offline)
 * y variantes de layout para reutilizar en AdminPanel y en la vista previa.
 */
export const PROMO_THEMES = [
  // Motivos Estacionales y de Campaña
  {
    id: 'navidad',
    category: 'seasonal',
    label: '🎄 Navidad',
    fullName: 'Navidad & Fiestas',
    previewBg: 'bg-gradient-to-br from-[#991b1b] via-[#b91c1c] to-[#064e3b]',
    gradient: 'from-[#880d1e] via-[#b91c1c] to-[#064e3b]',
    badgeBg: '#14532d',
    badgeBorder: '#facc15',
    priceColor: '#b91c1c',
    accentBorder: '#facc15',
    defaultBanner: '🎄 ESPECIAL FIESTAS & NAVIDAD ✨'
  },
  {
    id: 'liquidacion',
    category: 'seasonal',
    label: '🏷️ Liquidación',
    fullName: 'Liquidación Fin de Temporada',
    previewBg: 'bg-gradient-to-br from-[#facc15] via-[#ea580c] to-[#991b1b]',
    gradient: 'from-[#b91c1c] via-[#dc2626] to-[#450a0a]',
    badgeBg: '#ffea00',
    badgeTextColor: '#000000',
    badgeBorder: '#ffffff',
    priceColor: '#d90429',
    accentBorder: '#ffea00',
    defaultBanner: '🔥 LIQUIDACIÓN FIN DE TEMPORADA • ¡TODO SE VA! 🔥'
  },
  {
    id: 'halloween',
    category: 'seasonal',
    label: '🎃 Halloween',
    fullName: 'Especial Halloween',
    previewBg: 'bg-gradient-to-br from-[#1e1b4b] via-[#581c87] to-[#ea580c]',
    gradient: 'from-[#0f0720] via-[#4c1d95] to-[#c2410c]',
    badgeBg: '#ea580c',
    badgeBorder: '#facc15',
    priceColor: '#ea580c',
    accentBorder: '#fb923c',
    defaultBanner: '🎃 PROMOS DE MIEDO • HALLOWEEN 🕸️'
  },
  {
    id: 'blackfriday',
    category: 'seasonal',
    label: '🖤 Black Promo',
    fullName: 'Black Friday / Cyber Semana',
    previewBg: 'bg-gradient-to-br from-[#09090b] via-[#18181b] to-[#ca8a04]',
    gradient: 'from-[#050505] via-[#18181b] to-[#27272a]',
    badgeBg: '#facc15',
    badgeTextColor: '#000000',
    badgeBorder: '#ffffff',
    priceColor: '#09090b',
    accentBorder: '#facc15',
    defaultBanner: '⚡ BLACK PROMO • DESCUENTOS IRREPETIBLES ⚡'
  },
  {
    id: 'especial',
    category: 'seasonal',
    label: '🎁 Día Especial',
    fullName: 'Día de la Madre / Padre / Regalos',
    previewBg: 'bg-gradient-to-br from-[#be185d] via-[#db2777] to-[#7e22ce]',
    gradient: 'from-[#831843] via-[#be185d] to-[#4c1d95]',
    badgeBg: '#fdf2f8',
    badgeTextColor: '#9d174d',
    badgeBorder: '#facc15',
    priceColor: '#be185d',
    accentBorder: '#fbcfe8',
    defaultBanner: '🎁 ¡EL REGALO IDEAL ESTÁ ACÁ! ✨'
  },
  // Colores Clásicos de Alto Impacto
  {
    id: 'orange',
    category: 'classic',
    label: '🔥 Naranja',
    fullName: 'Naranja Fuego',
    previewBg: 'bg-gradient-to-b from-[#ea580c] to-[#9a3412]',
    gradient: 'from-[#e63600] via-[#ff5500] to-[#8f1900]',
    badgeBg: '#d90429',
    badgeBorder: '#ffea00',
    priceColor: '#d90429',
    accentBorder: '#ffea00'
  },
  {
    id: 'yellow',
    category: 'classic',
    label: '⭐ Amarillo',
    fullName: 'Amarillo Impacto',
    previewBg: 'bg-gradient-to-b from-[#ca8a04] to-[#713f12]',
    gradient: 'from-[#cc7000] via-[#ff9900] to-[#804600]',
    badgeBg: '#d90429',
    badgeBorder: '#ffea00',
    priceColor: '#d90429',
    accentBorder: '#ffea00'
  },
  {
    id: 'purple',
    category: 'classic',
    label: '⚡ Violeta',
    fullName: 'Violeta Neón',
    previewBg: 'bg-gradient-to-b from-[#7e22ce] to-[#3b0764]',
    gradient: 'from-[#580cb8] via-[#791ef0] to-[#360475]',
    badgeBg: '#d90429',
    badgeBorder: '#ffea00',
    priceColor: '#580cb8',
    accentBorder: '#ffea00'
  },
  {
    id: 'red',
    category: 'classic',
    label: '💥 Rojo',
    fullName: 'Rojo Explosivo',
    previewBg: 'bg-gradient-to-b from-[#dc2626] to-[#7f1d1d]',
    gradient: 'from-[#c90016] via-[#f0132b] to-[#7a000a]',
    badgeBg: '#111827',
    badgeBorder: '#ffea00',
    priceColor: '#d90429',
    accentBorder: '#ffea00'
  },
  {
    id: 'blue',
    category: 'classic',
    label: '❄️ Azul',
    fullName: 'Azul Real',
    previewBg: 'bg-gradient-to-b from-[#2563eb] to-[#1e3a8a]',
    gradient: 'from-[#0040cc] via-[#0066ff] to-[#002273]',
    badgeBg: '#d90429',
    badgeBorder: '#ffea00',
    priceColor: '#0040cc',
    accentBorder: '#ffea00'
  },
  {
    id: 'emerald',
    category: 'classic',
    label: '🌿 Verde',
    fullName: 'Verde Fresco',
    previewBg: 'bg-gradient-to-b from-[#059669] to-[#064e3b]',
    gradient: 'from-[#00853e] via-[#00b354] to-[#004f24]',
    badgeBg: '#d90429',
    badgeBorder: '#ffea00',
    priceColor: '#00853e',
    accentBorder: '#ffea00'
  }
];

export const PROMO_MODELS = [
  { id: 'inclinado', title: '⚡ Inclinado / \\', desc: 'Impacto dinámico callejero' },
  { id: 'clasico', title: '🏷️ Clásico Recto', desc: 'Cartel centrado directo' },
  { id: 'dividido', title: '📦 2 Columnas', desc: 'Detalle izq + precio der' },
  { id: 'urgencia', title: '🚨 Liquidación', desc: 'Cintas de oferta + Antes/Ahora' },
  { id: 'vitrina', title: '💎 Vitrina Boutique', desc: 'Marco elegante para comercios' },
  { id: 'lista', title: '📋 Pizarra / Menú', desc: 'Separá ítems con | o renglón' }
];

export const QUICK_TEMPLATES = [
  {
    id: 'tpl-navidad',
    label: '🎄 Navidad',
    tag: '🎄 ESPECIAL NAVIDAD',
    titulo: 'Canasta & Regalos de Fiestas',
    subtitulo: '¡Reservá hoy con descuento especial!',
    precio: '$ 990',
    precioAnterior: '$ 1.290',
    tema: 'navidad',
    modelo: 'vitrina'
  },
  {
    id: 'tpl-liquidacion',
    label: '🏷️ Fin de Temporada',
    tag: 'LIQUIDACIÓN TOTAL',
    titulo: '¡Liquidación Fin de Temporada!',
    subtitulo: 'Hasta 40% OFF en artículos seleccionados',
    precio: '$ 590',
    precioAnterior: '$ 990',
    tema: 'liquidacion',
    modelo: 'urgencia'
  },
  {
    id: 'tpl-halloween',
    label: '🎃 Halloween',
    tag: '🎃 NOCHE DE BRUJAS',
    titulo: 'Combo Halloween Imperdible',
    subtitulo: '¡Precios de miedo solo por esta semana!',
    precio: '$ 250',
    precioAnterior: '',
    tema: 'halloween',
    modelo: 'inclinado'
  },
  {
    id: 'tpl-black',
    label: '🖤 Black Promo',
    tag: '⚡ BLACK PROMO',
    titulo: 'Oportunidad Única Contado',
    subtitulo: 'Stock limitado • Llevátelo hoy',
    precio: '$ 1.490',
    precioAnterior: '$ 2.100',
    tema: 'blackfriday',
    modelo: 'dividido'
  },
  {
    id: 'tpl-menu',
    label: '📋 Pizarra Precios',
    tag: 'PRECIOS DEL DÍA',
    titulo: 'Destacados de Hoy',
    subtitulo: 'Combo Mediodía $ 240 | Promo X2 $ 420 | Especial Familiar $ 690',
    precio: 'DESDE $ 240',
    precioAnterior: '',
    tema: 'emerald',
    modelo: 'lista'
  }
];

function SeasonalBackdrop({ tema }) {
  if (tema === 'navidad') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Esquinas pino y dorado */}
        <div
          className="absolute -top-20 -left-20 w-80 h-80 rounded-full opacity-35"
          style={{ background: 'radial-gradient(circle, #16a34a 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-24 -right-20 w-96 h-96 rounded-full opacity-35"
          style={{ background: 'radial-gradient(circle, #facc15 0%, transparent 70%)' }}
        />
        {/* Copos de nieve y estrellas doradas SVG 100% offline */}
        <svg viewBox="0 0 1200 700" className="w-full h-full opacity-35">
          <g fill="#ffffff">
            <circle cx="90" cy="110" r="5" />
            <circle cx="240" cy="60" r="3.5" />
            <circle cx="420" cy="140" r="4" />
            <circle cx="680" cy="80" r="5" />
            <circle cx="920" cy="130" r="4" />
            <circle cx="1110" cy="95" r="6" />
            <circle cx="150" cy="520" r="4.5" />
            <circle cx="530" cy="590" r="3.5" />
            <circle cx="880" cy="560" r="5" />
            <circle cx="1070" cy="480" r="4" />
          </g>
          <g fill="#fde047" fontSize="34" fontWeight="900">
            <text x="60" y="250">✦</text>
            <text x="1120" y="260">✦</text>
            <text x="1030" y="610">✦</text>
            <text x="120" y="620">✦</text>
          </g>
        </svg>
      </div>
    );
  }

  if (tema === 'halloween') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vh] h-[95vh] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #fb923c 0%, transparent 65%)' }}
        />
        {/* Telaraña sutil en esquina superior + destellos */}
        <svg viewBox="0 0 1200 700" className="w-full h-full opacity-25">
          <g stroke="#fed7aa" strokeWidth="2" fill="none">
            <line x1="0" y1="0" x2="220" y2="0" />
            <line x1="0" y1="0" x2="190" y2="120" />
            <line x1="0" y1="0" x2="120" y2="190" />
            <line x1="0" y1="0" x2="0" y2="220" />
            <path d="M 80 0 Q 70 70 0 80" />
            <path d="M 150 0 Q 130 130 0 150" />
          </g>
          <g fill="#fdba74" fontSize="36">
            <text x="1080" y="150">✦</text>
            <text x="80" y="590">✦</text>
            <text x="1090" y="580">✦</text>
          </g>
        </svg>
      </div>
    );
  }

  if (tema === 'liquidacion' || tema === 'blackfriday') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-15">
        <svg viewBox="0 0 1200 700" className="w-full h-full">
          <defs>
            <pattern id="diagStripes" width="60" height="60" patternTransform="rotate(35 0 0)" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="24" height="60" fill="#facc15" />
            </pattern>
          </defs>
          <rect width="1200" height="70" fill="url(#diagStripes)" />
          <rect y="630" width="1200" height="70" fill="url(#diagStripes)" />
        </svg>
      </div>
    );
  }

  // Sunburst animado liviano por defecto
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
      <svg viewBox="0 0 200 200" className="w-[180vh] h-[180vh] animate-spin-slow">
        <g fill="#ffffff">
          <polygon points="100,100 85,0 115,0" />
          <polygon points="100,100 170,30 185,55" />
          <polygon points="100,100 200,85 200,115" />
          <polygon points="100,100 170,170 145,185" />
          <polygon points="100,100 85,200 115,200" />
          <polygon points="100,100 30,170 15,145" />
          <polygon points="100,100 0,85 0,115" />
          <polygon points="100,100 30,30 55,15" />
        </g>
      </svg>
    </div>
  );
}

export function PromoSlide({ promo = {}, storeName = 'Kiosko Belvedere', storeType = 'kiosko' }) {
  const brandUpper = (storeName || 'Kiosko Belvedere').toUpperCase();
  const isComercio = storeType === 'comercio';

  const {
    tag = 'SUPER OFERTA',
    titulo = '¡Aprovechá Nuestras Promos!',
    subtitulo = 'Los mejores precios para vos',
    precio = '',
    precioAnterior = '',
    nota = `Hasta agotar stock | ${storeName || 'Kiosko Belvedere'}`,
    tema = 'orange',
    modelo = 'inclinado'
  } = promo;

  const themeMeta = PROMO_THEMES.find((t) => t.id === tema) || PROMO_THEMES[5];

  // Parsear ítems múltiples cuando se elige el modelo 'lista' (separados por | o salto de línea)
  const listItems = String(subtitulo || '')
    .split(/\||\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const renderHeaderIcon = () => {
    if (tema === 'navidad' || tema === 'especial') return <Gift className="w-6 h-6" />;
    if (tema === 'liquidacion' || modelo === 'urgencia') return <Percent className="w-6 h-6" />;
    if (modelo === 'vitrina') return <Award className="w-6 h-6" />;
    return <ShoppingBag className="w-6 h-6" />;
  };

  return (
    <div
      className={`w-full h-full relative overflow-hidden flex flex-col justify-between p-5 sm:p-8 pb-5 bg-gradient-to-br ${themeMeta.gradient} text-white select-none`}
    >
      <SeasonalBackdrop tema={tema} />

      {/* CABECERA SUPERIOR: Marca del Comercio & Etiqueta */}
      <div className="w-full flex items-center justify-between z-10 gap-4">
        <div
          className="px-6 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3"
          style={{
            backgroundColor: tema === 'blackfriday' ? '#facc15' : '#ffea00',
            color: '#000000',
            border: '3px solid #ffffff'
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-yellow-300 shadow flex-shrink-0">
            {renderHeaderIcon()}
          </div>

          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest text-red-700 font-black flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-red-600 text-red-600" />
              {themeMeta.defaultBanner || 'DESTACADO'}
            </span>
            <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wider text-black uppercase">
              {brandUpper}
            </span>
          </div>
        </div>

        {tag && (
          <div
            className="flex items-center gap-2 px-6 py-2.5 rounded-full font-black text-lg sm:text-2xl tracking-widest uppercase shadow-2xl animate-pulse"
            style={{
              backgroundColor: themeMeta.badgeBg || '#d90429',
              color: themeMeta.badgeTextColor || '#ffffff',
              border: `3px solid ${themeMeta.badgeBorder || '#ffea00'}`
            }}
          >
            <Flame className="w-6 h-6 text-yellow-300 fill-yellow-300" />
            <span>{tag}</span>
            <Sparkles className="w-6 h-6 text-yellow-300 fill-yellow-300" />
          </div>
        )}
      </div>

      {/* =====================================================================
          MODELO 1: INCLINADO / \ (Dinámico callejero)
      ===================================================================== */}
      {modelo === 'inclinado' && (
        <div className="w-full max-w-6xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-5 sm:gap-6 py-2">
          <div style={{ transform: 'rotate(-2.5deg)' }}>
            <h1
              className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[1.05] max-w-5xl"
              style={{
                color: '#ffffff',
                textShadow: '0 6px 18px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.95)'
              }}
            >
              {titulo}
            </h1>
          </div>

          {subtitulo && (
            <div
              className="px-8 py-3 rounded-full shadow-2xl inline-block"
              style={{
                transform: 'rotate(1deg)',
                backgroundColor: '#0a0a0a',
                color: '#ffea00',
                border: `3px solid ${themeMeta.accentBorder || '#ffea00'}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
              }}
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide">{subtitulo}</p>
            </div>
          )}

          {precio && (
            <div className="relative mt-2 animate-float-price" style={{ transform: 'rotate(4deg)' }}>
              {precioAnterior && (
                <div className="mb-1 text-center">
                  <span className="inline-block bg-black/85 text-gray-300 line-through font-black text-xl sm:text-2xl px-4 py-0.5 rounded-full border border-white/30">
                    ANTES: {precioAnterior}
                  </span>
                </div>
              )}
              <div
                className="px-14 sm:px-20 py-3.5 sm:py-5 rounded-3xl shadow-2xl flex items-center justify-center"
                style={{
                  backgroundColor: '#ffffff',
                  border: `6px solid ${themeMeta.accentBorder || '#ffea00'}`,
                  boxShadow: '0 16px 40px rgba(0,0,0,0.7)'
                }}
              >
                <span
                  className="text-6xl sm:text-8xl md:text-9xl font-black tracking-tighter leading-none"
                  style={{ color: themeMeta.priceColor || '#d90429' }}
                >
                  {precio}
                </span>
              </div>

              <div
                className="absolute -top-4 -right-6 sm:-right-8 font-black text-xs sm:text-sm px-4 py-1.5 rounded-full uppercase tracking-wider shadow-2xl transform -rotate-12 animate-pulse"
                style={{ backgroundColor: '#ffea00', color: '#000000', border: '2px solid #ffffff' }}
              >
                💥 ¡APROVECHÁ!
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODELO 2: DIVIDIDO (2 Columnas)
      ===================================================================== */}
      {modelo === 'dividido' && (
        <div className="w-full max-w-6xl mx-auto my-auto z-10 flex flex-row items-center justify-between gap-6 py-2 px-4">
          <div className="w-3/5 flex flex-col items-start text-left gap-4">
            <h1
              className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight uppercase leading-[1.08]"
              style={{
                color: '#ffffff',
                textShadow: '0 4px 14px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.95)'
              }}
            >
              {titulo}
            </h1>

            {subtitulo && (
              <div
                className="px-6 py-2.5 rounded-2xl shadow-xl inline-block mt-1"
                style={{
                  backgroundColor: '#0a0a0a',
                  color: '#ffea00',
                  border: `3px solid ${themeMeta.accentBorder || '#ffea00'}`
                }}
              >
                <p className="text-xl sm:text-2xl md:text-3xl font-black tracking-wide">{subtitulo}</p>
              </div>
            )}
          </div>

          {precio && (
            <div className="w-2/5 flex justify-center items-center relative animate-float-price">
              <div
                className="px-10 sm:px-12 py-6 sm:py-8 rounded-3xl shadow-2xl flex flex-col items-center justify-center text-center transform rotate-2"
                style={{
                  backgroundColor: '#ffffff',
                  border: `6px solid ${themeMeta.accentBorder || '#ffea00'}`,
                  boxShadow: '0 16px 40px rgba(0,0,0,0.7)'
                }}
              >
                {precioAnterior ? (
                  <span className="text-lg sm:text-2xl font-black line-through text-gray-500 mb-1">
                    Antes {precioAnterior}
                  </span>
                ) : (
                  <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-1">
                    PRECIO ESPECIAL
                  </span>
                )}
                <span
                  className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-none"
                  style={{ color: themeMeta.priceColor || '#d90429' }}
                >
                  {precio}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODELO 3: URGENCIA / LIQUIDACIÓN DE TEMPORADA
      ===================================================================== */}
      {modelo === 'urgencia' && (
        <div className="w-full max-w-6xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-4 py-2">
          <div
            className="px-8 py-2 rounded-xl font-black text-xl sm:text-2xl tracking-[0.2em] uppercase shadow-xl"
            style={{ backgroundColor: '#ffea00', color: '#000000', border: '3px solid #000000' }}
          >
            🚨 ¡OPORTUNIDAD POR TIEMPO LIMITADO! 🚨
          </div>

          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-black uppercase leading-[1.03] max-w-5xl"
            style={{
              color: '#ffffff',
              textShadow: '0 6px 18px rgba(0,0,0,0.95)'
            }}
          >
            {titulo}
          </h1>

          {subtitulo && (
            <p className="text-2xl sm:text-3xl font-extrabold text-yellow-200 max-w-4xl bg-black/55 px-6 py-2 rounded-xl border border-yellow-400/50">
              {subtitulo}
            </p>
          )}

          {precio && (
            <div className="flex items-center justify-center gap-6 mt-2">
              {precioAnterior && (
                <div className="bg-black/85 border-2 border-red-400 px-6 py-4 rounded-2xl flex flex-col items-center">
                  <span className="text-xs font-black uppercase text-red-300 tracking-widest">PRECIO ANTERIOR</span>
                  <span className="text-3xl sm:text-5xl font-black text-gray-300 line-through">{precioAnterior}</span>
                </div>
              )}
              <div
                className="px-14 py-4 rounded-3xl shadow-2xl flex flex-col items-center animate-float-price"
                style={{
                  backgroundColor: '#ffea00',
                  color: '#000000',
                  border: '6px solid #ffffff',
                  boxShadow: '0 16px 40px rgba(0,0,0,0.8)'
                }}
              >
                <span className="text-xs font-black uppercase tracking-widest text-red-700">LLEVÁTELO HOY POR</span>
                <span className="text-6xl sm:text-8xl font-black tracking-tighter leading-none text-black">
                  {precio}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODELO 4: VITRINA BOUTIQUE (Ideal Comercios, Tiendas, Regalos, Navidad)
      ===================================================================== */}
      {modelo === 'vitrina' && (
        <div className="w-full max-w-5xl mx-auto my-auto z-10 px-4">
          <div
            className="w-full rounded-[2rem] p-8 sm:p-10 flex flex-col items-center text-center gap-5 shadow-2xl"
            style={{
              backgroundColor: 'rgba(10, 10, 16, 0.78)',
              border: `4px solid ${themeMeta.accentBorder || '#facc15'}`,
              boxShadow: '0 20px 50px rgba(0,0,0,0.75)'
            }}
          >
            <div className="flex items-center gap-2 text-yellow-300 text-sm font-black uppercase tracking-[0.25em]">
              <Star className="w-4 h-4 fill-yellow-300" />
              <span>SELECCIÓN DESTACADA</span>
              <Star className="w-4 h-4 fill-yellow-300" />
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white uppercase tracking-tight leading-tight">
              {titulo}
            </h1>

            {subtitulo && (
              <p className="text-2xl sm:text-3xl font-semibold text-gray-200 max-w-3xl">{subtitulo}</p>
            )}

            {precio && (
              <div className="flex items-baseline gap-5 mt-1">
                {precioAnterior && (
                  <span className="text-2xl sm:text-3xl font-bold text-gray-400 line-through">{precioAnterior}</span>
                )}
                <div
                  className="px-12 py-3 rounded-2xl font-black text-5xl sm:text-7xl tracking-tight shadow-xl"
                  style={{ backgroundColor: '#ffea00', color: '#000000', border: '3px solid #ffffff' }}
                >
                  {precio}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODELO 5: PIZARRA / MENÚ MULTI-ÍTEM (Panaderías, Carnicerías, Rotiserías)
      ===================================================================== */}
      {modelo === 'lista' && (
        <div className="w-full max-w-5xl mx-auto my-auto z-10 px-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b-4 border-yellow-400 pb-2">
            <h1
              className="text-4xl sm:text-6xl font-black uppercase text-white"
              style={{ textShadow: '0 4px 12px rgba(0,0,0,0.9)' }}
            >
              {titulo}
            </h1>
            {precio && (
              <span
                className="px-6 py-2 rounded-2xl font-black text-3xl sm:text-4xl shadow-xl"
                style={{ backgroundColor: '#ffea00', color: '#000000', border: '3px solid #ffffff' }}
              >
                {precio}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3">
            {(listItems.length > 0 ? listItems : [subtitulo]).slice(0, 4).map((line, i) => (
              <div
                key={i}
                className="w-full px-6 py-3.5 rounded-2xl flex items-center justify-between shadow-xl"
                style={{
                  backgroundColor: 'rgba(10, 10, 14, 0.85)',
                  border: '2px solid rgba(250, 204, 21, 0.7)'
                }}
              >
                <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-wide">
                  <span className="text-yellow-400 mr-3">★</span>
                  {line}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODELO 6: CLÁSICO RECTO (Original)
      ===================================================================== */}
      {(!modelo || modelo === 'clasico') && (
        <div className="w-full max-w-5xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-4 sm:gap-6 py-2">
          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[1.05] max-w-5xl"
            style={{
              color: '#ffffff',
              textShadow: '0 4px 14px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.95)'
            }}
          >
            {titulo}
          </h1>

          {subtitulo && (
            <div
              className="px-8 py-3 rounded-full shadow-2xl inline-block"
              style={{
                backgroundColor: '#0a0a0a',
                color: '#ffea00',
                border: `3px solid ${themeMeta.accentBorder || '#ffea00'}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
              }}
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide">{subtitulo}</p>
            </div>
          )}

          {precio && (
            <div className="relative mt-2 animate-float-price">
              {precioAnterior && (
                <div className="mb-1 text-center">
                  <span className="inline-block bg-black/85 text-gray-300 line-through font-black text-xl sm:text-2xl px-4 py-0.5 rounded-full border border-white/30">
                    ANTES: {precioAnterior}
                  </span>
                </div>
              )}
              <div
                className="px-14 sm:px-20 py-3 sm:py-5 rounded-3xl shadow-2xl flex items-center justify-center"
                style={{
                  backgroundColor: '#ffffff',
                  border: `5px solid ${themeMeta.accentBorder || '#ffea00'}`,
                  boxShadow: '0 12px 35px rgba(0,0,0,0.6)'
                }}
              >
                <span
                  className="text-6xl sm:text-8xl md:text-9xl font-black tracking-tighter leading-none"
                  style={{ color: themeMeta.priceColor || '#d90429' }}
                >
                  {precio}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CINTA INFERIOR ANIMADA: Adaptada según sea Kiosko o Comercio General */}
      <div className="w-full z-10 mb-1">
        <div
          className="w-full py-2.5 overflow-hidden rounded-xl shadow-2xl flex items-center"
          style={{
            backgroundColor: '#000000',
            borderTop: `4px solid ${themeMeta.accentBorder || '#ffea00'}`,
            boxShadow: '0 -4px 15px rgba(0,0,0,0.5)'
          }}
        >
          {isComercio ? (
            <div className="animate-marquee whitespace-nowrap text-sm sm:text-base font-black tracking-widest uppercase">
              <span style={{ color: '#ffffff' }} className="mx-6">🏪 {brandUpper}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">{nota || 'CALIDAD Y ATENCIÓN PERSONALIZADA'}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">{themeMeta.defaultBanner || '¡CONSULTÁ NUESTRAS OFERTAS DE HOY!'}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">¡GRACIAS POR ELEGIRNOS!</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">🏪 {brandUpper}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">{nota || 'CALIDAD Y ATENCIÓN PERSONALIZADA'}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">{themeMeta.defaultBanner || '¡CONSULTÁ NUESTRAS OFERTAS DE HOY!'}</span>
            </div>
          ) : (
            <div className="animate-marquee whitespace-nowrap text-sm sm:text-base font-black tracking-widest uppercase">
              <span style={{ color: '#ffffff' }} className="mx-6">🔥 {brandUpper}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">BEBIDAS BIEN FRÍAS ❄️</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">GOLOSINAS & ALFAJORES 🍫</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">CIGARRILLOS & RECARGAS ⚡</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">TUS JUEGOS DE AZAR EN {brandUpper} 🍀</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">{nota || '¡LOS MEJORES PRECIOS DEL BARRIO!'}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">🔥 {brandUpper}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">BEBIDAS BIEN FRÍAS ❄️</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">GOLOSINAS & ALFAJORES 🍫</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">{nota || '¡LOS MEJORES PRECIOS DEL BARRIO!'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
