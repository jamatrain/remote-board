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
      if (pin.length < 6) {
        const next = pin + value;
        setPin(next);
        if (next.length === 6) {
          submitDirectPin(next);
        }
      }
    }
  };

  const submitDirectPin = async (pinToSubmit) => {
    if (pinToSubmit.length < 4 || pinToSubmit.length > 6) return;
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
        setError(data.error || 'PIN incorrecto. Verificá los dígitos.');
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
    if (pin.length < 4 || pin.length > 6) {
      setError('Ingresá tu PIN de 4 a 6 dígitos');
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
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #050B16 0%, #0B1528 55%, #060D1A 100%)',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 32px 18px 32px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        userSelect: 'none',
        fontFamily: 'Montserrat, Roboto, sans-serif'
      }}
    >
      {/* Cabecera Superior TV */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '2px solid #1E293B',
          paddingBottom: '14px',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #F59E0B 0%, #FDE047 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '14px',
              flexShrink: 0,
              boxShadow: '0 6px 16px rgba(250, 204, 21, 0.35)'
            }}
          >
            <Tv style={{ width: '28px', height: '28px', color: '#020617' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: '28px',
                  fontWeight: 900,
                  letterSpacing: '-0.4px',
                  color: '#FFFFFF'
                }}
              >
                REMOTE BOARD
              </h1>
              <span
                style={{
                  marginLeft: '12px',
                  fontSize: '12px',
                  padding: '4px 12px',
                  backgroundColor: '#FACC15',
                  color: '#020617',
                  borderRadius: '999px',
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                Kiosk TV
              </span>
            </div>
            <p style={{ margin: '3px 0 0 0', color: '#CBD5E1', fontSize: '14px', fontWeight: 600 }}>
              Vinculación de pantalla para cartelería digital autónoma
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#0F172A',
            border: '2px solid #FACC15',
            padding: '8px 18px',
            borderRadius: '14px'
          }}
        >
          <span
            style={{
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '1.4px',
              color: '#CBD5E1',
              fontWeight: 800,
              marginRight: '10px'
            }}
          >
            Código TV:
          </span>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '26px',
              fontWeight: 900,
              color: '#FACC15',
              letterSpacing: '3px'
            }}
          >
            {tvId}
          </span>
        </div>
      </header>

      {/* Contenido Principal: Dos Columnas Horizontales */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px 0',
          minHeight: 0
        }}
      >
        {/* Columna Izquierda: QR para celular */}
        <div
          style={{
            width: '43%',
            maxWidth: '460px',
            backgroundColor: '#0F172A',
            border: '2px solid #334155',
            padding: '22px 24px',
            borderRadius: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
            boxSizing: 'border-box'
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '999px',
              backgroundColor: '#1E3A8A',
              border: '2px solid #38BDF8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '10px'
            }}
          >
            <Smartphone style={{ width: '22px', height: '22px', color: '#7DD3FC' }} />
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '21px', fontWeight: 900, color: '#FFFFFF' }}>
            Opción 1: Escanear con la App
          </h2>
          <p style={{ margin: '0 0 16px 0', color: '#CBD5E1', fontSize: '13.5px', lineHeight: 1.35, maxWidth: '340px' }}>
            Desde la app Remote Board en tu celular, tocá <strong style={{ color: '#FACC15' }}>Vincular TV (QR)</strong> y apuntá a este código.
          </p>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              padding: '14px',
              borderRadius: '18px',
              border: '4px solid #FACC15',
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.5)',
              marginBottom: '14px'
            }}
          >
            {pairUrl ? (
              <QRCodeSVG
                value={pairUrl}
                size={200}
                bgColor="#FFFFFF"
                fgColor="#000000"
                level="M"
                includeMargin={false}
              />
            ) : (
              <div
                style={{
                  width: '200px',
                  height: '200px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0F172A',
                  fontWeight: 800
                }}
              >
                Generando QR...
              </div>
            )}
          </div>

          <div
            style={{
              fontSize: '12px',
              color: '#E2E8F0',
              fontFamily: 'monospace',
              backgroundColor: '#020617',
              padding: '7px 14px',
              borderRadius: '10px',
              border: '1px solid #334155',
              wordBreak: 'break-all',
              maxWidth: '340px'
            }}
          >
            {pairUrl || 'Iniciando...'}
          </div>
        </div>

        {/* Separador Visual "O" */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 24px'
          }}
        >
          <div style={{ width: '2px', height: '90px', backgroundColor: '#334155' }} />
          <span
            style={{
              margin: '12px 0',
              padding: '6px 12px',
              backgroundColor: '#1E293B',
              border: '2px solid #475569',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 900,
              color: '#FACC15'
            }}
          >
            O
          </span>
          <div style={{ width: '2px', height: '90px', backgroundColor: '#334155' }} />
        </div>

        {/* Columna Derecha: Teclado Numérico para Control Remoto */}
        <div
          style={{
            width: '43%',
            maxWidth: '460px',
            backgroundColor: '#0F172A',
            border: '2px solid #334155',
            padding: '22px 24px',
            borderRadius: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
            boxSizing: 'border-box'
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '999px',
              backgroundColor: '#451A03',
              border: '2px solid #FACC15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '10px'
            }}
          >
            <KeyRound style={{ width: '22px', height: '22px', color: '#FACC15' }} />
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '21px', fontWeight: 900, color: '#FFFFFF', textAlign: 'center' }}>
            Opción 2: Control Remoto del TV
          </h2>
          <p style={{ margin: '0 0 14px 0', color: '#CBD5E1', fontSize: '13.5px', textAlign: 'center' }}>
            Ingresá el PIN de tu comercio (4 a 6 dígitos):
          </p>

          {/* Casillas del PIN */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                style={{
                  width: '54px',
                  height: '58px',
                  margin: '0 6px',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: '28px',
                  fontWeight: 900,
                  border: pin[idx] ? '3px solid #FACC15' : '2px solid #475569',
                  backgroundColor: pin[idx] ? '#1E293B' : '#020617',
                  color: pin[idx] ? '#FACC15' : '#64748B'
                }}
              >
                {pin[idx] ? '●' : ''}
              </div>
            ))}
          </div>

          {/* Mensajes de Estado */}
          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                color: '#FECACA',
                fontSize: '13px',
                fontWeight: 700,
                marginBottom: '10px',
                backgroundColor: '#7F1D1D',
                border: '2px solid #EF4444',
                padding: '7px 14px',
                borderRadius: '10px'
              }}
            >
              <AlertCircle style={{ width: '16px', height: '16px', marginRight: '8px', flexShrink: 0, color: '#FCA5A5' }} />
              <span>{error}</span>
            </div>
          )}

          {pairedSuccess && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                color: '#FFFFFF',
                fontSize: '15px',
                fontWeight: 800,
                marginBottom: '10px',
                backgroundColor: '#065F46',
                border: '2px solid #34D399',
                padding: '9px 16px',
                borderRadius: '12px'
              }}
            >
              <CheckCircle2 style={{ width: '20px', height: '20px', marginRight: '8px', flexShrink: 0, color: '#6EE7B7' }} />
              <span>¡Vinculado con éxito a {pairedSuccess}!</span>
            </div>
          )}

          {/* Botonera Digital 3x4 (Flexbox wrap compatible con WebView antiguo) */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              width: '100%',
              maxWidth: '300px'
            }}
          >
            {KEYPAD_BUTTONS.map((btn, index) => {
              const isFocused = focusedIndex === index;
              const isSubmit = btn.value === 'submit';
              const IconComp = btn.icon;

              const bgColor = isFocused
                ? '#FACC15'
                : isSubmit
                ? '#10B981'
                : '#1E293B';
              const txtColor = isFocused || isSubmit ? '#020617' : '#FFFFFF';
              const borderColor = isFocused ? '#FFFFFF' : isSubmit ? '#6EE7B7' : '#475569';

              return (
                <button
                  key={btn.label}
                  type="button"
                  disabled={loading}
                  onClick={() => handleKeyPress(btn.value)}
                  style={{
                    width: '30%',
                    height: '48px',
                    margin: '4px',
                    borderRadius: '12px',
                    fontFamily: 'monospace',
                    fontSize: '20px',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: bgColor,
                    color: txtColor,
                    border: isFocused ? `3px solid ${borderColor}` : `2px solid ${borderColor}`,
                    cursor: 'pointer',
                    boxSizing: 'border-box'
                  }}
                >
                  {IconComp ? <IconComp style={{ width: '22px', height: '22px', color: txtColor }} /> : btn.label}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '10px', fontSize: '12px', color: '#94A3B8', textAlign: 'center', fontWeight: 600 }}>
            Navegá con <span style={{ color: '#FFFFFF', fontWeight: 800 }}>▲ ▼ ◄ ►</span> y confirmá con{' '}
            <span style={{ color: '#FACC15', fontWeight: 800 }}>OK</span>
          </div>
        </div>
      </main>

      {/* Pie de pantalla TV */}
      <footer
        style={{
          borderTop: '1px solid #1E293B',
          paddingTop: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: '#94A3B8',
          fontWeight: 600,
          flexShrink: 0
        }}
      >
        <div>Kiosko Belvedere &copy; Cartelería Digital Inteligente</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '999px',
              backgroundColor: '#10B981',
              display: 'inline-block',
              marginRight: '6px'
            }}
          />
          <span style={{ color: '#CBD5E1', marginRight: '14px' }}>Conexión en línea</span>
          <span>v2.0 Multi-Store SaaS</span>
        </div>
      </footer>
    </div>
  );
}