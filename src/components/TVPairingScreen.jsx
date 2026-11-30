import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Tv, Smartphone, KeyRound, CheckCircle2, AlertCircle, ArrowRight, Delete } from 'lucide-react';

const KEYPAD_BUTTONS = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: 'Borrar', value: 'backspace', icon: Delete },
  { label: '0', value: '0' },
  { label: 'Conectar', value: 'submit', icon: ArrowRight }
];

export function TVPairingScreen({ onPaired }) {
  const [tvId, setTvId] = useState(() => {
    try {
      const stored = localStorage.getItem('kb_tv_device_id');
      if (stored) return stored;
      const gen = Math.random().toString(36).substring(2, 8).toUpperCase();
      localStorage.setItem('kb_tv_device_id', gen);
      return gen;
    } catch {
      return 'TV1234';
    }
  });

  const [pairUrl, setPairUrl] = useState('');
  const [pin, setPin] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pairedSuccess, setPairedSuccess] = useState(null);

  // Inicializar sesión de emparejamiento con el servidor
  useEffect(() => {
    let isMounted = true;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    setPairUrl(`${origin}/pair?tv=${tvId}`);

    fetch('/api/tv/pair-init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tvId })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && isMounted) {
          setPairUrl(`${origin}${data.pairPath}`);
        }
      })
      .catch(err => console.warn('Error iniciando pair en servidor:', err));

    return () => {
      isMounted = false;
    };
  }, [tvId]);

  // Polling cada 2.5s para detectar si el usuario vinculó desde el celular vía QR
  useEffect(() => {
    if (pairedSuccess) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/tv/pair-status?tvId=${tvId}`);
        const data = await res.json();
        if (data.success && data.paired && data.storeSlug) {
          handlePairSuccess(data.storeSlug, data.storeName);
        }
      } catch (e) {
        // Silencioso en TV
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [tvId, pairedSuccess]);

  const handlePairSuccess = (slug, name) => {
    setPairedSuccess(name || slug);
    try {
      localStorage.setItem('kb_tv_store_slug', slug);
    } catch (e) {}

    setTimeout(() => {
      if (onPaired) {
        onPaired(slug);
      } else {
        window.location.reload();
      }
    }, 2000);
  };

  const handleKeyPress = (value) => {
    setError('');
    if (value === 'backspace') {
      setPin(prev => prev.slice(0, -1));
    } else if (value === 'submit') {
      handleSubmitPin();
    } else if (typeof value === 'string' && /^[0-9]$/.test(value)) {
      if (pin.length < 4) {
        const next = pin + value;
        setPin(next);
        if (next.length === 4) {
          submitDirectPin(next);
        }
      }
    }
  };

  const submitDirectPin = async (pinToSubmit) => {
    if (pinToSubmit.length !== 4) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tv/login-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinToSubmit })
      });
      const data = await res.json();
      if (data.success && data.storeSlug) {
        handlePairSuccess(data.storeSlug, data.storeName);
      } else {
        setError(data.error || 'PIN incorrecto. Verificá los 4 dígitos.');
        setPin('');
      }
    } catch (e) {
      setError('Error de conexión con el servidor. Reintentando...');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPin = () => {
    if (pin.length < 4) {
      setError('Ingresá los 4 dígitos del PIN de tu comercio');
      return;
    }
    submitDirectPin(pin);
  };

  // Navegación por control remoto (Flechas + OK/Enter + números físicos 0-9)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Teclado numérico físico del control remoto
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key);
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyPress('backspace');
        return;
      }

      const cols = 3;
      const rows = 4;
      let nextIndex = focusedIndex;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          nextIndex = (focusedIndex + 1) % KEYPAD_BUTTONS.length;
          setFocusedIndex(nextIndex);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          nextIndex = (focusedIndex - 1 + KEYPAD_BUTTONS.length) % KEYPAD_BUTTONS.length;
          setFocusedIndex(nextIndex);
          break;
        case 'ArrowDown':
          e.preventDefault();
          nextIndex = (focusedIndex + cols) % KEYPAD_BUTTONS.length;
          setFocusedIndex(nextIndex);
          break;
        case 'ArrowUp':
          e.preventDefault();
          nextIndex = (focusedIndex - cols + KEYPAD_BUTTONS.length) % KEYPAD_BUTTONS.length;
          setFocusedIndex(nextIndex);
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          const target = KEYPAD_BUTTONS[focusedIndex];
          if (target) handleKeyPress(target.value);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex, pin]);

  return (
    <div className="w-screen h-screen bg-slate-950 text-white flex flex-col justify-between p-8 md:p-12 select-none overflow-hidden font-sans">
      {/* Cabecera Superior TV */}
      <header className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-lg shadow-yellow-500/20">
            <Tv className="w-8 h-8 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              REMOTE BOARD <span className="text-xs px-2.5 py-1 bg-yellow-400 text-slate-950 rounded-full font-bold uppercase tracking-wider">Kiosk TV</span>
            </h1>
            <p className="text-slate-400 text-sm font-medium">Vinculación de pantalla para cartelería digital autónoma</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-5 py-2.5 rounded-xl">
          <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Código TV:</span>
          <span className="font-mono text-2xl font-black text-yellow-400 tracking-wider">{tvId}</span>
        </div>
      </header>

      {/* Contenido Principal: Dos Columnas de Onboarding */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 my-6">
        {/* Columna Izquierda: QR para celular */}
        <div className="flex-1 max-w-md w-full bg-slate-900/90 border border-slate-800 p-8 rounded-3xl flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mb-4">
            <Smartphone className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2">Opción 1: Escanear con tu Celular</h2>
          <p className="text-slate-300 text-sm mb-6 max-w-xs">
            Abrí la cámara de tu teléfono, escaneá el código QR e ingresá el PIN de tu comercio.
          </p>

          <div className="bg-white p-4 rounded-2xl shadow-xl border-4 border-slate-700/50 mb-6">
            {pairUrl ? (
              <QRCodeSVG
                value={pairUrl}
                size={220}
                level="M"
                includeMargin={false}
              />
            ) : (
              <div className="w-[220px] h-[220px] flex items-center justify-center text-slate-400">
                Generando QR...
              </div>
            )}
          </div>

          <div className="text-xs text-slate-400 font-mono bg-slate-950/80 px-4 py-2 rounded-lg border border-slate-800 break-all max-w-xs">
            {pairUrl || 'Iniciando...'}
          </div>
        </div>

        {/* Separador Visual "O" */}
        <div className="hidden lg:flex flex-col items-center justify-center">
          <div className="w-px h-28 bg-slate-800"></div>
          <span className="my-3 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-xs font-bold text-slate-400 uppercase tracking-widest">
            O
          </span>
          <div className="w-px h-28 bg-slate-800"></div>
        </div>

        {/* Columna Derecha: Teclado Numérico para Control Remoto */}
        <div className="flex-1 max-w-md w-full bg-slate-900/90 border border-slate-800 p-8 rounded-3xl flex flex-col items-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-4">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2 text-center">Opción 2: Control Remoto del TV</h2>
          <p className="text-slate-300 text-sm mb-5 text-center">
            Usá las flechas y botón OK de tu control remoto para ingresar los 4 dígitos:
          </p>

          {/* Casillas del PIN */}
          <div className="flex gap-4 mb-6">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-14 h-16 rounded-2xl flex items-center justify-center font-mono text-3xl font-black transition-all border-2 ${
                  pin[idx]
                    ? 'border-yellow-400 bg-yellow-400/10 text-yellow-300 shadow-md shadow-yellow-400/20'
                    : 'border-slate-700 bg-slate-950 text-slate-600'
                }`}
              >
                {pin[idx] ? '●' : ''}
              </div>
            ))}
          </div>

          {/* Mensajes de Estado */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm font-semibold mb-4 bg-red-950/40 border border-red-800/60 px-4 py-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {pairedSuccess && (
            <div className="flex items-center gap-2 text-emerald-400 text-base font-bold mb-4 bg-emerald-950/50 border border-emerald-700 px-5 py-3 rounded-xl animate-bounce">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>¡Vinculado con éxito a {pairedSuccess}!</span>
            </div>
          )}

          {/* Botonera Digital 3x4 */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-[320px]">
            {KEYPAD_BUTTONS.map((btn, index) => {
              const isFocused = focusedIndex === index;
              const IconComp = btn.icon;

              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => handleKeyPress(btn.value)}
                  className={`h-14 rounded-xl font-mono text-xl font-black transition-all flex items-center justify-center border-2 ${
                    isFocused
                      ? 'bg-yellow-400 text-slate-950 border-white scale-105 shadow-xl shadow-yellow-400/30'
                      : 'bg-slate-800/80 text-white border-slate-700 hover:bg-slate-700'
                  } ${btn.value === 'submit' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold text-sm' : ''}`}
                >
                  {IconComp ? <IconComp className="w-6 h-6" /> : btn.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 text-xs text-slate-500 text-center font-medium">
            Navegá con <span className="text-slate-300">▲ ▼ ◄ ►</span> y confirmá con <span className="text-slate-300">OK</span>
          </div>
        </div>
      </main>

      {/* Pie de pantalla TV */}
      <footer className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-xs text-slate-500 font-medium">
        <div>Kiosko Belvedere &copy; Cartelería Digital Inteligente</div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Conexión en línea
          </span>
          <span>v2.0 Multi-Store SaaS</span>
        </div>
      </footer>
    </div>
  );
}