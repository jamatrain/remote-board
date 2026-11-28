import React from 'react';
import { ShoppingBag, Flame, Zap, Sparkles, Gift, Percent, Star, Award } from 'lucide-react';

/**
 * Catálogo exportado de temas/motivos (con escenografía de TV de alto impacto 100% offline)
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
    gradient: 'from-[#7f1d1d] via-[#b91c1c] to-[#064e3b]',
    badgeBg: '#14532d',
    badgeBorder: '#fde047',
    priceColor: '#b91c1c',
    accentBorder: '#fde047',
    defaultBanner: '🎄 ESPECIAL NAVIDAD & FIESTAS ✨'
  },
  {
    id: 'liquidacion',
    category: 'seasonal',
    label: '🏷️ Liquidación',
    fullName: 'Liquidación Fin de Temporada',
    previewBg: 'bg-gradient-to-br from-[#facc15] via-[#ea580c] to-[#991b1b]',
    gradient: 'from-[#991b1b] via-[#dc2626] to-[#450a0a]',
    badgeBg: '#ffea00',
    badgeTextColor: '#000000',
    badgeBorder: '#000000',
    priceColor: '#d90429',
    accentBorder: '#ffea00',
    defaultBanner: '🚨 LIQUIDACIÓN FIN DE TEMPORADA • ¡TODO SE VA! 🚨'
  },
  {
    id: 'halloween',
    category: 'seasonal',
    label: '🎃 Halloween',
    fullName: 'Especial Halloween',
    previewBg: 'bg-gradient-to-br from-[#1e1b4b] via-[#581c87] to-[#ea580c]',
    gradient: 'from-[#14052b] via-[#3b0764] to-[#9a3412]',
    badgeBg: '#f97316',
    badgeTextColor: '#000000',
    badgeBorder: '#fde047',
    priceColor: '#c2410c',
    accentBorder: '#fb923c',
    defaultBanner: '🎃 ESPECIAL HALLOWEEN • PRECIOS DE MIEDO 🦇'
  },
  {
    id: 'blackfriday',
    category: 'seasonal',
    label: '🖤 Black Promo',
    fullName: 'Black Friday / Cyber Semana',
    previewBg: 'bg-gradient-to-br from-[#09090b] via-[#18181b] to-[#ca8a04]',
    gradient: 'from-[#030305] via-[#111116] to-[#27272a]',
    badgeBg: '#facc15',
    badgeTextColor: '#000000',
    badgeBorder: '#ffffff',
    priceColor: '#09090b',
    accentBorder: '#facc15',
    defaultBanner: '⚡ BLACK PROMO VIP • DESCUENTOS IRREPETIBLES ⚡'
  },
  {
    id: 'especial',
    category: 'seasonal',
    label: '🎁 Día Especial',
    fullName: 'Día de la Madre / Padre / Regalos',
    previewBg: 'bg-gradient-to-br from-[#be185d] via-[#db2777] to-[#7e22ce]',
    gradient: 'from-[#831843] via-[#be185d] to-[#4c1d95]',
    badgeBg: '#fde047',
    badgeTextColor: '#831843',
    badgeBorder: '#ffffff',
    priceColor: '#be185d',
    accentBorder: '#fde047',
    defaultBanner: '🎁 ¡EL REGALO PERFECTO ESTÁ ACÁ! ✨'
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
    titulo: 'Canastas & Regalos de Fiestas',
    subtitulo: '¡Reservá hoy con descuento especial de Navidad!',
    precio: '$ 990',
    precioAnterior: '$ 1.290',
    tema: 'navidad',
    modelo: 'vitrina'
  },
  {
    id: 'tpl-liquidacion',
    label: '🏷️ Fin de Temporada',
    tag: '🔥 LIQUIDACIÓN TOTAL',
    titulo: '¡Liquidación Fin de Temporada!',
    subtitulo: 'Hasta 50% OFF en artículos seleccionados',
    precio: '$ 590',
    precioAnterior: '$ 1.190',
    tema: 'liquidacion',
    modelo: 'urgencia'
  },
  {
    id: 'tpl-halloween',
    label: '🎃 Halloween',
    tag: '🎃 NOCHE DE BRUJAS',
    titulo: 'Super Combo Halloween',
    subtitulo: '¡Precios de miedo solo por esta semana!',
    precio: '$ 250',
    precioAnterior: '$ 350',
    tema: 'halloween',
    modelo: 'inclinado'
  },
  {
    id: 'tpl-black',
    label: '🖤 Black Promo',
    tag: '⚡ BLACK PROMO',
    titulo: 'Oportunidad Única Contado',
    subtitulo: 'Stock limitado • Llevátelo hoy mismo',
    precio: '$ 1.490',
    precioAnterior: '$ 2.100',
    tema: 'blackfriday',
    modelo: 'dividido'
  },
  {
    id: 'tpl-especial',
    label: '🎁 Día Especial',
    tag: '🎁 REGALO IDEAL',
    titulo: 'Sorprendé en su Día Especial',
    subtitulo: 'Presentación de regalo sin cargo adicional',
    precio: '$ 790',
    precioAnterior: '$ 990',
    tema: 'especial',
    modelo: 'vitrina'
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

/**
 * Caja de regalo 3D ilustrada de lujo: cuerpo satinado con brillo lateral,
 * tapa sobresaliente con sombra proyectada, cintas cruzadas metálicas y
 * moño de seda esculpido con lazos dobles, nudo central y colas en V.
 */
function LuxuryGiftBox({
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  boxTop = '#ef4444',
  boxBottom = '#991b1b',
  ribbonTop = '#fef08a',
  ribbonBottom = '#ca8a04',
  bowShadow = '#a16207',
  uid = 'g1'
}) {
  const bodyGrad = `giftBody_${uid}`;
  const lidGrad = `giftLid_${uid}`;
  const ribGrad = `giftRib_${uid}`;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id={bodyGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={boxTop} />
          <stop offset="55%" stopColor={boxBottom} />
          <stop offset="100%" stopColor="#1f0808" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={lidGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={boxTop} />
          <stop offset="100%" stopColor={boxBottom} />
        </linearGradient>
        <linearGradient id={ribGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="22%" stopColor={ribbonTop} />
          <stop offset="75%" stopColor={ribbonBottom} />
          <stop offset="100%" stopColor={bowShadow} />
        </linearGradient>
      </defs>

      {/* Sombra de apoyo en el piso */}
      <ellipse cx="60" cy="136" rx="58" ry="10" fill="rgba(0,0,0,0.45)" />

      {/* Moño de seda esculpido arriba de la tapa */}
      <g transform="translate(60, 34)">
        {/* Lazo izquierdo */}
        <path
          d="M -2,0 C -14,-28 -48,-26 -44,-4 C -41,12 -16,8 -2,2 Z"
          fill={`url(#${ribGrad})`}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <path d="M -8,-3 C -18,-16 -35,-14 -34,-4 C -33,3 -16,2 -8,-1 Z" fill={bowShadow} opacity="0.55" />

        {/* Lazo derecho */}
        <path
          d="M 2,0 C 14,-28 48,-26 44,-4 C 41,12 16,8 2,2 Z"
          fill={`url(#${ribGrad})`}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <path d="M 8,-3 C 18,-16 35,-14 34,-4 C 33,3 16,2 8,-1 Z" fill={bowShadow} opacity="0.55" />

        {/* Colas de cinta cayendo en V */}
        <path
          d="M -4,2 L -24,24 L -15,23 L -11,31 L 0,6 Z"
          fill={`url(#${ribGrad})`}
        />
        <path
          d="M 4,2 L 24,24 L 15,23 L 11,31 L 0,6 Z"
          fill={`url(#${ribGrad})`}
        />

        {/* Nudo 3D central */}
        <rect x="-9" y="-7" width="18" height="14" rx="5" fill={`url(#${ribGrad})`} stroke="#ffffff" strokeWidth="1.5" />
      </g>

      {/* Cuerpo principal de la caja */}
      <rect
        x="12"
        y="52"
        width="96"
        height="82"
        rx="8"
        fill={`url(#${bodyGrad})`}
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="2"
      />
      {/* Brillo satinado lateral izquierdo */}
      <rect x="18" y="56" width="14" height="74" rx="4" fill="rgba(255,255,255,0.16)" />

      {/* Cinta vertical y horizontal del cuerpo */}
      <rect x="50" y="52" width="20" height="82" fill={`url(#${ribGrad})`} />
      <rect x="12" y="84" width="96" height="16" fill={`url(#${ribGrad})`} />

      {/* Sombra proyectada debajo de la tapa */}
      <rect x="12" y="53" width="96" height="8" fill="rgba(0,0,0,0.38)" />

      {/* Tapa superior sobresaliente */}
      <rect
        x="6"
        y="34"
        width="108"
        height="22"
        rx="6"
        fill={`url(#${lidGrad})`}
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="2"
      />
      {/* Brillo superior de la tapa */}
      <rect x="10" y="37" width="100" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
      {/* Cinta vertical en la tapa */}
      <rect x="49" y="34" width="22" height="22" fill={`url(#${ribGrad})`} />
    </g>
  );
}

/**
 * Árbol de Navidad ilustrado con follaje orgánico en 4 niveles sombreados,
 * guirnaldas de perlas doradas, esferas 3D brillantes, macetero festivo y Estrella de Belén radiante.
 */
function FestiveChristmasTree({ x = 18, y = 378, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id="pineTierLight" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="45%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#052e16" />
        </linearGradient>
        <linearGradient id="pineTierDeep" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="55%" stopColor="#166534" />
          <stop offset="100%" stopColor="#052e16" />
        </linearGradient>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#facc15" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="baubleRed" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fecaca" />
          <stop offset="35%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <radialGradient id="baubleGold" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#a16207" />
        </radialGradient>
        <radialGradient id="baubleCyan" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="40%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </radialGradient>
        <linearGradient id="potGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="60%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {/* Sombra en la base */}
      <ellipse cx="105" cy="284" rx="76" ry="12" fill="rgba(0,0,0,0.45)" />

      {/* Macetero festivo rojo y dorado con tronco */}
      <rect x="92" y="226" width="26" height="26" fill="#5c280e" />
      <polygon points="74,244 136,244 128,282 82,282" fill="url(#potGrad)" stroke="#fde047" strokeWidth="3" />
      <rect x="70" y="240" width="70" height="10" rx="4" fill="#facc15" />

      {/* NIVEL 4 (Base ancha con ondas orgánicas de pino) */}
      <path
        d="M 105,132 C 72,168 38,200 10,224 Q 34,242 58,232 Q 82,248 105,236 Q 128,248 152,232 Q 176,242 200,224 C 172,200 138,168 105,132 Z"
        fill="url(#pineTierDeep)"
        stroke="#052e16"
        strokeWidth="2.5"
      />
      {/* NIVEL 3 */}
      <path
        d="M 105,92 C 78,125 48,154 24,178 Q 46,194 68,184 Q 86,198 105,188 Q 124,198 142,184 Q 164,194 186,178 C 162,154 132,125 105,92 Z"
        fill="url(#pineTierLight)"
        stroke="#052e16"
        strokeWidth="2"
      />
      {/* NIVEL 2 */}
      <path
        d="M 105,56 C 84,84 62,110 42,132 Q 62,146 80,137 Q 93,148 105,140 Q 117,148 130,137 Q 148,146 168,132 C 148,110 126,84 105,56 Z"
        fill="url(#pineTierDeep)"
        stroke="#052e16"
        strokeWidth="2"
      />
      {/* NIVEL 1 (Copa superior) */}
      <path
        d="M 105,26 C 90,48 75,68 60,88 Q 76,98 90,91 Q 98,99 105,93 Q 112,99 120,91 Q 134,98 150,88 C 135,68 120,48 105,26 Z"
        fill="url(#pineTierLight)"
        stroke="#14532d"
        strokeWidth="1.8"
      />

      {/* Guirnaldas curvas de perlas doradas envolviendo el árbol */}
      <path
        d="M 68,84 Q 106,108 148,92"
        fill="none"
        stroke="#fde047"
        strokeWidth="3.5"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      <path
        d="M 48,130 Q 105,164 168,136"
        fill="none"
        stroke="#fde047"
        strokeWidth="4"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      <path
        d="M 28,182 Q 105,224 184,186"
        fill="none"
        stroke="#fde047"
        strokeWidth="4.5"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />

      {/* Esferas 3D con brillo especular */}
      <circle cx="90" cy="76" r="7.5" fill="url(#baubleRed)" />
      <circle cx="122" cy="82" r="6.5" fill="url(#baubleGold)" />

      <circle cx="72" cy="118" r="8.5" fill="url(#baubleGold)" />
      <circle cx="108" cy="124" r="9" fill="url(#baubleRed)" />
      <circle cx="140" cy="118" r="7.5" fill="url(#baubleCyan)" />

      <circle cx="52" cy="166" r="9.5" fill="url(#baubleRed)" />
      <circle cx="92" cy="172" r="8.5" fill="url(#baubleCyan)" />
      <circle cx="128" cy="168" r="9.5" fill="url(#baubleGold)" />
      <circle cx="158" cy="164" r="8" fill="url(#baubleRed)" />

      <circle cx="38" cy="214" r="10" fill="url(#baubleGold)" />
      <circle cx="78" cy="218" r="10.5" fill="url(#baubleRed)" />
      <circle cx="118" cy="220" r="9.5" fill="url(#baubleGold)" />
      <circle cx="152" cy="216" r="10" fill="url(#baubleCyan)" />
      <circle cx="176" cy="210" r="8.5" fill="url(#baubleRed)" />

      {/* Luceritos cálidos titilando sobre las ramas */}
      <g className="animate-twinkle" fill="#fef9c3">
        <circle cx="105" cy="56" r="4" />
        <circle cx="84" cy="102" r="4.5" />
        <circle cx="128" cy="146" r="4.5" />
        <circle cx="64" cy="194" r="5" />
        <circle cx="142" cy="196" r="4.5" />
      </g>

      {/* Halo luminoso y Estrella de Belén de 8 puntas en la cima */}
      <circle cx="105" cy="22" r="36" fill="url(#starGlow)" className="animate-twinkle" />
      <polygon
        points="105,-6 111,14 132,14 115,25 121,45 105,33 89,45 95,25 78,14 99,14"
        fill="#fde047"
        stroke="#ffffff"
        strokeWidth="2"
      />
      <polygon points="105,4 109,18 122,22 109,26 105,39 101,26 88,22 101,18" fill="#ffffff" />
    </g>
  );
}

/**
 * Escenografía televisiva completa por motivo (100% SVG vectorial offline de alto contraste).
 * Diseñada en los márgenes laterales/esquinas para enmarcar el anuncio con fuerza visual
 * desde 6+ metros sin obstaculizar jamás el título ni el precio central.
 */
function SeasonalScenography({ tema }) {
  // =========================================================================
  // 1. NAVIDAD & FIESTAS: Guirnalda de pino, bolas 3D colgantes, nieve, pino y regalos
  // =========================================================================
  if (tema === 'navidad') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Marco festivo superior tipo bastón de caramelo */}
        <div className="absolute top-0 left-0 right-0 h-3 candy-stripe-bar shadow-lg" />

        {/* Resplandor cálido dorado central */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vh] h-[95vh] rounded-full opacity-35"
          style={{ background: 'radial-gradient(circle, #fde047 0%, rgba(220,38,38,0.2) 45%, transparent 70%)' }}
        />

        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          {/* Guirnaldas superiores de pino */}
          <path
            d="M -20,10 Q 160,95 340,18 Q 500,85 640,16 Q 780,85 940,18 Q 1120,95 1300,10 L 1300,-10 L -20,-10 Z"
            fill="#065f46"
            stroke="#14532d"
            strokeWidth="4"
          />
          <path
            d="M -20,4 Q 160,76 340,8 Q 500,68 640,6 Q 780,68 940,8 Q 1120,76 1300,4"
            fill="none"
            stroke="#16a34a"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Luces navideñas titilantes en la guirnalda */}
          <g className="animate-twinkle">
            <circle cx="110" cy="48" r="9" fill="#fde047" />
            <circle cx="260" cy="42" r="8" fill="#ef4444" />
            <circle cx="480" cy="46" r="9" fill="#fde047" />
            <circle cx="790" cy="46" r="9" fill="#fde047" />
            <circle cx="1010" cy="42" r="8" fill="#ef4444" />
            <circle cx="1170" cy="48" r="9" fill="#fde047" />
          </g>
          <g className="animate-twinkle-delayed">
            <circle cx="185" cy="54" r="8" fill="#38bdf8" />
            <circle cx="395" cy="36" r="8" fill="#22c55e" />
            <circle cx="640" cy="24" r="10" fill="#fde047" />
            <circle cx="885" cy="36" r="8" fill="#22c55e" />
            <circle cx="1095" cy="54" r="8" fill="#38bdf8" />
          </g>

          {/* Esferas Navideñas Colgantes Izquierda (Con vaivén) */}
          <g className="animate-ornament-sway">
            <line x1="78" y1="12" x2="78" y2="175" stroke="#fde047" strokeWidth="3" />
            <rect x="68" y="170" width="20" height="12" rx="3" fill="#facc15" />
            <circle cx="78" cy="212" r="34" fill="#dc2626" stroke="#fde047" strokeWidth="4" />
            <circle cx="66" cy="198" r="10" fill="#fca5a5" opacity="0.7" />
            <path d="M 45,212 Q 78,228 111,212" fill="none" stroke="#fde047" strokeWidth="4" />
          </g>

          <g className="animate-ornament-sway-alt">
            <line x1="158" y1="22" x2="158" y2="128" stroke="#fde047" strokeWidth="2.5" />
            <rect x="150" y="124" width="16" height="10" rx="2" fill="#fde047" />
            <circle cx="158" cy="156" r="25" fill="#eab308" stroke="#ffffff" strokeWidth="3" />
            <circle cx="149" cy="146" r="7" fill="#fef9c3" opacity="0.85" />
          </g>

          {/* Esferas Navideñas Colgantes Derecha */}
          <g className="animate-ornament-sway-alt">
            <line x1="1202" y1="12" x2="1202" y2="180" stroke="#fde047" strokeWidth="3" />
            <rect x="1192" y="175" width="20" height="12" rx="3" fill="#facc15" />
            <circle cx="1202" cy="217" r="34" fill="#15803d" stroke="#fde047" strokeWidth="4" />
            <circle cx="1190" cy="203" r="10" fill="#86efac" opacity="0.7" />
            <path d="M 1169,217 Q 1202,233 1235,217" fill="none" stroke="#fde047" strokeWidth="4" />
          </g>

          <g className="animate-ornament-sway">
            <line x1="1118" y1="22" x2="1118" y2="132" stroke="#fde047" strokeWidth="2.5" />
            <rect x="1110" y="128" width="16" height="10" rx="2" fill="#fde047" />
            <circle cx="1118" cy="160" r="26" fill="#dc2626" stroke="#ffffff" strokeWidth="3" />
            <circle cx="1109" cy="150" r="7" fill="#fecaca" opacity="0.85" />
          </g>

          {/* Copos de Nieve Grandes Cayendo */}
          <g className="animate-snow-1" fill="#ffffff" opacity="0.9">
            <text x="42" y="90" fontSize="38">❄</text>
            <text x="235" y="180" fontSize="26">❅</text>
            <text x="1040" y="120" fontSize="34">❄</text>
            <text x="1215" y="230" fontSize="28">❅</text>
          </g>
          <g className="animate-snow-2" fill="#fef08a" opacity="0.85">
            <text x="115" y="60" fontSize="30">✦</text>
            <text x="960" y="80" fontSize="28">❄</text>
            <text x="1165" y="140" fontSize="32">✦</text>
          </g>
          <g className="animate-snow-3" fill="#ffffff" opacity="0.85">
            <text x="68" y="150" fontSize="28">❅</text>
            <text x="1225" y="95" fontSize="36">❄</text>
          </g>

          {/* Árbol de Navidad 3D Refinado + Regalo de Pie en Esquina Inferior Izquierda */}
          <FestiveChristmasTree x={10} y={366} scale={1.02} />
          <LuxuryGiftBox
            uid="navLeft"
            x={152}
            y={558}
            scale={0.68}
            rotate={4}
            boxTop="#facc15"
            boxBottom="#b45309"
            ribbonTop="#fca5a5"
            ribbonBottom="#b91c1c"
            bowShadow="#7f1d1d"
          />

          {/* Trío de Cajas de Regalo 3D Escalonadas en Esquina Inferior Derecha */}
          <LuxuryGiftBox
            uid="navRightBack"
            x={1132}
            y={484}
            scale={1.08}
            rotate={2}
            boxTop="#ef4444"
            boxBottom="#991b1b"
            ribbonTop="#fef08a"
            ribbonBottom="#ca8a04"
            bowShadow="#854d0e"
          />
          <LuxuryGiftBox
            uid="navRightMid"
            x={1048}
            y={528}
            scale={0.86}
            rotate={-4}
            boxTop="#22c55e"
            boxBottom="#14532d"
            ribbonTop="#fef08a"
            ribbonBottom="#eab308"
            bowShadow="#a16207"
          />
          <LuxuryGiftBox
            uid="navRightFront"
            x={1126}
            y={566}
            scale={0.64}
            rotate={5}
            boxTop="#fef08a"
            boxBottom="#ca8a04"
            ribbonTop="#f87171"
            ribbonBottom="#b91c1c"
            bowShadow="#7f1d1d"
          />
        </svg>
      </div>
    );
  }

  // =========================================================================
  // 2. HALLOWEEN: Luna llena gigante, murciélagos en vuelo, telarañas y calabazas
  // =========================================================================
  if (tema === 'halloween') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Luna Llena Naranja/Ámbar Gigante arriba a la derecha */}
        <div
          className="absolute top-12 right-20 w-56 h-56 rounded-full opacity-85"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #fb923c 55%, #ea580c 90%, transparent 100%)',
            boxShadow: '0 0 80px rgba(251, 146, 60, 0.85)'
          }}
        />

        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          {/* Telaraña Esquina Superior Izquierda (Bien visible) */}
          <g stroke="#fed7aa" strokeWidth="3" fill="none" opacity="0.75">
            <line x1="0" y1="0" x2="290" y2="15" />
            <line x1="0" y1="0" x2="260" y2="120" />
            <line x1="0" y1="0" x2="195" y2="210" />
            <line x1="0" y1="0" x2="95" y2="265" />
            <line x1="0" y1="0" x2="10" y2="290" />
            <path d="M 90,5 Q 80,45 45,82 Q 20,90 4,95" />
            <path d="M 175,9 Q 150,82 115,125 Q 65,155 6,178" />
            <path d="M 255,13 Q 220,115 168,180 Q 95,225 8,255" />
          </g>

          {/* Araña colgando con vaivén */}
          <g className="animate-ornament-sway">
            <line x1="92" y1="0" x2="92" y2="195" stroke="#fdba74" strokeWidth="2.5" />
            <circle cx="92" cy="208" r="14" fill="#09090b" stroke="#fb923c" strokeWidth="2.5" />
            <circle cx="87" cy="205" r="3" fill="#fde047" />
            <circle cx="97" cy="205" r="3" fill="#fde047" />
            <path d="M 78,202 L 62,192 M 78,208 L 60,208 M 78,214 L 64,224" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" />
            <path d="M 106,202 L 122,192 M 106,208 L 124,208 M 106,214 L 120,224" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Murciélagos Volando frente a la Luna */}
          <g className="animate-bat-float" fill="#09090b" stroke="#fde047" strokeWidth="2">
            {/* Murciélago 1 */}
            <path d="M 1030,155 C 1010,125 975,130 960,158 C 985,152 1005,162 1015,176 C 1025,168 1035,168 1045,176 C 1055,162 1075,152 1100,158 C 1085,130 1050,125 1030,155 Z" />
            {/* Murciélago 2 */}
            <path
              transform="translate(-820, 70) scale(0.85)"
              d="M 1030,155 C 1010,125 975,130 960,158 C 985,152 1005,162 1015,176 C 1025,168 1035,168 1045,176 C 1055,162 1075,152 1100,158 C 1085,130 1050,125 1030,155 Z"
            />
          </g>

          {/* Silueta de colina nocturna en la base */}
          <path d="M 0,655 Q 240,605 520,655 T 1280,645 L 1280,720 L 0,720 Z" fill="#090414" opacity="0.85" />

          {/* Calabaza Iluminada Jack-o'-Lantern Izquierda */}
          <g transform="translate(28, 495)">
            <path d="M 72,18 Q 78,-4 94,4" fill="none" stroke="#15803d" strokeWidth="10" strokeLinecap="round" />
            <ellipse cx="48" cy="82" rx="38" ry="52" fill="#ea580c" stroke="#7c2d12" strokeWidth="4" />
            <ellipse cx="102" cy="82" rx="38" ry="52" fill="#ea580c" stroke="#7c2d12" strokeWidth="4" />
            <ellipse cx="75" cy="84" rx="44" ry="56" fill="#f97316" stroke="#fde047" strokeWidth="3" />
            {/* Ojos y sonrisa encendidos en amarillo brillante */}
            <polygon points="50,68 65,48 72,70" fill="#fef08a" />
            <polygon points="100,68 85,48 78,70" fill="#fef08a" />
            <polygon points="75,74 69,84 81,84" fill="#fef08a" />
            <path
              d="M 44,96 L 56,108 L 66,98 L 75,110 L 84,98 L 94,108 L 106,96 Q 75,128 44,96 Z"
              fill="#fef08a"
            />
          </g>

          {/* Calabaza Iluminada Derecha */}
          <g transform="translate(1105, 505) scale(0.92)">
            <path d="M 72,18 Q 78,-4 94,4" fill="none" stroke="#15803d" strokeWidth="10" strokeLinecap="round" />
            <ellipse cx="48" cy="82" rx="38" ry="52" fill="#ea580c" stroke="#7c2d12" strokeWidth="4" />
            <ellipse cx="102" cy="82" rx="38" ry="52" fill="#ea580c" stroke="#7c2d12" strokeWidth="4" />
            <ellipse cx="75" cy="84" rx="44" ry="56" fill="#f97316" stroke="#fde047" strokeWidth="3" />
            <polygon points="50,68 65,48 72,70" fill="#fef08a" />
            <polygon points="100,68 85,48 78,70" fill="#fef08a" />
            <path
              d="M 44,96 L 58,110 L 75,98 L 92,110 L 106,96 Q 75,126 44,96 Z"
              fill="#fef08a"
            />
          </g>
        </svg>
      </div>
    );
  }

  // =========================================================================
  // 3. LIQUIDACIÓN FIN DE TEMPORADA: Cintas peligro amarillas/negras + sellos % OFF gigantes
  // =========================================================================
  if (tema === 'liquidacion') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Rayos radiales intensos de supermercado */}
        <div className="absolute inset-0 flex items-center justify-center opacity-30">
          <svg viewBox="0 0 200 200" className="w-[180vh] h-[180vh]">
            <g fill="#facc15">
              <polygon points="100,100 82,0 118,0" />
              <polygon points="100,100 165,20 190,50" />
              <polygon points="100,100 200,82 200,118" />
              <polygon points="100,100 190,150 165,180" />
              <polygon points="100,100 118,200 82,200" />
              <polygon points="100,100 35,180 10,150" />
              <polygon points="100,100 0,118 0,82" />
              <polygon points="100,100 10,50 35,20" />
            </g>
          </svg>
        </div>

        {/* Cinta superior amarilla/negra de Liquidación */}
        <div className="absolute top-0 left-0 right-0 h-4 hazard-stripe-bar border-b-2 border-yellow-300 shadow-lg" />

        {/* Cintas diagonales en las esquinas inferiores */}
        <div
          className="absolute bottom-20 -left-24 w-96 py-2 bg-[#ffea00] text-black font-black text-lg tracking-widest text-center uppercase border-y-4 border-black shadow-2xl"
          style={{ transform: 'rotate(28deg)' }}
        >
          ★ LIQUIDACIÓN TOTAL ★
        </div>
        <div
          className="absolute bottom-20 -right-24 w-96 py-2 bg-[#ffea00] text-black font-black text-lg tracking-widest text-center uppercase border-y-4 border-black shadow-2xl"
          style={{ transform: 'rotate(-28deg)' }}
        >
          ★ FIN DE TEMPORADA ★
        </div>

        {/* Medallón Explosivo % OFF Izquierda */}
        <div className="absolute top-36 left-6 animate-ornament-sway">
          <div
            className="w-32 h-32 rounded-full flex flex-col items-center justify-center text-center shadow-2xl"
            style={{
              backgroundColor: '#ffea00',
              color: '#000000',
              border: '5px dashed #b91c1c'
            }}
          >
            <span className="text-xs font-black uppercase tracking-tighter text-red-700">SUPER</span>
            <span className="text-4xl font-black leading-none text-black">% OFF</span>
            <span className="text-[11px] font-black uppercase text-red-700">REBAJAS</span>
          </div>
        </div>

        {/* Etiqueta Colgante de Descuento Derecha */}
        <div className="absolute top-36 right-7 animate-ornament-sway-alt">
          <div
            className="px-5 py-4 rounded-2xl flex flex-col items-center shadow-2xl"
            style={{
              backgroundColor: '#0a0a0a',
              color: '#ffea00',
              border: '4px solid #ffea00'
            }}
          >
            <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-white mb-1" />
            <span className="text-xs font-black uppercase tracking-widest text-white">TODO</span>
            <span className="text-3xl font-black leading-tight text-yellow-300">AL COSTO</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. BLACK PROMO / BLACK FRIDAY: Marco VIP Neón Dorado + Sellos Negros/Oro
  // =========================================================================
  if (tema === 'blackfriday') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Halo dorado dramático */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vh] h-[90vh] rounded-full opacity-35"
          style={{ background: 'radial-gradient(circle, #eab308 0%, transparent 65%)' }}
        />

        {/* Marco perimetral VIP dorado doble */}
        <div
          className="absolute inset-3 rounded-3xl"
          style={{
            border: '3px solid rgba(250, 204, 21, 0.75)',
            boxShadow: 'inset 0 0 35px rgba(250, 204, 21, 0.25)'
          }}
        />

        {/* Marca de agua gigante estilizada */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center opacity-[0.09] select-none">
          <span className="text-[180px] font-black tracking-tighter text-yellow-400 uppercase leading-none">
            BLACK
          </span>
        </div>

        {/* Insignias laterales VIP Oro/Negro */}
        <div className="absolute top-40 left-8 animate-float-price">
          <div
            className="w-28 h-28 rounded-2xl flex flex-col items-center justify-center text-center shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #fde047 0%, #ca8a04 100%)',
              color: '#000000',
              border: '3px solid #ffffff',
              transform: 'rotate(-8deg)'
            }}
          >
            <span className="text-xs font-black uppercase tracking-widest">BLACK</span>
            <span className="text-3xl font-black leading-none">VIP</span>
            <span className="text-[11px] font-black uppercase mt-0.5">PROMO</span>
          </div>
        </div>

        <div className="absolute bottom-24 right-8 animate-float-price">
          <div
            className="px-5 py-3 rounded-2xl flex items-center gap-2 shadow-2xl"
            style={{
              backgroundColor: '#000000',
              color: '#fde047',
              border: '3px solid #fde047',
              transform: 'rotate(6deg)'
            }}
          >
            <span className="text-3xl font-black">⚡ % OFF</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. DÍA ESPECIAL / REGALOS: Lluvia de Confeti, Estrellas y Moños de Regalo
  // =========================================================================
  if (tema === 'especial') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          {/* Serpentinas y Confeti de fiesta bien notorios */}
          <g className="animate-snow-1">
            <rect x="70" y="90" width="18" height="8" rx="3" fill="#fde047" transform="rotate(25 70 90)" />
            <rect x="190" y="160" width="18" height="8" rx="3" fill="#38bdf8" transform="rotate(-35 190 160)" />
            <circle cx="120" cy="240" r="8" fill="#ffffff" />
            <rect x="1110" y="110" width="20" height="8" rx="3" fill="#fde047" transform="rotate(-20 1110 110)" />
            <rect x="1195" y="210" width="18" height="8" rx="3" fill="#4ade80" transform="rotate(40 1195 210)" />
            <circle cx="1060" cy="180" r="7" fill="#fbcfe8" />
          </g>
          <g className="animate-twinkle" fill="#fde047" fontSize="44" fontWeight="900">
            <text x="55" y="190">✦</text>
            <text x="1185" y="175">✦</text>
            <text x="95" y="450">★</text>
            <text x="1155" y="430">★</text>
          </g>

          {/* Cajas de Regalo 3D de Lujo en Ambas Esquinas Inferiores */}
          <LuxuryGiftBox
            uid="espLeftBig"
            x={24}
            y={494}
            scale={1.05}
            rotate={-3}
            boxTop="#fde047"
            boxBottom="#ca8a04"
            ribbonTop="#fbcfe8"
            ribbonBottom="#be185d"
            bowShadow="#831843"
          />
          <LuxuryGiftBox
            uid="espLeftSmall"
            x={116}
            y={548}
            scale={0.72}
            rotate={5}
            boxTop="#f472b6"
            boxBottom="#9d174d"
            ribbonTop="#fef9c3"
            ribbonBottom="#eab308"
            bowShadow="#854d0e"
          />

          <LuxuryGiftBox
            uid="espRightBig"
            x={1126}
            y={492}
            scale={1.05}
            rotate={3}
            boxTop="#ec4899"
            boxBottom="#831843"
            ribbonTop="#fef08a"
            ribbonBottom="#ca8a04"
            bowShadow="#854d0e"
          />
          <LuxuryGiftBox
            uid="espRightSmall"
            x={1056}
            y={550}
            scale={0.7}
            rotate={-5}
            boxTop="#fef08a"
            boxBottom="#ca8a04"
            ribbonTop="#f472b6"
            ribbonBottom="#be185d"
            bowShadow="#831843"
          />
        </svg>
      </div>
    );
  }

  // =========================================================================
  // 6. CLÁSICOS: Sunburst radial animado de alto impacto
  // =========================================================================
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 z-[1]">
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
      <SeasonalScenography tema={tema} />

      {/* CABECERA SUPERIOR: Marca del Comercio & Etiqueta */}
      <div className="w-full flex items-center justify-between z-10 gap-4 pt-1">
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
        <div className="w-full max-w-5xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-5 sm:gap-6 py-2 px-12">
          <div style={{ transform: 'rotate(-2.5deg)' }}>
            <h1
              className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[1.05] max-w-4xl"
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
                boxShadow: '0 8px 24px rgba(0,0,0,0.85)'
              }}
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide">{subtitulo}</p>
            </div>
          )}

          {precio && (
            <div className="relative mt-2 animate-float-price" style={{ transform: 'rotate(4deg)' }}>
              {precioAnterior && (
                <div className="mb-1 text-center">
                  <span className="inline-block bg-black/90 text-gray-300 line-through font-black text-xl sm:text-2xl px-5 py-0.5 rounded-full border-2 border-red-500">
                    ANTES: {precioAnterior}
                  </span>
                </div>
              )}
              <div
                className="px-14 sm:px-20 py-3.5 sm:py-5 rounded-3xl shadow-2xl flex items-center justify-center"
                style={{
                  backgroundColor: '#ffffff',
                  border: `6px solid ${themeMeta.accentBorder || '#ffea00'}`,
                  boxShadow: '0 16px 40px rgba(0,0,0,0.8)'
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
        <div className="w-full max-w-5xl mx-auto my-auto z-10 flex flex-row items-center justify-between gap-6 py-2 px-10">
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
                  boxShadow: '0 16px 40px rgba(0,0,0,0.8)'
                }}
              >
                {precioAnterior ? (
                  <span className="text-lg sm:text-2xl font-black line-through text-red-600 mb-1">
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
        <div className="w-full max-w-5xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-4 py-2 px-12">
          <div
            className="px-8 py-2 rounded-xl font-black text-xl sm:text-2xl tracking-[0.18em] uppercase shadow-xl"
            style={{ backgroundColor: '#ffea00', color: '#000000', border: '4px solid #000000' }}
          >
            🚨 ¡OPORTUNIDAD POR TIEMPO LIMITADO! 🚨
          </div>

          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-black uppercase leading-[1.03] max-w-4xl"
            style={{
              color: '#ffffff',
              textShadow: '0 6px 18px rgba(0,0,0,0.95)'
            }}
          >
            {titulo}
          </h1>

          {subtitulo && (
            <p className="text-2xl sm:text-3xl font-extrabold text-yellow-200 max-w-3xl bg-black/80 px-6 py-2 rounded-xl border-2 border-yellow-400">
              {subtitulo}
            </p>
          )}

          {precio && (
            <div className="flex items-center justify-center gap-6 mt-2">
              {precioAnterior && (
                <div className="bg-black/90 border-2 border-red-400 px-6 py-4 rounded-2xl flex flex-col items-center shadow-xl">
                  <span className="text-xs font-black uppercase text-red-300 tracking-widest">PRECIO ANTES</span>
                  <span className="text-3xl sm:text-5xl font-black text-gray-300 line-through">{precioAnterior}</span>
                </div>
              )}
              <div
                className="px-14 py-4 rounded-3xl shadow-2xl flex flex-col items-center animate-float-price"
                style={{
                  backgroundColor: '#ffea00',
                  color: '#000000',
                  border: '6px solid #ffffff',
                  boxShadow: '0 16px 40px rgba(0,0,0,0.85)'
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
        <div className="w-full max-w-4xl mx-auto my-auto z-10 px-8">
          <div
            className="w-full rounded-[2rem] p-8 sm:p-10 flex flex-col items-center text-center gap-5 shadow-2xl"
            style={{
              backgroundColor: 'rgba(10, 10, 16, 0.84)',
              border: `4px solid ${themeMeta.accentBorder || '#facc15'}`,
              boxShadow: '0 20px 50px rgba(0,0,0,0.85)'
            }}
          >
            <div className="flex items-center gap-2 text-yellow-300 text-sm font-black uppercase tracking-[0.25em]">
              <Star className="w-4 h-4 fill-yellow-300" />
              <span>{themeMeta.defaultBanner || 'SELECCIÓN DESTACADA'}</span>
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
                  <span className="text-2xl sm:text-3xl font-bold text-red-400 line-through">{precioAnterior}</span>
                )}
                <div
                  className="px-12 py-3 rounded-2xl font-black text-5xl sm:text-7xl tracking-tight shadow-xl animate-float-price"
                  style={{ backgroundColor: '#ffea00', color: '#000000', border: '4px solid #ffffff' }}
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
        <div className="w-full max-w-4xl mx-auto my-auto z-10 px-10 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b-4 border-yellow-400 pb-2 bg-black/55 px-5 py-2.5 rounded-2xl">
            <h1
              className="text-4xl sm:text-5xl font-black uppercase text-white"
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
                  backgroundColor: 'rgba(10, 10, 14, 0.88)',
                  border: '2px solid rgba(250, 204, 21, 0.8)'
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
        <div className="w-full max-w-5xl mx-auto my-auto z-10 flex flex-col items-center text-center gap-4 sm:gap-6 py-2 px-12">
          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[1.05] max-w-4xl"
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
                boxShadow: '0 8px 24px rgba(0,0,0,0.85)'
              }}
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide">{subtitulo}</p>
            </div>
          )}

          {precio && (
            <div className="relative mt-2 animate-float-price">
              {precioAnterior && (
                <div className="mb-1 text-center">
                  <span className="inline-block bg-black/90 text-gray-300 line-through font-black text-xl sm:text-2xl px-5 py-0.5 rounded-full border-2 border-red-500">
                    ANTES: {precioAnterior}
                  </span>
                </div>
              )}
              <div
                className="px-14 sm:px-20 py-3 sm:py-5 rounded-3xl shadow-2xl flex items-center justify-center"
                style={{
                  backgroundColor: '#ffffff',
                  border: `5px solid ${themeMeta.accentBorder || '#ffea00'}`,
                  boxShadow: '0 12px 35px rgba(0,0,0,0.75)'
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
            boxShadow: '0 -4px 15px rgba(0,0,0,0.6)'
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
