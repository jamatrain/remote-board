import React from 'react';
import { normalizeLanguage, t } from '../../utils/i18n';

export function OfficialFooter({
  textColor = 'text-white/90',
  storeName = 'Kiosko Belvedere',
  language = 'es'
}) {
  const brand = storeName || 'Kiosko Belvedere';
  const lang = normalizeLanguage(language);
  const infoText =
    lang === 'es' ? '| Resultados Informativos' : `| ${t(lang, 'footer.info')}`;
  const bottomText =
    lang === 'es'
      ? `Cartelería Digital ${brand} • ¡Tu lugar de confianza en el barrio!`
      : `${brand} • ${t(lang, 'footer.tagline')}`;

  return (
    <div className={`w-full text-[11px] sm:text-xs select-none ${textColor} flex flex-col gap-1 tracking-wider`}>
      <div className="flex items-center gap-2">
        <span className="font-black text-yellow-300 uppercase tracking-widest">🏪 {brand}</span>
        <span className="opacity-90 font-medium">{infoText}</span>
      </div>
      <div className="flex items-center gap-2 text-[10px] sm:text-[11px] opacity-80">
        <span>{bottomText}</span>
      </div>
    </div>
  );
}
