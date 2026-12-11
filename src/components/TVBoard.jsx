import React, { useState, useEffect, useRef } from 'react';
import { TombolaSlide } from './slides/TombolaSlide';
import { QuinielaSlide } from './slides/QuinielaSlide';
import { CincoDeOroSlide } from './slides/CincoDeOroSlide';
import { CincoDeOroSorteoSlide } from './slides/CincoDeOroSorteoSlide';
import { PromoSlide } from './slides/PromoSlide';
import { PaymentMethodsSlide } from './slides/PaymentMethodsSlide';
import {
  DEFAULT_STORE_SLUG,
  DEFAULT_STORE_NAME,
  getStoreApiBase,
  getStoreAdminPath,
  getTvOfflineCacheKey
} from '../utils/storeContext';
import { Maximize, Minimize, SkipForward, SkipBack, Pause, Play, ChevronRight, ChevronLeft, LogOut } from 'lucide-react';
import { TVPairingScreen } from './TVPairingScreen';
import { normalizeLanguage, t } from '../utils/i18n';

const DEFAULT_FALLBACK_DATA = {
  nombreComercio: DEFAULT_STORE_NAME,
  fechaGeneral: '',
  activeScreens: {
    quinielaVespertina: true,
    tombolaVespertina: true,
    quinielaNocturna: true,
    tombolaNocturna: true,
    cincoDeOroSorteo: true,
    cincoDeOro: true
  },
  quinielaVespertina: { fecha: '', numeros: Array(20).fill('') },
  tombolaVespertina: { fecha: '', numeros: Array(20).fill('') },
  quinielaNocturna: { fecha: '', numeros: Array(20).fill('') },
  tombolaNocturna: { fecha: '', numeros: Array(20).fill('') },
  cincoDeOro: { pozoOro: '$ 0', pozoRevancha: '$ 0', proximoSorteo: '' },
  promociones: []
};

function TVBoardView({ storeSlug = DEFAULT_STORE_SLUG, onUnpair }) {
  const apiBase = getStoreApiBase(storeSlug);
  const cacheKey = getTvOfflineCacheKey(storeSlug);
  const adminPath = getStoreAdminPath(storeSlug);

  const [storeNotFound, setStoreNotFound] = useState(false);
  const [data, setData] = useState(() => {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e) {
      // ignore
    }
    return {
      ...DEFAULT_FALLBACK_DATA,
      nombreComercio:
        storeSlug === DEFAULT_STORE_SLUG
          ? DEFAULT_STORE_NAME
          : storeSlug.replace(/-/g, ' ').toUpperCase()
    };
  });

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [slideResetTick, setSlideResetTick] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [connected, setConnected] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [syncToast, setSyncToast] = useState(false);

  const slidesCountRef = useRef(1);
  const slidesListRef = useRef([]);
  const sseConnectedRef = useRef(false);
  const cmdStorageKey = `rb_last_cmd_${storeSlug}`;
  const lastProcessedCmdIdRef = useRef(() => {
    try {
      return Number(sessionStorage.getItem(`rb_last_cmd_${storeSlug}`) || 0);
    } catch {
      return 0;
    }
  });
  if (typeof lastProcessedCmdIdRef.current === 'function') {
    lastProcessedCmdIdRef.current = lastProcessedCmdIdRef.current();
  }
  const lastUpdatedAtRef = useRef(data?.updatedAt || '');

  const updateDataWithCache = (newData) => {
    if (!newData || newData._unchanged) return;
    const changed = newData.updatedAt && newData.updatedAt !== lastUpdatedAtRef.current;
    if (newData.updatedAt) {
      lastUpdatedAtRef.current = newData.updatedAt;
    }
    setData(newData);
    setStoreNotFound(false);
    if (typeof newData.isPaused === 'boolean') {
      setIsPaused(newData.isPaused);
    }
    try {
      localStorage.setItem(cacheKey, JSON.stringify(newData));
      if (changed) {
        setSyncToast(true);
        setTimeout(() => setSyncToast(false), 4500);
      }
    } catch (e) {
      console.warn('Error saving offline cache:', e);
    }
  };

  const executeControlCommand = (cmd) => {
    if (!cmd || !cmd.action) return;
    // Ignorar comandos viejos (> 10 seg) para jamás repetir un reload histórico
    if (cmd.id && Date.now() - Number(cmd.id) > 10000) return;

    let storedLastId = Number(lastProcessedCmdIdRef.current || 0);
    try {
      const fromSession = Number(sessionStorage.getItem(cmdStorageKey) || 0);
      if (fromSession > storedLastId) storedLastId = fromSession;
    } catch {
      // ignore
    }

    if (cmd.id && Number(cmd.id) <= storedLastId) return;
    if (cmd.id) {
      lastProcessedCmdIdRef.current = Number(cmd.id);
      try {
        sessionStorage.setItem(cmdStorageKey, String(cmd.id));
      } catch {
        // ignore
      }
    }

    const count = slidesCountRef.current || 1;
    if (cmd.action === 'unpair') {
      try {
        localStorage.removeItem('kb_tv_store_slug');
        localStorage.removeItem('kb_admin_pin');
        localStorage.removeItem(cacheKey);
      } catch {
        // ignore
      }
      if (onUnpair) {
        onUnpair();
      } else {
        window.location.reload();
      }
      return;
    }
    if (cmd.action === 'reload') {
      window.location.reload();
      return;
    }
    if (cmd.action === 'next') {
      setCurrentSlideIndex((prev) => (prev + 1) % count);
      setSlideResetTick((t) => t + 1);
    } else if (cmd.action === 'prev') {
      setCurrentSlideIndex((prev) => (prev - 1 + count) % count);
      setSlideResetTick((t) => t + 1);
    } else if (cmd.action === 'pause') {
      setIsPaused(true);
    } else if (cmd.action === 'resume') {
      setIsPaused(false);
    } else if (cmd.action === 'togglePause') {
      setIsPaused(typeof cmd.isPaused === 'boolean' ? cmd.isPaused : (p) => !p);
    } else if (cmd.action === 'goto') {
      if (cmd.slideId && Array.isArray(slidesListRef.current)) {
        const idxById = slidesListRef.current.findIndex(
          (s) => s.id === cmd.slideId || String(s.id).startsWith(cmd.slideId)
        );
        if (idxById >= 0) {
          setCurrentSlideIndex(idxById);
          setSlideResetTick((t) => t + 1);
        }
      } else if (typeof cmd.slideIndex === 'number') {
        setCurrentSlideIndex(cmd.slideIndex % count);
        setSlideResetTick((t) => t + 1);
      }
    }
    if (typeof cmd.isPaused === 'boolean') {
      setIsPaused(cmd.isPaused);
    }
  };

  useEffect(() => {
    let eventSource = null;
    let fallbackInterval = null;

    const fetchData = async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setConnected(false);
        return;
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      try {
        const qs = new URLSearchParams({
          client: 'tv',
          since: lastUpdatedAtRef.current || '',
          cmdId: lastProcessedCmdIdRef.current ? String(lastProcessedCmdIdRef.current) : '',
          t: String(Date.now())
        });
        const res = await fetch(`${apiBase}/data?${qs.toString()}`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (res.status === 404) {
          try {
            localStorage.removeItem(cacheKey);
          } catch {
            // ignore
          }
          setStoreNotFound(true);
          return;
        }
        if (res.ok) {
          const json = await res.json();
          if (json._unchanged) {
            setConnected(true);
            return;
          }
          if (json.lastCommand) {
            executeControlCommand(json.lastCommand);
          }
          updateDataWithCache(json);
          setConnected(true);
        }
      } catch (err) {
        clearTimeout(timeoutId);
        setConnected(false);
      }
    };

    fetchData();

    const handleOnline = () => {
      setConnected(true);
      fetchData();
      connectSSE();
    };

    const handleOffline = () => {
      setConnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const connectSSE = () => {
      if (typeof window === 'undefined' || !('EventSource' in window)) {
        return;
      }

      try {
        if (eventSource) eventSource.close();
        eventSource = new EventSource(`${apiBase}/events`);

        eventSource.onopen = () => {
          sseConnectedRef.current = true;
          setConnected(true);
        };

        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload && payload._type === 'deleted') {
              try {
                localStorage.removeItem(cacheKey);
              } catch {
                // ignore
              }
              setStoreNotFound(true);
              return;
            }
            if (payload && payload._type === 'control') {
              executeControlCommand(payload);
              return;
            }
            updateDataWithCache(payload);
            setConnected(true);
          } catch (e) {
            console.error('Error parsing SSE event:', e);
          }
        };

        eventSource.onerror = () => {
          sseConnectedRef.current = false;
          setConnected(false);
          if (eventSource) {
            eventSource.close();
          }
          setTimeout(connectSSE, 3000);
        };
      } catch (e) {
        console.warn('Error iniciando EventSource:', e);
      }
    };

    connectSSE();
    // Polling liviano de respaldo: 15s si SSE está vivo (evita micro-tirones en TV Box), 5s si SSE cayó
    let pollTickCount = 0;
    fallbackInterval = setInterval(() => {
      pollTickCount++;
      if (sseConnectedRef.current && pollTickCount % 3 !== 0) return;
      fetchData();
    }, 5000);

    return () => {
      if (eventSource) eventSource.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [storeSlug, apiBase]);

  const storeName =
    data?.nombreComercio ||
    (storeSlug === DEFAULT_STORE_SLUG ? DEFAULT_STORE_NAME : storeSlug.replace(/-/g, ' ').toUpperCase());
  const storeType =
    data?.storeType || (storeSlug === DEFAULT_STORE_SLUG ? 'kiosko' : 'comercio');
  const isKioskoMode = storeType === 'kiosko';

  const slides = [];
  if (data) {
    const active = isKioskoMode ? (data.activeScreens || {}) : {};
    const fecha = data.fechaGeneral || '';

    if (isKioskoMode && active.quinielaVespertina !== false) {
      slides.push({
        id: 'quinielaVespertina',
        title: 'Quiniela Vespertina',
        component: (
          <QuinielaSlide
            turno="VESPERTINA"
            fecha={data.quinielaVespertina?.fecha || fecha}
            numeros={data.quinielaVespertina?.numeros || []}
            storeName={storeName}
          />
        )
      });
    }

    if (isKioskoMode && active.tombolaVespertina !== false) {
      slides.push({
        id: 'tombolaVespertina',
        title: 'Tómbola Vespertina',
        component: (
          <TombolaSlide
            turno="VESPERTINA"
            fecha={data.tombolaVespertina?.fecha || fecha}
            numeros={data.tombolaVespertina?.numeros || []}
            storeName={storeName}
          />
        )
      });
    }

    if (isKioskoMode && active.quinielaNocturna !== false) {
      slides.push({
        id: 'quinielaNocturna',
        title: 'Quiniela Nocturna',
        component: (
          <QuinielaSlide
            turno="NOCTURNA"
            fecha={data.quinielaNocturna?.fecha || fecha}
            numeros={data.quinielaNocturna?.numeros || []}
            storeName={storeName}
          />
        )
      });
    }

    if (isKioskoMode && active.tombolaNocturna !== false) {
      slides.push({
        id: 'tombolaNocturna',
        title: 'Tómbola Nocturna',
        component: (
          <TombolaSlide
            turno="NOCTURNA"
            fecha={data.tombolaNocturna?.fecha || fecha}
            numeros={data.tombolaNocturna?.numeros || []}
            storeName={storeName}
          />
        )
      });
    }

    if (isKioskoMode && active.cincoDeOroSorteo !== false) {
      slides.push({
        id: 'cincoDeOroSorteo',
        title: 'Sorteo 5 de Oro',
        component: (
          <CincoDeOroSorteoSlide
            fecha={data.cincoDeOro?.fecha || '18/11/26'}
            numerosOro={data.cincoDeOro?.numerosOro || []}
            bolillaExtra={data.cincoDeOro?.bolillaExtra || ''}
            numerosRevancha={data.cincoDeOro?.numerosRevancha || []}
            aciertosOro={data.cincoDeOro?.aciertosOro ?? 0}
            aciertosPlata={data.cincoDeOro?.aciertosPlata ?? 0}
            aciertosRevancha={data.cincoDeOro?.aciertosRevancha ?? 0}
            pozoOro={data.cincoDeOro?.pozoOro || '$ 0'}
            pozoRevancha={data.cincoDeOro?.pozoRevancha || '$ 0'}
            proximoSorteo={data.cincoDeOro?.proximoSorteo || ''}
            tema={data.cincoDeOro?.tema || 'blue'}
            storeName={storeName}
          />
        )
      });
    }

    if (isKioskoMode && active.cincoDeOro !== false) {
      const cOroTema = data.cincoDeOro?.tema || 'blue';
      slides.push({
        id: `cincoDeOro-${cOroTema}`,
        title: '5 de Oro Pozos',
        component: (
          <CincoDeOroSlide
            key={`slide-c5oro-${cOroTema}`}
            pozoOro={data.cincoDeOro?.pozoOro}
            pozoRevancha={data.cincoDeOro?.pozoRevancha}
            proximoSorteo={data.cincoDeOro?.proximoSorteo}
            tema={cOroTema}
            storeName={storeName}
          />
        )
      });
    }

    const storeLang = normalizeLanguage(data?.language || data?.mediosPago?._language || 'es');
    if (Array.isArray(data.promociones)) {
      data.promociones.forEach((promo, idx) => {
        if (promo && promo.active !== false) {
          slides.push({
            id: promo.id || `promo-${idx}`,
            title: `${storeName}: ${promo.titulo || t(storeLang, 'tab.promos')}`,
            component: <PromoSlide promo={promo} storeName={storeName} storeType={storeType} language={storeLang} />
          });
        }
      });
    }

    if (data.mediosPago?.enabled) {
      slides.push({
        id: 'mediosPago',
        title: `${storeName}: ${t(storeLang, 'tab.payments')}`,
        component: <PaymentMethodsSlide mediosPago={data.mediosPago} storeName={storeName} language={storeLang} />
      });
    }
  }

  slidesListRef.current = slides;
  slidesCountRef.current = Math.max(1, slides.length);
  const durationSec = Math.max(5, parseInt(data?.rotationSeconds, 10) || 60);

  // Modo alto rendimiento para Android TV Box / WebView (evita re-rasterización CPU de SVGs)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const ua = navigator.userAgent || '';
    const isAndroidTvWebView = /RemoteBoardTV|Android|AFT|BRAVIA|SmartTV|TV|Fully/i.test(ua);
    if (isAndroidTvWebView) {
      document.documentElement.classList.add('tv-performance-mode');
    }
    return () => {
      document.documentElement.classList.remove('tv-performance-mode');
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) {
      return;
    }

    const timer = setTimeout(() => {
      setCurrentSlideIndex((old) => (old + 1) % slides.length);
      setSlideResetTick((t) => t + 1);
    }, durationSec * 1000);

    return () => clearTimeout(timer);
  }, [slides.length, durationSec, isPaused, currentSlideIndex, slideResetTick]);

  useEffect(() => {
    if (currentSlideIndex >= slides.length && slides.length > 0) {
      setCurrentSlideIndex(0);
    }
  }, [slides.length, currentSlideIndex]);

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % (slides.length || 1));
    setSlideResetTick((t) => t + 1);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % (slides.length || 1));
    setSlideResetTick((t) => t + 1);
  };

  const toggleFullscreen = () => {
    try {
      const doc = window.document;
      if (!doc) return;
      const el = doc.documentElement;
      const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);

      if (!isFS) {
        const fn = el && (el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen);
        if (typeof fn === 'function') {
          try {
            const res = fn.call(el);
            if (res && typeof res.catch === 'function') res.catch(() => {});
          } catch (e) {
            console.warn('Native requestFullscreen caught:', e);
          }
        }
        setIsFullscreen(true);
      } else {
        const exitFn = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
        if (typeof exitFn === 'function') {
          try {
            const res = exitFn.call(doc);
            if (res && typeof res.catch === 'function') res.catch(() => {});
          } catch (e) {
            console.warn('Native exitFullscreen caught:', e);
          }
        }
        setIsFullscreen(false);
      }
    } catch (e) {
      console.warn('Fullscreen toggle failed safely:', e);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if ((e.key === 'u' || e.key === 'U') && onUnpair) {
        if (window.confirm('¿Desvincular esta pantalla del comercio actual?')) {
          onUnpair();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides.length, onUnpair]);

  if (storeNotFound) {
    return (
      <div className="w-screen h-screen bg-gray-950 flex flex-col items-center justify-center text-white p-8 text-center font-sans">
        <h2 className="text-3xl font-black text-yellow-400 mb-2 uppercase">Comercio No Registrado</h2>
        <p className="text-gray-300 max-w-lg mb-6">
          El identificador <code className="text-yellow-300 font-mono">{storeSlug}</code> aún no fue dado de alta en la plataforma.
        </p>
        {onUnpair && (
          <button
            onClick={onUnpair}
            className="px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black rounded-xl text-sm uppercase tracking-wider shadow-lg transition"
          >
            Vincular a otro comercio
          </button>
        )}
      </div>
    );
  }

  if (data?.planStatus === 'suspended' || data?.suspended) {
    return (
      <div className="w-screen h-screen bg-gradient-to-br from-slate-950 via-red-950/40 to-slate-950 flex flex-col items-center justify-center text-white p-8 text-center font-sans select-none">
        <div className="max-w-2xl w-full bg-slate-900/90 border-2 border-red-500/50 rounded-3xl p-10 shadow-2xl flex flex-col items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-4xl">
            ⛔
          </div>
          <span className="px-4 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 text-xs font-black uppercase tracking-[0.2em]">
            Pantalla Deshabilitada
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
            Servicio Suspendido
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
            La pantalla de <span className="font-bold text-white">{storeName}</span> se encuentra temporalmente inactiva.
            Contactá al administrador para regularizar tu suscripción y reactivar la cartelera automáticamente.
          </p>
          <div className="mt-2 px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-400">
            ID de pantalla: {storeSlug}
          </div>
          {onUnpair && (
            <button
              onClick={onUnpair}
              className="mt-4 px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs uppercase tracking-wider border border-slate-700 transition"
            >
              Cambiar comercio / Vincular otra cuenta
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="w-screen h-screen bg-[#050b14] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-2xl font-bold tracking-widest uppercase">Cargando Tablero...</h2>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="w-screen h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-8 text-center font-sans">
        <h2 className="text-3xl font-black text-yellow-400 mb-2">No hay pantallas activas</h2>
        <p className="text-gray-300">Activa al menos una pantalla de sorteo o una oferta desde el panel de control ({adminPath}).</p>
      </div>
    );
  }

  const activeSlide = slides[currentSlideIndex] || slides[0];

  return (
    <div className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden select-none">
      <div className="relative w-full h-full flex flex-col overflow-hidden">
        {slides.length > 1 && (
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-black/40 z-50 overflow-hidden">
            <div
              key={`${activeSlide.id}-${currentSlideIndex}-${slideResetTick}-${durationSec}-${isPaused}`}
              className={`h-full w-full ${
                isPaused
                  ? 'bg-amber-500'
                  : 'bg-yellow-400 tv-progress-bar'
              }`}
              style={
                isPaused
                  ? undefined
                  : { animationDuration: `${durationSec}s` }
              }
            />
          </div>
        )}

        {syncToast && (
          <div className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-emerald-500 text-black font-black text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-2xl border-2 border-white">
            <span>✅ Cartelera Sincronizada • Lista para operar sin Wi-Fi</span>
          </div>
        )}

        {isPaused && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-amber-500/95 text-black font-black text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-2xl border-2 border-white animate-pulse">
            <Pause className="w-4 h-4 fill-black" />
            <span className="uppercase tracking-wider">Giro Pausado en esta Pantalla</span>
          </div>
        )}

        <div className="absolute top-0 right-0 p-3 z-50 group">
          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 flex items-center gap-2 bg-black/85 px-3 py-1.5 rounded-xl border border-white/30 shadow-2xl">
            {(!connected || isPaused) && (
              <span className="text-[11px] font-black text-amber-400 mr-1 uppercase">
                {!connected ? '📶 Modo Autónomo' : '⏸ Pausado'}
              </span>
            )}

            <span className="text-xs font-bold text-yellow-300 mr-1 whitespace-nowrap">
              {activeSlide.title} ({currentSlideIndex + 1}/{slides.length})
            </span>

            <button
              onClick={() => handlePrev()}
              className="p-1.5 hover:bg-white/20 active:bg-white/30 text-white rounded-lg transition"
              title="Pantalla Anterior"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPaused(p => !p)}
              className="p-1.5 hover:bg-white/20 active:bg-white/30 text-yellow-400 rounded-lg transition"
              title={isPaused ? 'Reanudar giro automático' : 'Pausar giro'}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>

            <button
              onClick={() => handleNext()}
              className="flex items-center gap-1 py-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-lg text-xs font-black shadow transition"
              title="Siguiente Pantalla"
            >
              <span>Siguiente</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => toggleFullscreen()}
              className="p-1.5 hover:bg-white/20 active:bg-white/30 text-cyan-300 rounded-lg transition ml-1"
              title="Pantalla Completa"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            {onUnpair && (
              <button
                onClick={() => {
                  if (window.confirm('¿Desvincular esta pantalla del comercio actual?')) {
                    onUnpair();
                  }
                }}
                className="p-1.5 hover:bg-red-500/30 active:bg-red-500/50 text-red-400 rounded-lg transition ml-1"
                title="Desvincular Pantalla / Cambiar Comercio (Tecla U)"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-24 z-40 flex items-center justify-end pr-3 group pointer-events-auto">
          <button
            onClick={() => handleNext()}
            className="opacity-0 group-hover:opacity-100 p-3 bg-black/60 hover:bg-black/90 active:scale-95 text-yellow-300 rounded-full border border-yellow-400/60 shadow-2xl transition-all duration-300"
            title="Avanzar a la siguiente pantalla"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>

        <div className="absolute left-0 top-0 bottom-0 w-24 z-40 flex items-center justify-start pl-3 group pointer-events-auto">
          <button
            onClick={() => handlePrev()}
            className="opacity-0 group-hover:opacity-100 p-3 bg-black/60 hover:bg-black/90 active:scale-95 text-yellow-300 rounded-full border border-yellow-400/60 shadow-2xl transition-all duration-300"
            title="Volver a la pantalla anterior"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
        </div>

        <div key={activeSlide.id} className="w-full h-full">
          {activeSlide.component}
        </div>
      </div>
    </div>
  );
}

export function TVBoard({ storeSlug: propStoreSlug = DEFAULT_STORE_SLUG, isExplicitStore = false }) {
  const [effectiveSlug, setEffectiveSlug] = useState(() => {
    if (isExplicitStore && propStoreSlug) return propStoreSlug;
    try {
      const saved = localStorage.getItem('kb_tv_store_slug');
      if (saved) return saved;
      const pin = localStorage.getItem('kb_admin_pin');
      if (pin === '4355') return DEFAULT_STORE_SLUG;
    } catch {}
    return null;
  });

  if (!effectiveSlug) {
    return <TVPairingScreen onPaired={(newSlug) => setEffectiveSlug(newSlug)} />;
  }

  return (
    <TVBoardView
      storeSlug={effectiveSlug}
      onUnpair={() => {
        try {
          localStorage.removeItem('kb_tv_store_slug');
          localStorage.removeItem('kb_admin_pin');
        } catch {}
        setEffectiveSlug(null);
      }}
    />
  );
}
