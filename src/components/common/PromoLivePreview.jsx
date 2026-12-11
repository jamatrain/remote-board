import React, { useRef, useState, useEffect } from 'react';
import { PromoSlide } from '../slides/PromoSlide';

/**
 * Renderiza el componente real <PromoSlide /> en un lienzo virtual 16:9 (1280x720)
 * escalado matemáticamente al ancho disponible del celular, tablet o monitor.
 * Garantiza fidelidad visual 1:1 respecto al televisor HDMI sin desbordes.
 */
export function PromoLivePreview({
  promo,
  storeName = 'Mi Comercio',
  storeType = 'comercio',
  language = 'es',
  className = ''
}) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth || 320;
      setScale(width / 1280);
    };

    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateScale());
      observer.observe(el);
      return () => observer.disconnect();
    } else {
      window.addEventListener('resize', updateScale);
      return () => window.removeEventListener('resize', updateScale);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-black border-2 border-gray-700 shadow-2xl select-none ${className}`}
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
        <PromoSlide promo={promo} storeName={storeName} storeType={storeType} language={language} />
      </div>
    </div>
  );
}
