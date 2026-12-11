import React from 'react';
import { ShoppingBag, Flame, Zap, Sparkles, Gift, Percent, Star, Award } from 'lucide-react';
import { normalizeLanguage, getLocalizedThemeText } from '../../utils/i18n';

/**
 * Catálogo exportado de temas/motivos (con escenografía de TV de alto impacto 100% offline)
 * y variantes de layout para reutilizar en AdminPanel y en la vista previa.
 */
export const PROMO_THEMES = [
  // Temáticas Chinas (visibles en modo idioma Chino 'zh')
  {
    id: 'cny',
    category: 'chinese',
    langOnly: 'zh',
    label: '🏮 2027 羊年春节',
    fullName: '2027 丁未羊年 • 新春大吉',
    previewBg: 'bg-gradient-to-br from-[#991b1b] via-[#dc2626] to-[#b45309]',
    gradient: 'from-[#7f1d1d] via-[#dc2626] to-[#92400e]',
    badgeBg: '#facc15',
    badgeTextColor: '#7f1d1d',
    badgeBorder: '#fef08a',
    priceColor: '#b91c1c',
    accentBorder: '#facc15',
    defaultBanner: '🏮 2027 丁未羊年 • 新春大吉 • 喜迎春节特惠 🧧'
  },
  {
    id: 'double11',
    category: 'chinese',
    langOnly: 'zh',
    label: '🛍️ 双11狂欢',
    fullName: '双11购物狂欢节',
    previewBg: 'bg-gradient-to-br from-[#881337] via-[#e11d48] to-[#ea580c]',
    gradient: 'from-[#4c0519] via-[#be123c] to-[#c2410c]',
    badgeBg: '#ffea00',
    badgeTextColor: '#4c0519',
    badgeBorder: '#ffffff',
    priceColor: '#be123c',
    accentBorder: '#fde047',
    defaultBanner: '🔥 双11购物狂欢节 • 全场抄底直降 ⚡'
  },
  {
    id: 'midautumn',
    category: 'chinese',
    langOnly: 'zh',
    label: '🥮 中秋佳节',
    fullName: '中秋佳节 • 团圆礼盒',
    previewBg: 'bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#b45309]',
    gradient: 'from-[#0b132b] via-[#1e3a8a] to-[#78350f]',
    badgeBg: '#facc15',
    badgeTextColor: '#0f172a',
    badgeBorder: '#fef08a',
    priceColor: '#92400e',
    accentBorder: '#facc15',
    defaultBanner: '🌕 花好月圆 • 中秋礼盒特惠 🥮'
  },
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
    id: 'cyberweek',
    category: 'seasonal',
    label: '💻 Cyber Week',
    fullName: 'Cyber Week / Cyber Lunes UY',
    previewBg: 'bg-gradient-to-br from-[#020617] via-[#0284c7] to-[#7e22ce]',
    gradient: 'from-[#030712] via-[#0c4a6e] to-[#4c1d95]',
    badgeBg: '#06b6d4',
    badgeTextColor: '#000000',
    badgeBorder: '#fde047',
    priceColor: '#0284c7',
    accentBorder: '#22d3ee',
    defaultBanner: '💻 CYBER WEEK URUGUAY • DESCUENTOS WEB & LOCAL ⚡'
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
    id: 'tpl-cyberweek',
    label: '💻 Cyber Week UY',
    tag: '⚡ CYBER WEEK',
    titulo: '¡Semana Cyber en Nuestro Local!',
    subtitulo: 'Precios de web directo en mostrador • Hasta agotar stock',
    precio: '$ 890',
    precioAnterior: '$ 1.390',
    tema: 'cyberweek',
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
 * Calabaza 3D esculpida para Halloween: gajos sombreados con volumen real,
 * tallo leñoso con zarcillo en espiral y fuego interior radiante en ojos y sonrisa.
 */
function SculptedHalloweenPumpkin({ x = 24, y = 485, scale = 1, flip = false, uid = 'pk1' }) {
  const outerG = `pkOuter_${uid}`;
  const midG = `pkMid_${uid}`;
  const centerG = `pkCenter_${uid}`;
  const fireG = `pkFire_${uid}`;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}>
      <defs>
        <radialGradient id={outerG} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="60%" stopColor="#c2410c" />
          <stop offset="100%" stopColor="#431407" />
        </radialGradient>
        <radialGradient id={midG} cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="45%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#7c2d12" />
        </radialGradient>
        <radialGradient id={centerG} cx="45%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#fed7aa" />
          <stop offset="35%" stopColor="#f97316" />
          <stop offset="85%" stopColor="#9a3412" />
          <stop offset="100%" stopColor="#431407" />
        </radialGradient>
        <linearGradient id={fireG} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fef08a" />
          <stop offset="85%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>

      {/* Sombra proyectada en la colina */}
      <ellipse cx="90" cy="148" rx="78" ry="14" fill="rgba(0,0,0,0.65)" />

      {/* Tallo leñoso curvado + zarcillo verde */}
      <path
        d="M 82,34 C 80,10 95,-4 112,2 L 106,14 C 96,12 94,22 97,34 Z"
        fill="#3f6212"
        stroke="#1a2e05"
        strokeWidth="2.5"
      />
      <path
        d="M 98,22 C 118,12 132,26 122,36 C 114,42 108,32 116,28"
        fill="none"
        stroke="#4ade80"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Gajos traseros exteriores */}
      <ellipse cx="38" cy="90" rx="34" ry="54" fill={`url(#${outerG})`} stroke="#431407" strokeWidth="2.5" />
      <ellipse cx="142" cy="90" rx="34" ry="54" fill={`url(#${outerG})`} stroke="#431407" strokeWidth="2.5" />

      {/* Gajos intermedios 3D */}
      <ellipse cx="60" cy="92" rx="38" ry="58" fill={`url(#${midG})`} stroke="#431407" strokeWidth="2.5" />
      <ellipse cx="120" cy="92" rx="38" ry="58" fill={`url(#${midG})`} stroke="#431407" strokeWidth="2.5" />

      {/* Gajo frontal principal con brillo especular */}
      <ellipse cx="90" cy="94" rx="42" ry="60" fill={`url(#${centerG})`} stroke="#7c2d12" strokeWidth="2.5" />
      <ellipse cx="76" cy="58" rx="12" ry="20" fill="rgba(255,255,255,0.22)" transform="rotate(-12 76 58)" />

      {/* Ojos tallados con bisel oscuro + fuego interior */}
      <polygon points="52,78 70,50 82,80" fill="#431407" />
      <polygon points="56,76 70,55 79,78" fill={`url(#${fireG})`} />

      <polygon points="128,78 110,50 98,80" fill="#431407" />
      <polygon points="124,76 110,55 101,78" fill={`url(#${fireG})`} />

      {/* Nariz tallada */}
      <polygon points="90,74 81,90 99,90" fill={`url(#${fireG})`} stroke="#431407" strokeWidth="1.5" />

      {/* Sonrisa dentada iluminada con profundidad */}
      <path
        d="M 44,102 L 60,112 L 68,100 L 82,114 L 90,102 L 98,114 L 112,100 L 120,112 L 136,102 C 126,136 108,144 90,144 C 72,144 54,136 44,102 Z"
        fill="#431407"
      />
      <path
        d="M 49,105 L 61,114 L 69,103 L 82,116 L 90,105 L 98,116 L 111,103 L 119,114 L 131,105 C 122,131 106,138 90,138 C 74,138 58,131 49,105 Z"
        fill={`url(#${fireG})`}
      />
    </g>
  );
}

/**
 * Ramillete de Globos de Fiesta 3D con brillo de helio e hilos dorados para Día Especial.
 */
function FestiveBalloonCluster({ x = 25, y = 120, scale = 1, uid = 'bl1' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className="animate-bat-float">
      <defs>
        <radialGradient id={`balGold_${uid}`} cx="32%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#fef08a" />
          <stop offset="70%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#854d0e" />
        </radialGradient>
        <radialGradient id={`balRose_${uid}`} cx="32%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#fce7f3" />
          <stop offset="30%" stopColor="#f472b6" />
          <stop offset="75%" stopColor="#db2777" />
          <stop offset="100%" stopColor="#831843" />
        </radialGradient>
        <radialGradient id={`balPearl_${uid}`} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#be185d" />
        </radialGradient>
      </defs>

      {/* Hilos dorados ondulados */}
      <path d="M 42,102 Q 55,148 46,195" fill="none" stroke="#fde047" strokeWidth="2.5" />
      <path d="M 96,86 Q 82,140 62,195" fill="none" stroke="#fde047" strokeWidth="2.5" />
      <path d="M 68,122 Q 66,162 54,195" fill="none" stroke="#ffffff" strokeWidth="2" />

      {/* Globo trasero dorado */}
      <ellipse cx="96" cy="42" rx="34" ry="42" fill={`url(#${`balGold_${uid}`})`} />
      <polygon points="96,83 90,91 102,91" fill="#ca8a04" />

      {/* Globo izquierdo fucsia/rosa */}
      <ellipse cx="42" cy="58" rx="35" ry="43" fill={`url(#${`balRose_${uid}`})`} />
      <polygon points="42,100 36,108 48,108" fill="#be185d" />

      {/* Globo frontal perlado */}
      <ellipse cx="70" cy="80" rx="32" ry="40" fill={`url(#${`balPearl_${uid}`})`} />
      <ellipse cx="59" cy="64" rx="7" ry="13" fill="rgba(255,255,255,0.65)" transform="rotate(-18 59 64)" />
      <polygon points="70,119 64,127 76,127" fill="#fbcfe8" />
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
  // 2. HALLOWEEN REFINADO: Luna 3D con cráteres, reja gótica, murciélagos detallados y calabazas 3D
  // =========================================================================
  if (tema === 'halloween') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Resplandor atmosférico violeta y naranja */}
        <div
          className="absolute top-6 right-12 w-72 h-72 rounded-full opacity-55"
          style={{ background: 'radial-gradient(circle, #fde047 0%, #ea580c 48%, transparent 72%)' }}
        />

        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <radialGradient id="harvestMoon" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="85%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#9a3412" />
            </radialGradient>
          </defs>

          {/* Luna Llena 3D con cráteres sutiles */}
          <circle cx="1135" cy="128" r="78" fill="url(#harvestMoon)" stroke="#fef08a" strokeWidth="3" />
          <circle cx="1110" cy="102" r="14" fill="rgba(154, 52, 18, 0.22)" />
          <circle cx="1162" cy="142" r="19" fill="rgba(154, 52, 18, 0.2)" />
          <circle cx="1122" cy="162" r="9" fill="rgba(154, 52, 18, 0.18)" />

          {/* Telaraña Radial Esquina Superior Izquierda */}
          <g stroke="#fed7aa" strokeWidth="2.8" fill="none" opacity="0.82">
            <line x1="0" y1="0" x2="310" y2="12" />
            <line x1="0" y1="0" x2="275" y2="115" />
            <line x1="0" y1="0" x2="205" y2="205" />
            <line x1="0" y1="0" x2="105" y2="265" />
            <line x1="0" y1="0" x2="12" y2="295" />
            <path d="M 85,4 Q 72,42 48,68 Q 22,82 3,90" />
            <path d="M 165,7 Q 142,74 112,115 Q 64,148 6,168" />
            <path d="M 248,10 Q 214,104 168,168 Q 92,216 9,246" />
          </g>

          {/* Araña 3D colgando con brillo y patas articuladas */}
          <g className="animate-ornament-sway">
            <line x1="96" y1="0" x2="96" y2="196" stroke="#fde047" strokeWidth="2.5" />
            <ellipse cx="96" cy="206" rx="13" ry="10" fill="#18181b" stroke="#fb923c" strokeWidth="2" />
            <circle cx="96" cy="222" r="16" fill="#09090b" stroke="#fb923c" strokeWidth="2.5" />
            <circle cx="90" cy="220" r="3.5" fill="#fde047" />
            <circle cx="102" cy="220" r="3.5" fill="#fde047" />
            {/* Patas articuladas */}
            <path d="M 82,212 L 62,198 L 52,212" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 80,220 L 58,216 L 48,232" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 82,228 L 64,236 L 56,252" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 110,212 L 130,198 L 140,212" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 112,220 L 134,216 L 144,232" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 110,228 L 128,236 L 136,252" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Bandada de Murciélagos con orejas y alas festoneadas */}
          <g className="animate-bat-float">
            <g transform="translate(1015, 95) scale(1.05)">
              <path
                d="M 60,26 L 54,14 L 49,24 C 32,8 8,14 0,36 C 18,30 30,36 38,48 C 46,40 54,40 60,46 C 66,40 74,40 82,48 C 90,36 102,30 120,36 C 112,14 88,8 71,24 L 66,14 Z"
                fill="#09090b"
                stroke="#fde047"
                strokeWidth="2"
              />
              <circle cx="56" cy="28" r="2.2" fill="#fde047" />
              <circle cx="64" cy="28" r="2.2" fill="#fde047" />
            </g>
            <g transform="translate(1095, 165) scale(0.72) rotate(12)">
              <path
                d="M 60,26 L 54,14 L 49,24 C 32,8 8,14 0,36 C 18,30 30,36 38,48 C 46,40 54,40 60,46 C 66,40 74,40 82,48 C 90,36 102,30 120,36 C 112,14 88,8 71,24 L 66,14 Z"
                fill="#18181b"
                stroke="#fb923c"
                strokeWidth="2"
              />
            </g>
            <g transform="translate(185, 118) scale(0.78) rotate(-10)">
              <path
                d="M 60,26 L 54,14 L 49,24 C 32,8 8,14 0,36 C 18,30 30,36 38,48 C 46,40 54,40 60,46 C 66,40 74,40 82,48 C 90,36 102,30 120,36 C 112,14 88,8 71,24 L 66,14 Z"
                fill="#09090b"
                stroke="#fb923c"
                strokeWidth="2"
              />
            </g>
          </g>

          {/* Colina nocturna y reja gótica en las esquinas inferiores */}
          <path d="M 0,648 Q 240,602 520,652 T 1280,642 L 1280,720 L 0,720 Z" fill="#090312" opacity="0.92" />
          <g stroke="#2e1065" strokeWidth="4" fill="#090312">
            <line x1="215" y1="590" x2="215" y2="655" />
            <line x1="238" y1="582" x2="238" y2="655" />
            <line x1="261" y1="590" x2="261" y2="655" />
            <line x1="205" y1="608" x2="270" y2="608" />
          </g>

          {/* Dúo de Calabazas 3D Esculpidas Izquierda y Derecha */}
          <SculptedHalloweenPumpkin uid="hwLeftBig" x={12} y={482} scale={1.04} />
          <SculptedHalloweenPumpkin uid="hwLeftMini" x={152} y={548} scale={0.62} flip={true} />
          <SculptedHalloweenPumpkin uid="hwRightBig" x={1268} y={486} scale={1.0} flip={true} />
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
  // 4B. CYBER WEEK URUGUAY: Grilla láser 3D en perspectiva, circuitos neón e insignias Cyber
  // =========================================================================
  if (tema === 'cyberweek') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        {/* Halos neón cian y magenta */}
        <div
          className="absolute -top-16 left-1/4 w-[65vh] h-[65vh] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 68%)' }}
        />
        <div
          className="absolute -bottom-20 right-1/4 w-[65vh] h-[65vh] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, #d946ef 0%, transparent 68%)' }}
        />

        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          {/* Piso de grilla Cyber en perspectiva 3D */}
          <g stroke="#22d3ee" strokeWidth="1.8" opacity="0.42">
            <line x1="0" y1="535" x2="1280" y2="535" />
            <line x1="0" y1="565" x2="1280" y2="565" />
            <line x1="0" y1="602" x2="1280" y2="602" />
            <line x1="0" y1="648" x2="1280" y2="648" />
            <line x1="640" y1="490" x2="-120" y2="720" />
            <line x1="640" y1="490" x2="180" y2="720" />
            <line x1="640" y1="490" x2="430" y2="720" />
            <line x1="640" y1="490" x2="640" y2="720" />
            <line x1="640" y1="490" x2="850" y2="720" />
            <line x1="640" y1="490" x2="1100" y2="720" />
            <line x1="640" y1="490" x2="1400" y2="720" />
          </g>

          {/* Trazas de circuito tecnológico en los márgenes */}
          <g stroke="#38bdf8" strokeWidth="3" fill="none" opacity="0.75">
            <polyline points="0,120 75,120 110,155 180,155" />
            <circle cx="184" cy="155" r="6" fill="#fde047" />
            <polyline points="0,245 55,245 85,215 135,215" />
            <circle cx="139" cy="215" r="5" fill="#22d3ee" />

            <polyline points="1280,135 1195,135 1160,170 1095,170" />
            <circle cx="1091" cy="170" r="6" fill="#fde047" />
            <polyline points="1280,260 1215,260 1185,230 1135,230" />
            <circle cx="1131" cy="230" r="5" fill="#f472b6" />
          </g>

          {/* Escuadras HUD Neón */}
          <path d="M 18,48 L 18,16 L 58,16" fill="none" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" />
          <path d="M 1262,48 L 1262,16 L 1222,16" fill="none" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />

          {/* Insignia 3D Cyber Week Izquierda */}
          <g transform="translate(26, 330) rotate(-6)" className="animate-float-price">
            <rect x="0" y="0" width="154" height="106" rx="20" fill="#020617" stroke="#22d3ee" strokeWidth="4" />
            <rect x="8" y="8" width="138" height="90" rx="14" fill="none" stroke="#d946ef" strokeWidth="2" />
            <text x="77" y="42" textAnchor="middle" fill="#22d3ee" fontSize="22" fontWeight="900">CYBER</text>
            <text x="77" y="74" textAnchor="middle" fill="#fde047" fontSize="30" fontWeight="900">WEEK</text>
            <text x="77" y="92" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" letterSpacing="2">URUGUAY</text>
          </g>

          {/* Rayo / Badge Descuento Online & Local Derecha */}
          <g transform="translate(1095, 340) rotate(6)" className="animate-float-price">
            <rect x="0" y="0" width="156" height="98" rx="20" fill="#fde047" stroke="#ffffff" strokeWidth="4" />
            <text x="78" y="42" textAnchor="middle" fill="#020617" fontSize="20" fontWeight="900">⚡ OFERTA</text>
            <text x="78" y="74" textAnchor="middle" fill="#be185d" fontSize="28" fontWeight="900">CYBER</text>
          </g>
        </svg>
      </div>
    );
  }

  // =========================================================================
  // 5. DÍA ESPECIAL / REGALOS REFINADO: Banderines de gala, Globos 3D de helio y Cajas de Lujo
  // =========================================================================
  if (tema === 'especial') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vh] h-[90vh] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #fbcfe8 0%, transparent 68%)' }}
        />

        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          {/* Banderines festivos dorados y rosas en las esquinas superiores */}
          <g>
            <path d="M -10,8 Q 150,75 330,6" fill="none" stroke="#fde047" strokeWidth="3.5" />
            <polygon points="35,24 68,34 46,66" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="95,38 130,43 108,76" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="158,44 192,42 174,76" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="222,38 255,28 242,64" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />

            <path d="M 950,6 Q 1130,75 1290,8" fill="none" stroke="#fde047" strokeWidth="3.5" />
            <polygon points="1025,28 1058,38 1038,64" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="1088,42 1122,44 1106,76" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="1150,43 1185,38 1172,76" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="1212,34 1245,24 1234,66" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
          </g>

          {/* Ramilletes de Globos 3D con brillo especular */}
          <FestiveBalloonCluster uid="espBalL" x={18} y={145} scale={1.02} />
          <FestiveBalloonCluster uid="espBalR" x={1125} y={145} scale={1.02} />

          {/* Lluvia de Confeti y Estrellas Destellantes */}
          <g className="animate-snow-1">
            <rect x="165" y="95" width="18" height="8" rx="3" fill="#fde047" transform="rotate(25 165 95)" />
            <rect x="230" y="180" width="18" height="8" rx="3" fill="#38bdf8" transform="rotate(-35 230 180)" />
            <circle cx="195" cy="260" r="7" fill="#ffffff" />
            <rect x="1065" y="105" width="20" height="8" rx="3" fill="#fde047" transform="rotate(-20 1065 105)" />
            <rect x="1030" y="215" width="18" height="8" rx="3" fill="#4ade80" transform="rotate(40 1030 215)" />
            <circle cx="1090" cy="270" r="7" fill="#fbcfe8" />
          </g>
          <g className="animate-twinkle" fill="#fde047" fontSize="38" fontWeight="900">
            <text x="175" y="385">✦</text>
            <text x="1075" y="385">✦</text>
            <text x="55" y="455">★</text>
            <text x="1195" y="455">★</text>
          </g>

          {/* Cajas de Regalo 3D de Lujo en Ambas Esquinas Inferiores */}
          <LuxuryGiftBox
            uid="espLeftBig"
            x={20}
            y={492}
            scale={1.06}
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
            x={1128}
            y={492}
            scale={1.06}
            rotate={3}
            boxTop="#ec4899"
            boxBottom="#831843"
            ribbonTop="#fef08a"
            ribbonBottom="#ca8a04"
            bowShadow="#854d0e"
          />
          <LuxuryGiftBox
            uid="espRightSmall"
            x={1054}
            y={550}
            scale={0.72}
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
  // 0. AÑO NUEVO CHINO 2027 (2027 丁未羊年春节): Linternas rojas 3D, nubes doradas,
  //    sobres rojos y emblema festivo 2027
  // =========================================================================
  if (tema === 'cny') {
    return (
      <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden">
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <radialGradient id="cnyLanternGrad" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="28%" stopColor="#ef4444" />
              <stop offset="78%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
            <linearGradient id="cnyGoldBar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ca8a04" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <radialGradient id="cnyGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="110" cy="210" r="190" fill="url(#cnyGlow)" />
          <circle cx="1170" cy="210" r="190" fill="url(#cnyGlow)" />

          {/* Linterna Roja 3D Izquierda (福) */}
          <g className="animate-sway-1" style={{ transformOrigin: '96px 0px' }}>
            <line x1="96" y1="0" x2="96" y2="112" stroke="#facc15" strokeWidth="4" />
            <rect x="68" y="108" width="56" height="14" rx="5" fill="url(#cnyGoldBar)" stroke="#7f1d1d" strokeWidth="1.5" />
            <ellipse cx="96" cy="186" rx="64" ry="70" fill="url(#cnyLanternGrad)" stroke="#facc15" strokeWidth="3" />
            <ellipse cx="96" cy="186" rx="34" ry="69" fill="none" stroke="#facc15" strokeWidth="1.8" opacity="0.65" />
            <rect x="66" y="156" width="60" height="60" rx="8" fill="#7f1d1d" stroke="#facc15" strokeWidth="2" transform="rotate(45 96 186)" />
            <text x="96" y="200" textAnchor="middle" fill="#fef08a" fontSize="42" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, serif">福</text>
            <rect x="68" y="250" width="56" height="14" rx="5" fill="url(#cnyGoldBar)" stroke="#7f1d1d" strokeWidth="1.5" />
            <line x1="82" y1="264" x2="80" y2="338" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="96" y1="264" x2="96" y2="352" stroke="#ef4444" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="110" y1="264" x2="112" y2="338" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Linterna Roja 3D Derecha (春) */}
          <g className="animate-sway-2" style={{ transformOrigin: '1184px 0px' }}>
            <line x1="1184" y1="0" x2="1184" y2="112" stroke="#facc15" strokeWidth="4" />
            <rect x="1156" y="108" width="56" height="14" rx="5" fill="url(#cnyGoldBar)" stroke="#7f1d1d" strokeWidth="1.5" />
            <ellipse cx="1184" cy="186" rx="64" ry="70" fill="url(#cnyLanternGrad)" stroke="#facc15" strokeWidth="3" />
            <ellipse cx="1184" cy="186" rx="34" ry="69" fill="none" stroke="#facc15" strokeWidth="1.8" opacity="0.65" />
            <rect x="1154" y="156" width="60" height="60" rx="8" fill="#7f1d1d" stroke="#facc15" strokeWidth="2" transform="rotate(45 1184 186)" />
            <text x="1184" y="200" textAnchor="middle" fill="#fef08a" fontSize="42" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, serif">春</text>
            <rect x="1156" y="250" width="56" height="14" rx="5" fill="url(#cnyGoldBar)" stroke="#7f1d1d" strokeWidth="1.5" />
            <line x1="1170" y1="264" x2="1168" y2="338" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="1184" y1="264" x2="1184" y2="352" stroke="#ef4444" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="1198" y1="264" x2="1200" y2="338" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Emblema Dorado 2027 Año de la Cabra (丁未羊年) */}
          <g transform="translate(26, 488)">
            <rect x="0" y="0" width="166" height="118" rx="18" fill="#7f1d1d" stroke="#facc15" strokeWidth="3.5" opacity="0.92" />
            <rect x="7" y="7" width="152" height="104" rx="12" fill="none" stroke="#fde047" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x="83" y="45" textAnchor="middle" fill="#fef08a" fontSize="34" fontWeight="900" fontFamily="Montserrat, sans-serif">2027</text>
            <text x="83" y="76" textAnchor="middle" fill="#ffffff" fontSize="21" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, serif">丁未羊年</text>
            <text x="83" y="100" textAnchor="middle" fill="#facc15" fontSize="14" fontWeight="800" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">新春大吉 • 吉祥如意</text>
          </g>

          {/* Sobre Rojo (红包) */}
          <g transform="translate(1108, 494)">
            <rect x="14" y="12" width="110" height="106" rx="14" fill="#b91c1c" stroke="#facc15" strokeWidth="3" transform="rotate(8 69 65)" />
            <path d="M18,22 Q70,62 122,22" fill="none" stroke="#fde047" strokeWidth="3" transform="rotate(8 69 65)" />
            <circle cx="70" cy="52" r="18" fill="#facc15" stroke="#7f1d1d" strokeWidth="2" transform="rotate(8 69 65)" />
            <text x="70" y="60" textAnchor="middle" fill="#7f1d1d" fontSize="22" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, serif" transform="rotate(8 69 65)">吉</text>
          </g>

          <g className="animate-twinkle" fill="#fef08a" fontSize="30" fontWeight="900">
            <text x="195" y="110">✦</text>
            <text x="1055" y="110">✦</text>
            <text x="170" y="425">✨</text>
            <text x="1068" y="425">✨</text>
          </g>
        </svg>
      </div>
    );
  }

  if (tema === 'double11') {
    return (
      <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden">
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <g transform="translate(24, 150) rotate(-8)">
            <rect x="0" y="0" width="150" height="72" rx="16" fill="#facc15" stroke="#ffffff" strokeWidth="3" />
            <text x="75" y="47" textAnchor="middle" fill="#7f1d1d" fontSize="34" fontWeight="900" fontFamily="Montserrat, sans-serif">11.11</text>
          </g>
          <g transform="translate(1106, 155) rotate(8)">
            <rect x="0" y="0" width="150" height="72" rx="16" fill="#be123c" stroke="#fde047" strokeWidth="3" />
            <text x="75" y="46" textAnchor="middle" fill="#fef08a" fontSize="26" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">狂欢直降</text>
          </g>
          <g className="animate-twinkle" fill="#fde047" fontSize="34" fontWeight="900">
            <text x="90" y="520">⚡</text>
            <text x="1160" y="520">⚡</text>
          </g>
        </svg>
      </div>
    );
  }

  if (tema === 'midautumn') {
    return (
      <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden">
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <radialGradient id="midMoon" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
          </defs>
          <circle cx="1150" cy="175" r="78" fill="url(#midMoon)" opacity="0.92" />
          <circle cx="1150" cy="175" r="105" fill="#fde047" opacity="0.18" />
          <g transform="translate(26, 498)">
            <rect x="0" y="0" width="156" height="86" rx="16" fill="#0f172a" stroke="#facc15" strokeWidth="3" opacity="0.88" />
            <text x="78" y="40" textAnchor="middle" fill="#fef08a" fontSize="24" fontWeight="900" fontFamily="PingFang SC, Microsoft YaHei, serif">花好月圆</text>
            <text x="78" y="68" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">中秋佳节 • 团圆礼盒</text>
          </g>
        </svg>
      </div>
    );
  }

  // =========================================================================
  // 6. CLÁSICOS: Sunburst radial animado de alto impacto
  // =========================================================================
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 z-[1] overflow-hidden">
      <svg viewBox="0 0 200 200" className="w-[120vh] h-[120vh] animate-spin-slow will-change-transform">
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

export function PromoSlide({ promo = {}, storeName = 'Kiosko Belvedere', storeType = 'kiosko', language = 'es' }) {
  const lang = normalizeLanguage(language);
  const brandUpper = (storeName || 'Kiosko Belvedere').toUpperCase();
  const isComercio = storeType === 'comercio';

  const defaultTag = lang === 'zh' ? '精选特惠' : lang === 'en' ? 'HOT DEAL' : 'SUPER OFERTA';
  const defaultTitle = lang === 'zh' ? '门店超值优惠活动！' : lang === 'en' ? 'Check Out Our Deals!' : '¡Aprovechá Nuestras Promos!';
  const defaultSub = lang === 'zh' ? '全场精选好价，欢迎选购' : lang === 'en' ? 'Best in-store prices for you' : 'Los mejores precios para vos';
  const defaultNota =
    lang === 'zh'
      ? `限量供应 • ${storeName || 'Remote Board'}`
      : lang === 'en'
      ? `While supplies last | ${storeName || 'Remote Board'}`
      : `Hasta agotar stock | ${storeName || 'Kiosko Belvedere'}`;

  const {
    tag = defaultTag,
    titulo = defaultTitle,
    subtitulo = defaultSub,
    precio = '',
    precioAnterior = '',
    nota = defaultNota,
    tema = 'orange',
    modelo = 'inclinado',
    animacionNivel = 3
  } = promo;

  const animLevel = Math.min(5, Math.max(1, Math.round(Number(animacionNivel) || 3)));
  const baseThemeMeta = PROMO_THEMES.find((t) => t.id === tema) || PROMO_THEMES[5];
  const localizedTheme = getLocalizedThemeText(baseThemeMeta.id, lang);
  const themeMeta = {
    ...baseThemeMeta,
    defaultBanner: localizedTheme.banner || baseThemeMeta.defaultBanner
  };
  const fallbackBanner = lang === 'zh' ? '精选推荐' : lang === 'en' ? 'FEATURED' : 'DESTACADO';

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
      className={`w-full h-full relative overflow-hidden flex flex-col justify-between p-5 sm:p-8 pb-5 bg-gradient-to-br ${themeMeta.gradient} text-white select-none promo-anim-${animLevel}`}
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
              {themeMeta.defaultBanner || fallbackBanner}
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
            <div className="relative mt-2 animate-float-price">
              <div style={{ transform: 'rotate(4deg)' }}>
              {precioAnterior && (
                <div className="mb-1 text-center">
                  <span className="inline-block bg-black/90 text-gray-300 line-through font-black text-xl sm:text-2xl px-5 py-0.5 rounded-full border-2 border-red-500">
                    {lang === 'zh' ? '原价：' : lang === 'en' ? 'WAS: ' : 'ANTES: '}{precioAnterior}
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
                    {lang === 'zh' ? '原价 ' : lang === 'en' ? 'Was ' : 'Antes '}{precioAnterior}
                  </span>
                ) : (
                  <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-1">
                    {lang === 'zh' ? '特惠价' : lang === 'en' ? 'SPECIAL PRICE' : 'PRECIO ESPECIAL'}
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
                  <span className="text-xs font-black uppercase text-red-300 tracking-widest">
                    {lang === 'zh' ? '原价' : lang === 'en' ? 'ORIGINAL PRICE' : 'PRECIO ANTES'}
                  </span>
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
                <span className="text-xs font-black uppercase tracking-widest text-red-700">
                  {lang === 'zh' ? '今日特惠价' : lang === 'en' ? 'TODAY ONLY' : 'LLEVÁTELO HOY POR'}
                </span>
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
              <span>{themeMeta.defaultBanner || fallbackBanner}</span>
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
                    {lang === 'zh' ? '原价：' : lang === 'en' ? 'WAS: ' : 'ANTES: '}{precioAnterior}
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
              <span style={{ color: '#ffea00' }} className="mx-6">
                {nota || (lang === 'zh' ? '品质服务 • 欢迎光临选购' : lang === 'en' ? 'QUALITY & PERSONALIZED SERVICE' : 'CALIDAD Y ATENCIÓN PERSONALIZADA')}
              </span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">
                {themeMeta.defaultBanner || (lang === 'zh' ? '欢迎咨询门店今日特惠！' : lang === 'en' ? 'CHECK OUT TODAY’S DEALS!' : '¡CONSULTÁ NUESTRAS OFERTAS DE HOY!')}
              </span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">
                {lang === 'zh' ? '感谢您的光临与支持！' : lang === 'en' ? 'THANK YOU FOR CHOOSING US!' : '¡GRACIAS POR ELEGIRNOS!'}
              </span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">🏪 {brandUpper}</span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffea00' }} className="mx-6">
                {nota || (lang === 'zh' ? '品质服务 • 欢迎光临选购' : lang === 'en' ? 'QUALITY & PERSONALIZED SERVICE' : 'CALIDAD Y ATENCIÓN PERSONALIZADA')}
              </span>
              <span style={{ color: '#ffea00' }} className="mx-6">★</span>
              <span style={{ color: '#ffffff' }} className="mx-6">
                {themeMeta.defaultBanner || (lang === 'zh' ? '欢迎咨询门店今日特惠！' : lang === 'en' ? 'CHECK OUT TODAY’S DEALS!' : '¡CONSULTÁ NUESTRAS OFERTAS DE HOY!')}
              </span>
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
