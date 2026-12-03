import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

/**
 * Convierte sintaxis CSS Color 4 (`rgb(255 255 255 / 0.8)`) generada por Tailwind v3
 * a `rgba(255, 255, 255, 0.8)` para 100% compatibilidad con WebView antiguo en Android TV Box.
 */
const legacyRgbColors = () => ({
  postcssPlugin: 'postcss-legacy-rgb-colors',
  Declaration(decl) {
    if (decl.value && decl.value.includes('rgb(')) {
      decl.value = decl.value
        .replace(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([^)]+)\)/g, 'rgba($1, $2, $3, $4)')
        .replace(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\)/g, 'rgb($1, $2, $3)');
    }
  },
});
legacyRgbColors.postcss = true;

export default {
  plugins: [
    tailwindcss(),
    legacyRgbColors(),
    autoprefixer(),
  ],
};
