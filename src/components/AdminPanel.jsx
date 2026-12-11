import React, { useState, useEffect, useRef } from 'react';
import { 
  Tv, 
  Save, 
  RotateCw, 
  Copy, 
  Check, 
  AlertCircle, 
  AlertTriangle,
  Sparkles, 
  ArrowUpDown, 
  ClipboardPaste,
  Calendar,
  Layers,
  Settings,
  RefreshCw,
  Clock,
  Info,
  Plus,
  Trash2,
  ShoppingBag,
  Flame,
  Tag,
  SkipForward,
  SkipBack,
  Play,
  Pause,
  Lock,
  Unlock,
  Key,
  Database,
  Download,
  Upload,
  HardDrive,
  CheckCircle2,
  Smartphone,
  CreditCard,
  QrCode,
  Unlink
} from 'lucide-react';
import { syncWithLaBancaClient } from '../utils/labancaClient';
import { PromoLivePreview } from './common/PromoLivePreview';
import { PROMO_THEMES, PROMO_MODELS, QUICK_TEMPLATES } from './slides/PromoSlide';
import {
  DEFAULT_MEDIOS_PAGO,
  PAYMENT_THEMES,
  PAYMENT_METHODS_CATALOG,
  PaymentLivePreview
} from './slides/PaymentMethodsSlide';
import {
  normalizeLanguage,
  getPaymentMethodsCatalogForLang,
  getDefaultMediosPagoForLang,
  getLocalizedQuickTemplates,
  getLocalizedThemeText,
  t
} from '../utils/i18n';
import {
  DEFAULT_STORE_SLUG,
  DEFAULT_STORE_NAME,
  getStoreApiBase,
  getStoreTvPath,
  getPinStorageKey,
  getTvBoxIpStorageKey
} from '../utils/storeContext';
import { 
  getLocalData, 
  saveLocalData, 
  hasLocalData, 
  exportBackupJson, 
  importBackupJson, 
  clearLocalData, 
  reconcileData 
} from '../utils/localStore';

export function AdminPanel({ storeSlug = DEFAULT_STORE_SLUG }) {
  const apiBase = getStoreApiBase(storeSlug);
  const tvPath = getStoreTvPath(storeSlug);
  const pinStorageKey = getPinStorageKey(storeSlug);
  const tvBoxIpKey = getTvBoxIpStorageKey(storeSlug);
  const isBelvedere = storeSlug === DEFAULT_STORE_SLUG;

  const [storeNotFound, setStoreNotFound] = useState(false);
  const [data, setData] = useState(() => getLocalData(storeSlug));
  const [loading, setLoading] = useState(() => !hasLocalData(storeSlug));
  const [localDbStatus, setLocalDbStatus] = useState(() => hasLocalData(storeSlug) ? 'cached' : 'empty');
  const [localSavedDate, setLocalSavedDate] = useState(() => {
    const local = getLocalData(storeSlug);
    if (local?._localSavedAt) {
      const d = new Date(local._localSavedAt);
      return `${d.toLocaleDateString('es-UY')} ${d.toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return null;
  });
  const storeName =
    data?.nombreComercio ||
    (isBelvedere
      ? DEFAULT_STORE_NAME
      : storeSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
  const storeType = data?.storeType || (isBelvedere ? 'kiosko' : 'comercio');
  const storeLang = normalizeLanguage(data?.language || data?.mediosPago?._language || 'es');
  const isComercio = storeType === 'comercio' || storeLang !== 'es';
  const activeQuickTemplates = getLocalizedQuickTemplates(storeLang) || QUICK_TEMPLATES;
  const activePaymentCatalog = getPaymentMethodsCatalogForLang(storeLang);
  const activePaymentDefaults = getDefaultMediosPagoForLang(storeLang);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = storeLang === 'zh' ? 'zh-CN' : storeLang;
    }
    // Si el comercio está en Chino y el caché local del iPhone todavía tenía el anuncio de bienvenida viejo en español ('$ 290'), migrarlo automáticamente a Chino + Yuanes (¥)
    if (storeLang === 'zh' && Array.isArray(data?.promociones)) {
      const needsUpgrade = data.promociones.some(
        (p) =>
          p &&
          (String(p.titulo || '').includes('Bienvenidos') ||
            (String(p.id || '').startsWith('promo-welcome-') && String(p.precio || '').trim().startsWith('$')))
      );
      if (needsUpgrade) {
        const upgradedPromos = data.promociones.map((p) => {
          if (
            p &&
            (String(p.titulo || '').includes('Bienvenidos') ||
              (String(p.id || '').startsWith('promo-welcome-') && String(p.precio || '').trim().startsWith('$')))
          ) {
            return {
              ...p,
              tag: '2027 新春特惠',
              titulo: `欢迎光临 ${storeName}！`,
              subtitulo: '2027 丁未羊年新春大吉 • 门店精选礼盒特惠',
              precio: '¥ 88',
              precioAnterior: '¥ 128',
              nota: `2027 羊年大吉 • ${storeName}`,
              tema: 'cny',
              modelo: 'vitrina',
              animacionNivel: 3
            };
          }
          return p;
        });
        const nextData = { ...data, promociones: upgradedPromos };
        setData(nextData);
        saveLocalData(nextData, storeSlug);
      }
    }
  }, [storeLang, data?.promociones, storeName, storeSlug]);

  const fileInputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const [activeTab, setActiveTab] = useState(() => (isBelvedere ? 'quinielaVesp' : 'kiosko'));

  useEffect(() => {
    if (isComercio && !['kiosko', 'pagos', 'config'].includes(activeTab)) {
      setActiveTab('kiosko');
    }
  }, [isComercio, activeTab]);
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pasteTarget, setPasteTarget] = useState(null);
  const [pasteText, setPasteText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // 4-Digit Security PIN State (Supports URL query param: ?pin=XXXX and localStorage per storeSlug)
  const [pin, setPin] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlPin = urlParams.get('pin');
      if (urlPin && /^\d{4,6}$/.test(urlPin)) {
        localStorage.setItem(pinStorageKey, urlPin);
        return urlPin;
      }
      return localStorage.getItem(pinStorageKey) || '';
    } catch (e) {
      return '';
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlPin = urlParams.get('pin');
      if (urlPin && /^\d{4,6}$/.test(urlPin)) return true;
      return !!localStorage.getItem(pinStorageKey);
    } catch (e) {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [changePinModalOpen, setChangePinModalOpen] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [changePinSuccess, setChangePinSuccess] = useState(false);

  // Modal de Vinculación de Android TV (QR / Código TV) — Paridad iOS/Android
  const [pairTvModalOpen, setPairTvModalOpen] = useState(false);
  const [pairTvCodeInput, setPairTvCodeInput] = useState('');
  const [pairTvLoading, setPairTvLoading] = useState(false);
  const [pairTvFeedback, setPairTvFeedback] = useState(null);

  // Popup Modal for Adding/Editing Kiosko Belvedere Promotions
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromoIndex, setEditingPromoIndex] = useState(null);
  const [promoDraft, setPromoDraft] = useState({
    tag: 'SUPER PROMO',
    titulo: '',
    subtitulo: 'Aprovechá hoy nuestras ofertas',
    precio: '$ 100',
    precioAnterior: '',
    nota: 'Hasta agotar stock',
    tema: 'orange',
    modelo: 'inclinado',
    animacionNivel: 3
  });

  // References for auto-jumping inputs
  const inputsRef = useRef({});

  // IP local de la Android TV Box para lanzar Fully Kiosk vía Remote Admin
  const [tvBoxIp, setTvBoxIp] = useState(() => {
    try {
      return localStorage.getItem(tvBoxIpKey) || '';
    } catch {
      return '';
    }
  });

  const handlePairTvSubmit = async (e) => {
    if (e) e.preventDefault();
    const raw = pairTvCodeInput.trim();
    if (!raw) {
      setPairTvFeedback({ ok: false, msg: 'Ingresá el Código TV que aparece en la pantalla del televisor.' });
      return;
    }
    let cleanTvId = raw.toUpperCase();
    try {
      if (raw.includes('tv=')) {
        const parsed = new URL(raw.startsWith('http') ? raw : `https://x.local/${raw.replace(/^\/+/, '')}`);
        const param = parsed.searchParams.get('tv') || parsed.searchParams.get('pair');
        if (param) cleanTvId = param.trim().toUpperCase();
      }
    } catch {
      // usar texto directo
    }

    setPairTvLoading(true);
    setPairTvFeedback(null);
    try {
      const res = await fetch('/api/tv/pair-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tvId: cleanTvId,
          pin: String(pin || '').trim(),
          storeSlug
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setPairTvFeedback({
          ok: true,
          msg: `¡Televisor (${cleanTvId}) vinculado a ${json.storeName || storeName}!`
        });
        setPairTvCodeInput('');
      } else {
        setPairTvFeedback({
          ok: false,
          msg: json.error || 'Código de pantalla inválido o expirado.'
        });
      }
    } catch {
      setPairTvFeedback({ ok: false, msg: 'Error de conexión con el servidor.' });
    } finally {
      setPairTvLoading(false);
    }
  };

  const handleUnpairTv = async () => {
    if (
      !confirm(
        '¿Desvincular el televisor? La pantalla Android TV dejará de mostrar este comercio y volverá al código QR de vinculación.'
      )
    ) {
      return;
    }
    await sendTvControl('unpair');
  };

  const handleVerifyPin = async (e) => {
    if (e) e.preventDefault();
    if (!pinInput || !/^\d{4,6}$/.test(pinInput)) {
      setPinError('El PIN debe tener entre 4 y 6 dígitos numéricos');
      return;
    }
    try {
      const res = await fetch(`${apiBase}/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput })
      });
      const json = await res.json();
      if (json.valid) {
        setPin(pinInput);
        setIsAuthenticated(true);
        localStorage.setItem(pinStorageKey, pinInput);
        setPinError('');
      } else {
        setPinError('PIN incorrecto. Reintentá.');
      }
    } catch (err) {
      setPinError('Error al validar PIN: ' + err.message);
    }
  };

  const handleChangePin = async (e) => {
    if (e) e.preventDefault();
    if (!newPinInput || !/^\d{4,6}$/.test(newPinInput)) {
      alert('El nuevo PIN debe ser de 4 a 6 dígitos numéricos');
      return;
    }
    try {
      const res = await fetch(`${apiBase}/change-pin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': pin
        },
        body: JSON.stringify({ newPin: newPinInput })
      });
      const json = await res.json();
      if (json.success) {
        setPin(newPinInput);
        localStorage.setItem(pinStorageKey, newPinInput);
        setChangePinSuccess(true);
        setNewPinInput('');
        setTimeout(() => {
          setChangePinSuccess(false);
          setChangePinModalOpen(false);
        }, 1500);
      } else {
        alert(json.error || 'Error al cambiar PIN');
      }
    } catch (err) {
      alert('Error de red al cambiar PIN');
    }
  };

  const handleLogoutPin = () => {
    localStorage.removeItem(pinStorageKey);
    setPin('');
    setIsAuthenticated(false);
    setPinInput('');
  };

  const loadData = async () => {
    try {
      const res = await fetch(`${apiBase}/data`);
      if (res.status === 404) {
        setStoreNotFound(true);
        setLoading(false);
        return;
      }
      if (res.ok) {
        const serverJson = await res.json();
        const localJson = getLocalData(storeSlug);
        const { dataToUse, shouldRepopulateServer } = reconcileData(serverJson, localJson);

        setData(dataToUse);
        saveLocalData(dataToUse, storeSlug);
        setLocalDbStatus('synced');
        setLocalSavedDate(new Date().toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' }));

        if (shouldRepopulateServer) {
          const authPin = pin || localStorage.getItem(pinStorageKey) || (isBelvedere ? '4355' : '');
          if (authPin) {
            console.log('⚡ [Auto-Repoblar] Servidor reiniciado detectado. Restaurando configuración local...');
            await fetch(`${apiBase}/data`, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'x-admin-pin': authPin
              },
              body: JSON.stringify(dataToUse)
            });
          }
        }
      }
    } catch (err) {
      console.warn('Error fetching data from server (usando base local):', err);
      const localJson = getLocalData(storeSlug);
      if (localJson) {
        setData(localJson);
      }
      setLocalDbStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [storeSlug]);

  const handleSave = async (customData = null, { preserveConfigTimestamp = false } = {}) => {
    let baseData = data;
    if (customData && typeof customData === 'object') {
      const isEvent = 'nativeEvent' in customData || 'target' in customData || '_reactName' in customData || typeof customData.preventDefault === 'function';
      if (!isEvent && (customData.activeScreens || customData.quinielaVespertina || customData.promociones || customData.mediosPago || customData.rotationSeconds || customData.nombreComercio)) {
        baseData = customData;
      }
    }
    if (!baseData) return false;

    const toSave = {
      ...baseData,
      configUpdatedAt: (preserveConfigTimestamp && baseData.configUpdatedAt)
        ? baseData.configUpdatedAt
        : new Date().toISOString()
    };

    saveLocalData(toSave, storeSlug);
    const nowStr = new Date().toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' });
    setLocalSavedDate(nowStr);
    setLocalDbStatus('synced');

    setSaving(true);
    try {
      const authPin = pin || localStorage.getItem(pinStorageKey) || (isBelvedere ? '4355' : '');
      const res = await fetch(`${apiBase}/data`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-pin': authPin
        },
        body: JSON.stringify(toSave)
      });
      if (res.status === 401) {
        handleLogoutPin();
        alert('PIN expirado o incorrecto. Por favor ingresá el PIN nuevamente.');
        return false;
      }
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
        return true;
      }
    } catch (err) {
      alert('Aviso: Los cambios se guardaron en este dispositivo, pero falló la conexión con el servidor (' + err.message + '). Se reintentará al reconectar.');
      setLocalDbStatus('offline');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Trigger sync with official La Banca API (Direct client fetch in Uruguay + Cloud server fallback)
  const handleSyncLaBanca = async () => {
    setSyncing(true);
    setSyncFeedback(null);
    try {
      try {
        const clientRes = await syncWithLaBancaClient(data);
        if (clientRes && !clientRes.error) {
          if (clientRes.result.updated) {
            const payloadWithGlobalFlag = { ...clientRes.updatedData, _syncGlobalDraws: true };
            setData(clientRes.updatedData);
            await handleSave(payloadWithGlobalFlag, { preserveConfigTimestamp: true });
            setSyncFeedback({
              updated: true,
              details: clientRes.result.details,
              message: '¡Nuevos resultados detectados y emitidos al TV!'
            });
          } else {
            setSyncFeedback({
              updated: false,
              details: clientRes.result.details,
              message: 'Resultados oficiales verificados: coinciden con los que ya están en pantalla.'
            });
          }
          return;
        }
      } catch (clientErr) {
        console.warn('Sync directo desde navegador falló, recurriendo al servidor:', clientErr);
      }

      const res = await fetch(`${apiBase}/sync`, { 
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-pin': pin
        }
      });
      if (res.status === 401) {
        handleLogoutPin();
        alert('PIN de seguridad incorrecto.');
        return;
      }
      const json = await res.json();
      if (json.success) {
        if (json.error) {
          setSyncFeedback({
            updated: false,
            hasError: true,
            message: `Aviso de conexión con La Banca (${json.error}). Si la API está temporalmente inaccesible, podés cargar los sorteos con "Pegar Bloque".`
          });
        } else {
          if (json.data) setData(json.data);
          setSyncFeedback({
            updated: json.updated,
            cooldown: json.cooldown,
            message: json.updated 
              ? '¡Nuevos resultados detectados y emitidos al TV!' 
              : 'Resultados oficiales verificados: coinciden con los que ya están en pantalla.',
            details: json.details
          });
        }
      } else {
        alert('Error al sincronizar sorteos: ' + (json.error || 'Error desconocido'));
      }
    } catch (err) {
      alert('Error de red al consultar sorteos: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const [tvControlStatus, setTvControlStatus] = useState(null);
  const [tvSyncInfo, setTvSyncInfo] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const pollTvStatus = async () => {
      try {
        const res = await fetch(`${apiBase}/tv-status?t=${Date.now()}`);
        if (res.ok && !cancelled) {
          const json = await res.json();
          setTvSyncInfo(json);
        }
      } catch {
        // Offline en el celular
      }
    };
    pollTvStatus();
    const id = setInterval(pollTvStatus, 4000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [isAuthenticated, apiBase, saveSuccess]);

  const sendTvControl = async (action, slideIndex = null, slideId = null) => {
    try {
      const authPin = pin || localStorage.getItem(pinStorageKey) || (isBelvedere ? '4355' : '');
      const res = await fetch(`${apiBase}/control`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-pin': authPin
        },
        body: JSON.stringify({ action, slideIndex, slideId })
      });
      if (res.status === 401) {
        handleLogoutPin();
        return;
      }
      if (res.ok) {
        const json = await res.json();
        if (json.command && typeof json.command.isPaused === 'boolean') {
          setData(prev => prev ? ({ ...prev, isPaused: json.command.isPaused }) : prev);
        }
        let label = 'Comando enviado';
        if (action === 'next') label = 'Siguiente enviado';
        else if (action === 'prev') label = 'Anterior enviado';
        else if (action === 'pause') label = '⏸ Giro Pausado';
        else if (action === 'resume') label = '▶️ Giro Reanudado';
        else if (action === 'reload') label = '🔄 Recargando TV...';
        else if (action === 'togglePause') label = json.command?.isPaused ? '⏸ Giro Pausado' : '▶️ Giro Reanudado';
        setTvControlStatus(label);
        setTimeout(() => setTvControlStatus(null), 2000);
      }
    } catch (e) {
      console.error('Error enviando comando a TV:', e);
    }
  };

  const launchFullyKioskOnTv = (targetIp = null) => {
    let ip = targetIp || tvBoxIp;
    if (!ip) {
      const entered = prompt('Ingresá la IP local de la Android TV Box (ej: 192.168.1.50):', '192.168.1.');
      if (!entered || !entered.trim()) return;
      const cleanIp = entered.trim().replace(/^https?:\/\//, '').replace(/:2323\/?$/, '').replace(/\/$/, '');
      setTvBoxIp(cleanIp);
      localStorage.setItem(tvBoxIpKey, cleanIp);
      ip = cleanIp;
    }

    const cleanIp = ip.trim().replace(/^https?:\/\//, '').replace(/:2323\/?$/, '').replace(/\/$/, '');
    const targetUrl = encodeURIComponent(window.location.origin + tvPath);
    const authPass = '4355';

    // 1. Cargar la URL de la cartelería en Fully Kiosk
    const loadUrlCmd = `http://${cleanIp}:2323/?cmd=loadURL&url=${targetUrl}&password=${authPass}`;
    const img1 = new Image();
    img1.src = loadUrlCmd;

    // 2. Traer Fully Kiosk al primer plano
    setTimeout(() => {
      const bringFgCmd = `http://${cleanIp}:2323/?cmd=bringToForeground&password=${authPass}`;
      const img2 = new Image();
      img2.src = bringFgCmd;
    }, 300);

    setTvControlStatus(`🚀 Kiosk lanzado en ${cleanIp}`);
    setTimeout(() => setTvControlStatus(null), 3500);
  };

  const handleNumberChange = (section, index, value, maxLen = 3) => {
    const clean = value.replace(/\D/g, '').slice(0, maxLen);
    const updatedNumbers = [...(data[section]?.numeros || Array(20).fill(''))];
    updatedNumbers[index] = clean;

    setData({
      ...data,
      [section]: {
        ...data[section],
        numeros: updatedNumbers
      }
    });

    if (clean.length === maxLen && index < 19) {
      const nextKey = `${section}-${index + 1}`;
      if (inputsRef.current[nextKey]) {
        inputsRef.current[nextKey].focus();
      }
    }
  };

  const handleCincoDeOroNumberChange = (subfield, index, value) => {
    const clean = value.replace(/\D/g, '').slice(0, 2);
    const updated = [...(data.cincoDeOro?.[subfield] || Array(5).fill(''))];
    updated[index] = clean;

    setData({
      ...data,
      cincoDeOro: {
        ...data.cincoDeOro,
        [subfield]: updated
      }
    });

    if (clean.length === 2 && index < 4) {
      const nextKey = `c5oro-${subfield}-${index + 1}`;
      if (inputsRef.current[nextKey]) {
        inputsRef.current[nextKey].focus();
      }
    }
  };

  const generateTombolaFromQuiniela = (quinielaKey, tombolaKey) => {
    const quinielaNums = data[quinielaKey]?.numeros || [];
    const extracted = quinielaNums
      .map(n => n ? n.slice(-2).padStart(2, '0') : '')
      .filter(n => n !== '');

    const unique = Array.from(new Set(extracted)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    
    while (unique.length < 20) {
      unique.push('');
    }

    setData({
      ...data,
      [tombolaKey]: {
        ...data[tombolaKey],
        fecha: data[quinielaKey]?.fecha || data.fechaGeneral,
        numeros: unique.slice(0, 20)
      }
    });

    alert(`¡Tómbola generada con ${extracted.length} terminaciones ordenadas de menor a mayor!`);
  };

  const sortTombola = (tombolaKey) => {
    const nums = [...(data[tombolaKey]?.numeros || [])];
    const filled = nums.filter(n => n.trim() !== '');
    filled.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    while (filled.length < 20) {
      filled.push('');
    }

    setData({
      ...data,
      [tombolaKey]: {
        ...data[tombolaKey],
        numeros: filled
      }
    });
  };

  const handleBulkPaste = () => {
    if (!pasteTarget || !pasteText.trim()) return;

    const maxLen = pasteTarget.startsWith('quiniela') ? 3 : 2;
    const regex = new RegExp(`\\b\\d{${maxLen}}\\b`, 'g');
    const matches = pasteText.match(regex) || [];

    if (matches.length === 0) {
      alert(`No se encontraron números válidos de ${maxLen} cifras en el texto pegado.`);
      return;
    }

    const newNums = Array(20).fill('');
    matches.slice(0, 20).forEach((num, idx) => {
      newNums[idx] = num;
    });

    setData({
      ...data,
      [pasteTarget]: {
        ...data[pasteTarget],
        numeros: newNums
      }
    });

    setPasteModalOpen(false);
    setPasteText('');
    alert(`Se cargaron ${Math.min(matches.length, 20)} números correctamente.`);
  };

  const formatCurrency = (val) => {
    const raw = String(val || '').replace(/\D/g, '');
    if (!raw) return '';
    const num = parseInt(raw, 10);
    return '$ ' + num.toLocaleString('es-UY');
  };

  // Promotions management with Popup Modal (Dynamic Store Name & Quick Templates)
  const openNewPromoModal = (template = null) => {
    setEditingPromoIndex(null);
    const defaultNote =
      storeLang === 'zh'
        ? `2027 羊年大吉 • ${storeName}`
        : storeLang === 'en'
        ? `While supplies last | ${storeName}`
        : `Hasta agotar stock | ${storeName}`;

    if (template && template.id) {
      setPromoDraft({
        tag: template.tag,
        titulo: template.titulo,
        subtitulo: template.subtitulo,
        precio: template.precio,
        precioAnterior: template.precioAnterior || '',
        nota: template.nota || defaultNote,
        tema: template.tema,
        modelo: template.modelo,
        animacionNivel: template.animacionNivel || 3
      });
    } else if (storeLang === 'zh') {
      setPromoDraft({
        tag: '2027 新春特惠',
        titulo: '',
        subtitulo: `${storeName} • 2027 丁未羊年门店专享优惠`,
        precio: '¥ 88',
        precioAnterior: '¥ 128',
        nota: defaultNote,
        tema: 'cny',
        modelo: 'vitrina',
        animacionNivel: 3
      });
    } else if (storeLang === 'en') {
      setPromoDraft({
        tag: 'HOT DEAL',
        titulo: '',
        subtitulo: `Available today at ${storeName}`,
        precio: '$ 9.90',
        precioAnterior: '',
        nota: defaultNote,
        tema: 'orange',
        modelo: 'inclinado',
        animacionNivel: 3
      });
    } else {
      setPromoDraft({
        tag: 'SUPER PROMO',
        titulo: '',
        subtitulo: `Aprovechá hoy en ${storeName}`,
        precio: '$ 250',
        precioAnterior: '',
        nota: defaultNote,
        tema: 'orange',
        modelo: 'inclinado',
        animacionNivel: 3
      });
    }
    setPromoModalOpen(true);
  };

  const openEditPromoModal = (index) => {
    setEditingPromoIndex(index);
    const existing = data.promociones[index];
    setPromoDraft({
      tag: existing.tag || 'SUPER PROMO',
      titulo: existing.titulo || '',
      subtitulo: existing.subtitulo || `Aprovechá hoy en ${storeName}`,
      precio: existing.precio || '$ 100',
      precioAnterior: existing.precioAnterior || '',
      nota: existing.nota || `Hasta agotar stock | ${storeName}`,
      tema: existing.tema || 'orange',
      modelo: existing.modelo || 'clasico',
      animacionNivel: existing.animacionNivel || 3
    });
    setPromoModalOpen(true);
  };

  const handleSavePromoDraft = async (e) => {
    if (e) e.preventDefault();
    if (!promoDraft.titulo.trim()) {
      alert('Por favor escribí el título o nombre de la oferta');
      return;
    }
    const list = [...(data.promociones || [])];
    if (editingPromoIndex !== null) {
      list[editingPromoIndex] = {
        ...list[editingPromoIndex],
        ...promoDraft
      };
    } else {
      list.push({
        id: `promo-${Date.now()}`,
        active: true,
        ...promoDraft
      });
    }
    const updated = { ...data, promociones: list };
    setData(updated);
    setPromoModalOpen(false);
    await handleSave(updated);
  };

  const addPromoSlide = () => {
    openNewPromoModal();
  };

  const updatePromoSlide = (index, field, value) => {
    const list = [...(data.promociones || [])];
    list[index] = { ...list[index], [field]: value };
    setData({ ...data, promociones: list });
  };

  const removePromoSlide = async (index) => {
    if (confirm('¿Seguro que deseas eliminar esta oferta?')) {
      const list = [...(data.promociones || [])];
      list.splice(index, 1);
      const updated = { ...data, promociones: list };
      setData(updated);
      await handleSave(updated);
    }
  };

  const copyTvLink = () => {
    const url = window.location.origin + tvPath;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (storeNotFound) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <h2 className="text-2xl font-black text-yellow-400 uppercase mb-2">Comercio No Encontrado</h2>
        <p className="text-sm text-gray-400 max-w-md">
          El identificador <code className="text-yellow-300 font-mono">{storeSlug}</code> no está activo.
        </p>
      </div>
    );
  }

  if (data?.planStatus === 'suspended' || data?.suspended) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="w-full max-w-md bg-gray-900 border-2 border-red-500/50 rounded-3xl p-8 shadow-2xl flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center">
            <Lock className="w-8 h-8 text-red-400" />
          </div>
          <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-[11px] font-black uppercase tracking-widest">
            Cuenta Suspendida
          </span>
          <h2 className="text-2xl font-black text-white uppercase">{storeName}</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Tu suscripción se encuentra temporalmente suspendida y la pantalla de TV fue deshabilitada.
            Contactá al administrador para reactivar tu servicio sin perder tus ofertas guardadas.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 w-full py-3 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-black uppercase tracking-wider text-gray-200 transition"
          >
            Verificar estado nuevamente
          </button>
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="font-semibold text-lg text-gray-300">Cargando panel...</p>
      </div>
    );
  }

  // 4-Digit PIN Security Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 select-none">
        <div className="w-full max-w-sm bg-gray-900 border-2 border-yellow-400/90 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-yellow-400 text-black flex items-center justify-center shadow-lg mb-4 animate-bounce">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-white tracking-wider uppercase mb-1">
            {storeName}
          </h1>
          <p className="text-xs text-gray-400 mb-6">{t(storeLang, 'auth.title')}</p>

          <form onSubmit={handleVerifyPin} className="w-full flex flex-col gap-4">
            <div>
              <label className="text-xs font-bold text-yellow-300 uppercase tracking-wider block mb-2">
                {t(storeLang, 'auth.subtitle')}
              </label>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setPinError('');
                }}
                placeholder="••••••"
                className="w-56 text-center text-3xl font-mono tracking-[0.3em] py-3 bg-gray-950 border-2 border-yellow-400 rounded-2xl text-white outline-none focus:ring-4 focus:ring-yellow-400/50 shadow-inner mx-auto block"
              />
              {pinError && (
                <p className="text-xs font-bold text-red-400 mt-2">{pinError}</p>
              )}
              <p className="text-[11px] text-gray-500 mt-2">
                {storeLang === 'zh'
                  ? '请输入管理员提供的 6 位安全 PIN 码'
                  : storeLang === 'en'
                  ? 'Enter your assigned 6-digit store PIN'
                  : 'Ingresá el PIN asignado a tu comercio'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-yellow-400 hover:bg-yellow-300 active:bg-yellow-500 text-black font-black text-sm uppercase tracking-widest rounded-xl shadow-lg transition active:scale-95"
            >
              {t(storeLang, 'auth.loginBtn')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col pb-28">
      {/* Top Header - Re-encuadrado y alineado con precisión */}
      <header className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-md border-b border-gray-800 px-3 sm:px-4 py-2.5 flex items-center justify-between shadow-lg">
        <div className="flex flex-col justify-center min-w-0 pr-2">
          <h1 className="text-base sm:text-lg font-black text-white tracking-wider flex items-center gap-1.5 truncate">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            {t(storeLang, 'auth.title').toUpperCase()}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[11px] sm:text-xs text-gray-400 font-medium truncate">{storeName}</span>
            <span 
              className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 border transition flex-shrink-0 ${
                localDbStatus === 'synced'
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40'
                  : localDbStatus === 'offline'
                  ? 'bg-amber-950/80 text-amber-400 border-amber-500/40'
                  : 'bg-blue-950/80 text-blue-400 border-blue-500/40'
              }`}
              title="Base de datos persistente en la memoria de este dispositivo"
            >
              <Database className="w-2.5 h-2.5" />
              <span>{storeLang === 'zh' ? '本地缓存' : storeLang === 'en' ? 'Local Sync' : 'Base Local'}</span>
            </span>
          </div>
        </div>

        {/* Acciones del Header perfectamente alineadas y proporcionadas con la misma altura */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Botón PIN */}
          <button
            type="button"
            onClick={() => setChangePinModalOpen(true)}
            className="h-8 px-2 sm:px-2.5 bg-gray-800/90 hover:bg-gray-700 active:bg-gray-750 text-yellow-300 rounded-lg text-xs font-bold transition shadow-sm border border-yellow-500/30 flex items-center justify-center gap-1"
            title="Cambiar PIN de seguridad"
          >
            <Key className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
            <span>PIN</span>
          </button>

          {/* Botón Vincular TV (QR / Código) */}
          <button
            type="button"
            onClick={() => {
              setPairTvFeedback(null);
              setPairTvModalOpen(true);
            }}
            className="h-8 px-2.5 sm:px-3 bg-gray-800/90 hover:bg-gray-700 active:bg-gray-750 text-yellow-300 rounded-lg text-xs font-bold transition shadow-sm border border-yellow-500/30 flex items-center justify-center gap-1"
            title="Vincular Android TV por QR o Código"
          >
            <QrCode className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
            <span>{storeLang === 'zh' ? '绑定电视' : storeLang === 'en' ? 'Pair TV' : 'Vincular TV'}</span>
          </button>

          {/* Botón Ver TV */}
          <a
            href={tvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white rounded-lg text-xs font-black transition shadow-md border border-blue-400/40 flex items-center justify-center gap-1.5"
            title="Abrir pantalla del televisor en nueva pestaña"
          >
            <Tv className="w-3.5 h-3.5 text-blue-200 flex-shrink-0" />
            <span>{t(storeLang, 'header.openTv')}</span>
          </a>
        </div>
      </header>

      {/* Main Container (Full Responsive: compacto en móvil, expandido en tablet/desktop) */}
      <main className="flex-1 max-w-xl lg:max-w-5xl w-full mx-auto p-3 sm:p-5 flex flex-col gap-5">
        
        {/* CONTROL REMOTO DE TV (Desde el Celular) */}
        <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 border-2 border-emerald-500/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                {t(storeLang, 'remote.title')}
              </span>
              <h2 className="text-base font-black text-white">
                {storeLang === 'zh' ? '电视大屏控制中心' : storeLang === 'en' ? 'TV Screen Controller' : 'Control del Televisor'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {tvControlStatus ? (
                <span className="text-xs bg-emerald-500 text-black font-black px-2.5 py-1 rounded-full animate-bounce">
                  {tvControlStatus}
                </span>
              ) : (
                <span className={`text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow ${
                  data?.isPaused 
                    ? 'bg-amber-500 text-black animate-pulse' 
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}>
                  {data?.isPaused ? (
                    <>
                      <Pause className="w-3 h-3 fill-black" />
                      {t(storeLang, 'tv.paused')}
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-emerald-300" />
                      {storeLang === 'zh' ? '轮播中 (PLAY)' : storeLang === 'en' ? 'PLAYING' : 'EN GIRO (PLAY)'}
                    </>
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Indicador de Sincronización por Hotspot (Locales sin Wi-Fi fijo) */}
          {tvSyncInfo && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-bold border flex items-center justify-between gap-2 ${
                tvSyncInfo.connectedTvs > 0 && tvSyncInfo.tvIsUpToDate
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                  : tvSyncInfo.tvIsUpToDate
                  ? 'bg-slate-900/90 border-cyan-500/30 text-cyan-200'
                  : 'bg-amber-950/80 border-amber-500/50 text-amber-200'
              }`}
            >
              <span>
                {tvSyncInfo.connectedTvs > 0 && tvSyncInfo.tvIsUpToDate
                  ? storeLang === 'zh'
                    ? '🟢 电视已连接并完成同步（现可关闭手机热点）'
                    : storeLang === 'en'
                    ? '🟢 TV connected & synced (you may turn off Hotspot)'
                    : '🟢 TV conectado por Hotspot y sincronizado (ya podés apagar Compartir Internet)'
                  : tvSyncInfo.tvIsUpToDate
                  ? storeLang === 'zh'
                    ? '📶 电视已同步最新内容（无网自主轮播中）'
                    : storeLang === 'en'
                    ? '📶 TV up to date (running offline autonomously)'
                    : '📶 TV autónomo al día (girando sin Wi-Fi con los últimos datos)'
                  : storeLang === 'zh'
                  ? '🟡 电视有待同步的更改：请开启手机热点几秒钟以更新画面'
                  : storeLang === 'en'
                  ? '🟡 Pending changes for TV: enable Hotspot briefly to sync'
                  : '🟡 Cambios pendientes para el TV: encendé Compartir Internet unos segundos para actualizarlo'}
              </span>
              {tvSyncInfo.lastTvSyncAt && (
                <span className="text-[10px] font-mono opacity-80 whitespace-nowrap">
                  Sync TV: {new Date(tvSyncInfo.lastTvSyncAt).toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          )}

          {/* Botones de acción directa para avanzar / retroceder */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => sendTvControl('prev')}
              className="flex items-center justify-center gap-1.5 py-3 px-3 bg-gray-800 active:bg-gray-700 hover:bg-gray-750 text-white rounded-xl font-black text-sm shadow-md border border-gray-700 transition"
            >
              <SkipBack className="w-4 h-4 text-gray-300" />
              {t(storeLang, 'remote.prev')}
            </button>

            {data?.isPaused ? (
              <button
                type="button"
                onClick={() => sendTvControl('resume')}
                className="flex items-center justify-center gap-1.5 py-3 px-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 text-black rounded-xl font-black text-sm shadow-lg ring-2 ring-emerald-400/50 transition"
              >
                <Play className="w-4 h-4 fill-black" />
                {t(storeLang, 'remote.resume')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => sendTvControl('pause')}
                className="flex items-center justify-center gap-1.5 py-3 px-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 active:scale-95 text-black rounded-xl font-black text-sm shadow-lg ring-2 ring-amber-400/50 transition"
              >
                <Pause className="w-4 h-4 fill-black" />
                {t(storeLang, 'remote.pause')}
              </button>
            )}

            <button
              type="button"
              onClick={() => sendTvControl('next')}
              className="flex items-center justify-center gap-1.5 py-3 px-3 bg-emerald-600 active:bg-emerald-700 text-white rounded-xl font-black text-sm shadow-md transition"
            >
              {t(storeLang, 'remote.next')}
              <SkipForward className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Estado explicativo */}
          <div className="text-center px-1">
            {data?.isPaused ? (
              <p className="text-[11px] font-bold text-amber-300 flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-ping" />
                {storeLang === 'zh'
                  ? '电视已锁定在当前画面。点击“继续轮播”恢复自动播放。'
                  : storeLang === 'en'
                  ? 'TV is paused on this slide. Tap "Resume" to restart automatic rotation.'
                  : 'El televisor está fijo en esta pantalla. Tocá "Reanudar" para que vuelva a rotar solo.'}
              </p>
            ) : (
              <p className="text-[11px] font-medium text-emerald-300/90 flex items-center justify-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                {storeLang === 'zh'
                  ? `电视正在自动轮播，每页停留 ${data?.rotationSeconds || 20} 秒。`
                  : storeLang === 'en'
                  ? `TV is auto-rotating every ${data?.rotationSeconds || 20} seconds.`
                  : `El televisor está rotando automáticamente cada pantalla cada ${data?.rotationSeconds || (isComercio ? 20 : 60)} segundos.`}
              </p>
            )}
          </div>

          {/* Accesos rápidos a pantallas en vivo (separado según Kiosko vs Comercio) */}
          <div className="pt-2 border-t border-white/10 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              {storeLang === 'zh'
                ? '一键在电视上立即展示指定画面：'
                : storeLang === 'en'
                ? 'Jump straight to a screen on TV:'
                : isComercio
                ? 'Mostrar anuncio específico en el TV ahora:'
                : 'Mostrar sorteo o promoción ahora:'}
            </span>
            {isComercio ? (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {(data.promociones || [])
                  .filter((p) => p && p.active !== false)
                  .map((p, i) => (
                    <button
                      key={p.id || i}
                      type="button"
                      onClick={() => sendTvControl('goto', i, p.id)}
                      className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 active:bg-amber-500 active:text-black text-xs font-bold text-amber-300 rounded-lg whitespace-nowrap border border-amber-500/40 shadow-sm transition"
                    >
                      #{i + 1} {(p.titulo || 'Anuncio').slice(0, 22)}
                    </button>
                  ))}
                {data.mediosPago?.enabled && (
                  <button
                    type="button"
                    onClick={() => sendTvControl('goto', null, 'mediosPago')}
                    className="px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 active:bg-sky-500 active:text-black text-xs font-black text-sky-300 rounded-lg whitespace-nowrap border border-sky-400/50 shadow-sm transition"
                  >
                    💳 {t(storeLang, 'tab.payments')}
                  </button>
                )}
                {(!data.promociones || data.promociones.filter((p) => p && p.active !== false).length === 0) && !data.mediosPago?.enabled && (
                  <span className="text-xs text-gray-500 italic">
                    {storeLang === 'zh'
                      ? '在下方创建促销海报后即可在此一键投屏。'
                      : storeLang === 'en'
                      ? 'Create a promo below to jump to it directly from here.'
                      : 'Creá una oferta abajo para saltar directo desde acá.'}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 0, 'quinielaVespertina')}
                  className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 active:bg-emerald-600 text-xs font-bold text-gray-200 rounded-lg whitespace-nowrap border border-gray-700 shadow-sm"
                >
                  Quiniela Vesp
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 1, 'tombolaVespertina')}
                  className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 active:bg-red-600 text-xs font-bold text-gray-200 rounded-lg whitespace-nowrap border border-gray-700 shadow-sm"
                >
                  Tómbola Vesp
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 2, 'quinielaNocturna')}
                  className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 active:bg-emerald-600 text-xs font-bold text-gray-200 rounded-lg whitespace-nowrap border border-gray-700 shadow-sm"
                >
                  Quiniela Noct
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 3, 'tombolaNocturna')}
                  className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 active:bg-red-600 text-xs font-bold text-gray-200 rounded-lg whitespace-nowrap border border-gray-700 shadow-sm"
                >
                  Tómbola Noct
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 4, 'cincoDeOroSorteo')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-xs font-black text-white rounded-lg whitespace-nowrap border border-blue-400 shadow-md"
                >
                  🪙 Sorteo 5 Oro
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 5, 'cincoDeOro-')}
                  className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 active:bg-indigo-800 text-xs font-black text-yellow-300 rounded-lg whitespace-nowrap border border-indigo-400 shadow-md"
                >
                  💰 Pozos 5 Oro
                </button>
                <button
                  type="button"
                  onClick={() => sendTvControl('goto', 6, 'promo-')}
                  className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 active:bg-yellow-600 text-xs font-black text-black rounded-lg whitespace-nowrap shadow-md"
                >
                  ★ Ofertas
                </button>
                {data.mediosPago?.enabled && (
                  <button
                    type="button"
                    onClick={() => sendTvControl('goto', null, 'mediosPago')}
                    className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-xs font-black text-black rounded-lg whitespace-nowrap shadow-md"
                  >
                    💳 Medios de Pago
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Fila de Acciones Remotas del TV: Recargar y Lanzar Kiosk */}
          <div className="pt-2.5 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            {/* Botón Recargar Navegador TV */}
            <button
              type="button"
              onClick={async () => {
                const msg =
                  storeLang === 'zh'
                    ? '是否保存更改并远程刷新电视画面？'
                    : storeLang === 'en'
                    ? 'Save changes and remotely reload the TV screen?'
                    : '¿Deseas guardar los cambios y refrescar la pantalla del televisor remotamente?';
                if (confirm(msg)) {
                  await handleSave(data);
                  sendTvControl('reload');
                }
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-gray-800 hover:bg-gray-700 active:bg-cyan-600 text-cyan-300 rounded-xl text-xs font-bold transition border border-cyan-500/30 shadow-sm"
              title="Guardar y refrescar el televisor remotamente"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{storeLang === 'zh' ? '保存并刷新电视' : storeLang === 'en' ? 'Save & Reload TV' : 'Guardar y Recargar TV'}</span>
            </button>

            {/* Botón Desvincular Android TV (Volver al QR) */}
            <button
              type="button"
              onClick={() => handleUnpairTv()}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-red-950/70 hover:bg-red-900/80 active:scale-95 text-red-200 rounded-xl text-xs font-black transition border border-red-500/40 shadow-sm"
              title="Desvincular la pantalla Android TV para volver al código QR"
            >
              <Unlink className="w-3.5 h-3.5 text-red-400" />
              <span>{storeLang === 'zh' ? '解绑电视 (二维码)' : storeLang === 'en' ? 'Unpair TV (QR)' : 'Desvincular TV (QR)'}</span>
            </button>
          </div>
        </section>

        {/* SINCRONIZACIÓN DE RESULTADOS OFICIALES (Exclusivo Modo Kiosko) */}
        {!isComercio && (
        <section className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-blue-600/40 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                Sorteos Oficiales
              </span>
              <h2 className="text-base font-black text-white">RESULTADOS OFICIALES EN VIVO</h2>
            </div>

            <button
              onClick={handleSyncLaBanca}
              disabled={syncing}
              className="py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black tracking-wider flex items-center gap-2 shadow-lg transition active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Consultando...' : 'SINCRONIZAR AHORA'}
            </button>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            Consulta los resultados oficiales. 
            <span className="text-yellow-300 font-semibold ml-1">
              Si los primeros 10 resultados coinciden con lo anterior, no se reenvía a la TV.
            </span>
          </p>

          {/* Sync Feedback Message */}
          {syncFeedback && (
            <div className={`p-3 rounded-xl text-xs font-medium border flex flex-col gap-1.5 ${
              syncFeedback.updated
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                : syncFeedback.hasError
                ? 'bg-red-950/70 border-red-500/50 text-red-200'
                : 'bg-amber-950/70 border-amber-500/50 text-amber-200'
            }`}>
              <div className="flex items-center gap-2 font-bold text-sm">
                {syncFeedback.updated ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>{syncFeedback.message || '¡Nuevos resultados detectados y emitidos al TV!'}</span>
                  </>
                ) : syncFeedback.hasError ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span>{syncFeedback.message}</span>
                  </>
                ) : (
                  <>
                    <Info className="w-4 h-4 text-amber-400" />
                    <span>{syncFeedback.message || 'Resultados verificados: coinciden con la pantalla'}</span>
                  </>
                )}
              </div>
              {syncFeedback.details && Object.keys(syncFeedback.details).length > 0 && (
                <ul className="list-disc list-inside space-y-0.5 opacity-90 pl-1 text-[11px]">
                  {Object.entries(syncFeedback.details).map(([k, msg]) => (
                    <li key={k}><strong className="capitalize">{k}:</strong> {msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
        )}

        {/* Section Navigation Tabs (Filtra juegos automáticamente cuando es Comercio General) */}
        <nav className="flex overflow-x-auto gap-2 py-1 no-scrollbar select-none">
          {(isComercio
            ? [
                { id: 'kiosko', label: `📢 ${t(storeLang, 'tab.promos')} • ${storeName}`, color: 'border-amber-500 text-amber-400' },
                { id: 'pagos', label: `💳 ${t(storeLang, 'tab.payments')}`, color: 'border-sky-500 text-sky-400' },
                { id: 'config', label: `⚙️ ${t(storeLang, 'tab.settings')}`, color: 'border-yellow-500 text-yellow-400' }
              ]
            : [
                { id: 'quinielaVesp', label: 'Quiniela Vesp.', color: 'border-emerald-500 text-emerald-400' },
                { id: 'tombolaVesp', label: 'Tómbola Vesp.', color: 'border-red-500 text-red-400' },
                { id: 'quinielaNoct', label: 'Quiniela Noct.', color: 'border-emerald-500 text-emerald-400' },
                { id: 'tombolaNoct', label: 'Tómbola Noct.', color: 'border-red-500 text-red-400' },
                { id: 'cincoDeOro', label: '5 de Oro', color: 'border-blue-500 text-blue-400' },
                { id: 'kiosko', label: `🛍️ ${storeName}`, color: 'border-amber-500 text-amber-400' },
                { id: 'pagos', label: '💳 Medios de Pago', color: 'border-sky-500 text-sky-400' },
                { id: 'config', label: 'Ajustes TV', color: 'border-yellow-500 text-yellow-400' }
              ]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                activeTab === tab.id
                  ? `bg-gray-800 ${tab.color} shadow-md`
                  : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* TAB 1: QUINIELA VESPERTINA */}
        {activeTab === 'quinielaVesp' && (
          <div className="bg-gray-900 border border-emerald-900/40 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-black text-emerald-400 uppercase tracking-wide">
                  Quiniela Vespertina
                </h2>
                <p className="text-xs text-gray-400">
                  Fecha del sorteo: <strong className="text-white">{data.quinielaVespertina?.fecha || 'Pendiente'}</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setPasteTarget('quinielaVespertina');
                  setPasteModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-emerald-300 rounded-lg transition"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Pegar Lista
              </button>
            </div>

            <button
              onClick={() => generateTombolaFromQuiniela('quinielaVespertina', 'tombolaVespertina')}
              className="w-full py-2 px-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-xl text-xs font-black tracking-wider flex items-center justify-center gap-2 shadow-md transition"
            >
              <Sparkles className="w-4 h-4" />
              COPIAR Y ORDENAR A TÓMBOLA VESPERTINA
            </button>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {Array.from({ length: 20 }, (_, i) => {
                const pos = String(i + 1).padStart(2, '0');
                const val = data.quinielaVespertina?.numeros?.[i] || '';
                const key = `quinielaVespertina-${i}`;
                return (
                  <div key={pos} className="flex items-center gap-2 bg-gray-950/60 p-1.5 rounded-lg border border-gray-800">
                    <span className="text-xs font-bold text-emerald-400 w-6 text-right font-mono">{pos}</span>
                    <input
                      ref={(el) => (inputsRef.current[key] = el)}
                      type="tel"
                      pattern="[0-9]*"
                      maxLength={3}
                      value={val}
                      onChange={(e) => handleNumberChange('quinielaVespertina', i, e.target.value, 3)}
                      placeholder="---"
                      className="w-full bg-gray-900 text-white font-mono font-bold text-center py-1.5 px-2 rounded border border-gray-700 text-base focus:border-emerald-400 focus:bg-gray-800 outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: TÓMBOLA VESPERTINA */}
        {activeTab === 'tombolaVesp' && (
          <div className="bg-gray-900 border border-red-900/40 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-black text-red-400 uppercase tracking-wide">
                  Tómbola Vespertina
                </h2>
                <p className="text-xs text-gray-400">
                  Fecha del sorteo: <strong className="text-white">{data.tombolaVespertina?.fecha || 'Pendiente'}</strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => sortTombola('tombolaVespertina')}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-yellow-400 rounded-lg transition"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Ordenar
                </button>
                <button
                  onClick={() => {
                    setPasteTarget('tombolaVespertina');
                    setPasteModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-red-300 rounded-lg transition"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Pegar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {Array.from({ length: 20 }, (_, i) => {
                const val = data.tombolaVespertina?.numeros?.[i] || '';
                const key = `tombolaVespertina-${i}`;
                return (
                  <div key={i} className="flex flex-col items-center bg-gray-950/60 p-2 rounded-xl border border-gray-800">
                    <span className="text-[10px] font-bold text-gray-400 mb-1">#{i + 1}</span>
                    <input
                      ref={(el) => (inputsRef.current[key] = el)}
                      type="tel"
                      pattern="[0-9]*"
                      maxLength={2}
                      value={val}
                      onChange={(e) => handleNumberChange('tombolaVespertina', i, e.target.value, 2)}
                      placeholder="--"
                      className="w-full bg-gray-900 text-cyan-300 font-mono font-black text-center py-2 px-1 rounded-lg border border-gray-700 text-lg focus:border-red-400 focus:bg-gray-800 outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: QUINIELA NOCTURNA */}
        {activeTab === 'quinielaNoct' && (
          <div className="bg-gray-900 border border-emerald-900/40 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-black text-emerald-400 uppercase tracking-wide">
                  Quiniela Nocturna
                </h2>
                <p className="text-xs text-gray-400">
                  Fecha del sorteo: <strong className="text-white">{data.quinielaNocturna?.fecha || 'Pendiente'}</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setPasteTarget('quinielaNocturna');
                  setPasteModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-emerald-300 rounded-lg transition"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Pegar Lista
              </button>
            </div>

            <button
              onClick={() => generateTombolaFromQuiniela('quinielaNocturna', 'tombolaNocturna')}
              className="w-full py-2 px-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-xl text-xs font-black tracking-wider flex items-center justify-center gap-2 shadow-md transition"
            >
              <Sparkles className="w-4 h-4" />
              COPIAR Y ORDENAR A TÓMBOLA NOCTURNA
            </button>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {Array.from({ length: 20 }, (_, i) => {
                const pos = String(i + 1).padStart(2, '0');
                const val = data.quinielaNocturna?.numeros?.[i] || '';
                const key = `quinielaNocturna-${i}`;
                return (
                  <div key={pos} className="flex items-center gap-2 bg-gray-950/60 p-1.5 rounded-lg border border-gray-800">
                    <span className="text-xs font-bold text-emerald-400 w-6 text-right font-mono">{pos}</span>
                    <input
                      ref={(el) => (inputsRef.current[key] = el)}
                      type="tel"
                      pattern="[0-9]*"
                      maxLength={3}
                      value={val}
                      onChange={(e) => handleNumberChange('quinielaNocturna', i, e.target.value, 3)}
                      placeholder="---"
                      className="w-full bg-gray-900 text-white font-mono font-bold text-center py-1.5 px-2 rounded border border-gray-700 text-base focus:border-emerald-400 focus:bg-gray-800 outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: TÓMBOLA NOCTURNA */}
        {activeTab === 'tombolaNoct' && (
          <div className="bg-gray-900 border border-red-900/40 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-black text-red-400 uppercase tracking-wide">
                  Tómbola Nocturna
                </h2>
                <p className="text-xs text-gray-400">
                  Fecha del sorteo: <strong className="text-white">{data.tombolaNocturna?.fecha || 'Pendiente'}</strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => sortTombola('tombolaNocturna')}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-yellow-400 rounded-lg transition"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Ordenar
                </button>
                <button
                  onClick={() => {
                    setPasteTarget('tombolaNocturna');
                    setPasteModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-red-300 rounded-lg transition"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Pegar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {Array.from({ length: 20 }, (_, i) => {
                const val = data.tombolaNocturna?.numeros?.[i] || '';
                const key = `tombolaNocturna-${i}`;
                return (
                  <div key={i} className="flex flex-col items-center bg-gray-950/60 p-2 rounded-xl border border-gray-800">
                    <span className="text-[10px] font-bold text-gray-400 mb-1">#{i + 1}</span>
                    <input
                      ref={(el) => (inputsRef.current[key] = el)}
                      type="tel"
                      pattern="[0-9]*"
                      maxLength={2}
                      value={val}
                      onChange={(e) => handleNumberChange('tombolaNocturna', i, e.target.value, 2)}
                      placeholder="--"
                      className="w-full bg-gray-900 text-cyan-300 font-mono font-black text-center py-2 px-1 rounded-lg border border-gray-700 text-lg focus:border-red-400 focus:bg-gray-800 outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: 5 DE ORO */}
        {activeTab === 'cincoDeOro' && (
          <div className="bg-gray-900 border border-blue-900/40 rounded-2xl p-4 flex flex-col gap-6 shadow-xl">
            <div className="border-b border-gray-800 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-blue-400 uppercase tracking-wide flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  5 de Oro - Sorteo Oficial y Pozos
                </h2>
                <p className="text-xs text-gray-400">
                  Resultados del sorteo (Miércoles y Domingos) con bolillas doradas y pozos acumulados
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-gray-400">Fecha Sorteo:</span>
                <input
                  type="text"
                  value={data.cincoDeOro?.fecha || '18/11/26'}
                  onChange={(e) => {
                    setData({
                      ...data,
                      cincoDeOro: {
                        ...data.cincoDeOro,
                        fecha: e.target.value
                      }
                    });
                  }}
                  placeholder="DD/MM/AA"
                  maxLength={10}
                  className="w-24 bg-gray-950 text-yellow-300 font-mono font-bold text-xs text-center py-1 px-2 rounded-lg border border-gray-700 focus:border-yellow-400 outline-none"
                />
              </div>
            </div>

            {/* SECCIÓN 1: RESULTADOS DEL POZO DE ORO */}
            <div className="bg-gray-950/70 p-4 rounded-xl border border-blue-800/40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-[0_0_6px_#facc15]" />
                  <span className="text-xs font-black text-yellow-300 uppercase tracking-wider">
                    POZO DE ORO (5 Bolillas + Extra)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-400">Estado:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setData({
                        ...data,
                        cincoDeOro: {
                          ...data.cincoDeOro,
                          aciertosOro: Number(data.cincoDeOro?.aciertosOro) === 0 ? 1 : 0
                        }
                      });
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase transition border ${
                      Number(data.cincoDeOro?.aciertosOro) === 0
                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300'
                        : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    }`}
                  >
                    {Number(data.cincoDeOro?.aciertosOro) === 0 ? '¡ VACANTE !' : `${data.cincoDeOro?.aciertosOro || 1} ACIERTO/S`}
                  </button>
                </div>
              </div>

              {/* Bolillas de Oro (5 Casillas Proporcionales) */}
              <div className="flex flex-col items-center gap-2.5 py-1">
                <div className="grid grid-cols-5 gap-2 w-full max-w-[340px]">
                  {Array.from({ length: 5 }, (_, i) => {
                    const val = data.cincoDeOro?.numerosOro?.[i] || '';
                    const key = `c5oro-numerosOro-${i}`;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-gray-400 mb-1">#{i + 1}</span>
                        <input
                          ref={(el) => (inputsRef.current[key] = el)}
                          type="tel"
                          pattern="[0-9]*"
                          maxLength={2}
                          value={val}
                          onChange={(e) => handleCincoDeOroNumberChange('numerosOro', i, e.target.value)}
                          placeholder="--"
                          className="w-full h-12 bg-gray-900 text-yellow-300 font-mono font-black text-xl text-center rounded-xl border border-yellow-500/50 focus:border-yellow-400 focus:bg-gray-800 outline-none shadow-md"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Bolilla Extra destacada en su fila */}
                <div className="flex items-center justify-center gap-3 pt-2.5 border-t border-white/10 w-full max-w-[340px]">
                  <span className="text-xs font-black text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                    BOLILLA EXTRA:
                  </span>
                  <input
                    ref={(el) => (inputsRef.current['c5oro-bolillaExtra'] = el)}
                    type="tel"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={data.cincoDeOro?.bolillaExtra || ''}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 2);
                      setData({
                        ...data,
                        cincoDeOro: {
                          ...data.cincoDeOro,
                          bolillaExtra: clean
                        }
                      });
                    }}
                    placeholder="--"
                    className="w-14 h-12 bg-gray-900 text-orange-400 font-mono font-black text-xl text-center rounded-xl border-2 border-orange-500 focus:border-orange-400 focus:bg-gray-800 outline-none shadow-[0_0_12px_rgba(251,146,60,0.3)]"
                  />
                </div>
              </div>
            </div>

            {/* SECCIÓN 2: RESULTADOS DEL POZO REVANCHA */}
            <div className="bg-gray-950/70 p-4 rounded-xl border border-blue-800/40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_#f59e0b]" />
                  <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    POZO REVANCHA (5 Bolillas)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-400">Estado:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setData({
                        ...data,
                        cincoDeOro: {
                          ...data.cincoDeOro,
                          aciertosRevancha: Number(data.cincoDeOro?.aciertosRevancha) === 0 ? 1 : 0
                        }
                      });
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase transition border ${
                      Number(data.cincoDeOro?.aciertosRevancha) === 0
                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300'
                        : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    }`}
                  >
                    {Number(data.cincoDeOro?.aciertosRevancha) === 0 ? '¡ VACANTE !' : `${data.cincoDeOro?.aciertosRevancha || 1} ACIERTO/S`}
                  </button>
                </div>
              </div>

              {/* 5 Bolillas Revancha (5 Casillas Proporcionales) */}
              <div className="flex items-center justify-center py-1">
                <div className="grid grid-cols-5 gap-2 w-full max-w-[340px]">
                  {Array.from({ length: 5 }, (_, i) => {
                    const val = data.cincoDeOro?.numerosRevancha?.[i] || '';
                    const key = `c5oro-numerosRevancha-${i}`;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-gray-400 mb-1">#{i + 1}</span>
                        <input
                          ref={(el) => (inputsRef.current[key] = el)}
                          type="tel"
                          pattern="[0-9]*"
                          maxLength={2}
                          value={val}
                          onChange={(e) => handleCincoDeOroNumberChange('numerosRevancha', i, e.target.value)}
                          placeholder="--"
                          className="w-full h-12 bg-gray-900 text-yellow-300 font-mono font-black text-xl text-center rounded-xl border border-yellow-500/50 focus:border-yellow-400 focus:bg-gray-800 outline-none shadow-md"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SECCIÓN VISTA PREVIA DE LAS BOLILLAS DORADAS */}
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 p-4 rounded-xl border border-blue-400/40 flex flex-col gap-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-yellow-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                  Vista Previa TV: Bolillas Doradas
                </span>
                <span className="text-[11px] font-bold text-white/80">
                  {data.cincoDeOro?.fecha || '18/11/26'}
                </span>
              </div>

              {/* Oro */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-gray-300 uppercase">Pozo de Oro:</span>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {(data.cincoDeOro?.numerosOro || ['16', '21', '26', '41', '42']).map((num, idx) => (
                    <div key={idx} className="lottery-ball-gold w-10 h-10 sm:w-11 sm:h-11 text-base sm:text-lg font-mono font-black text-black flex items-center justify-center flex-shrink-0 shadow-md">
                      {num || '--'}
                    </div>
                  ))}
                  <span className="text-yellow-300 font-black text-lg px-0.5">+</span>
                  <div className="lottery-ball-gold-extra w-10 h-10 sm:w-11 sm:h-11 text-base sm:text-lg font-mono font-black text-black flex items-center justify-center flex-shrink-0 shadow-md">
                    {data.cincoDeOro?.bolillaExtra || '--'}
                  </div>
                </div>
              </div>

              {/* Revancha */}
              <div className="flex flex-col gap-1 border-t border-white/10 pt-2">
                <span className="text-[10px] font-bold text-gray-300 uppercase">Pozo Revancha:</span>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {(data.cincoDeOro?.numerosRevancha || ['03', '06', '33', '35', '39']).map((num, idx) => (
                    <div key={idx} className="lottery-ball-gold w-10 h-10 sm:w-11 sm:h-11 text-base sm:text-lg font-mono font-black text-black flex items-center justify-center flex-shrink-0 shadow-md">
                      {num || '--'}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SECCIÓN 3: POZOS ESTIMADOS PRÓXIMO SORTEO */}
            <div className="flex flex-col gap-4 border-t border-gray-800 pt-4">
              <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider">
                Pozos Estimados y Próximo Sorteo
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                    Pozo de Oro ($)
                  </label>
                  <input
                    type="text"
                    value={data.cincoDeOro?.pozoOro || ''}
                    onChange={(e) => {
                      setData({
                        ...data,
                        cincoDeOro: {
                          ...data.cincoDeOro,
                          pozoOro: formatCurrency(e.target.value)
                        }
                      });
                    }}
                    placeholder="$ 17.400.000"
                    className="w-full bg-gray-950 text-white font-mono font-black text-xl py-2.5 px-3 rounded-xl border border-gray-700 focus:border-blue-400 outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                    Pozo Revancha ($)
                  </label>
                  <input
                    type="text"
                    value={data.cincoDeOro?.pozoRevancha || ''}
                    onChange={(e) => {
                      setData({
                        ...data,
                        cincoDeOro: {
                          ...data.cincoDeOro,
                          pozoRevancha: formatCurrency(e.target.value)
                        }
                      });
                    }}
                    placeholder="$ 26.600.000"
                    className="w-full bg-gray-950 text-white font-mono font-black text-xl py-2.5 px-3 rounded-xl border border-gray-700 focus:border-blue-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Leyenda Próximo Sorteo (Miércoles / Domingo)
                </label>
                <input
                  type="text"
                  value={data.cincoDeOro?.proximoSorteo || ''}
                  onChange={(e) => {
                    setData({
                      ...data,
                      cincoDeOro: {
                        ...data.cincoDeOro,
                        proximoSorteo: e.target.value
                      }
                    });
                  }}
                  placeholder="Ej: Domingo 22, Miércoles 25, Lunes 23"
                  className="w-full bg-gray-950 text-white font-bold text-base py-2 px-3 rounded-xl border border-gray-700 focus:border-blue-400 outline-none"
                />
              </div>

              {/* Selector de Color / Fondo del 5 de Oro */}
              <div className="flex flex-col gap-2.5 bg-gray-950/80 p-4 rounded-xl border border-gray-800 mt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-yellow-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    Color de Fondo del 5 de Oro
                  </label>
                  <span className="text-[11px] text-gray-300 font-bold capitalize">
                    {(data.cincoDeOro?.tema || 'blue') === 'blue' ? 'Azul Oficial' :
                     (data.cincoDeOro?.tema || 'blue') === 'gold' ? 'Dorado Millonario' :
                     (data.cincoDeOro?.tema || 'blue') === 'purple' ? 'Púrpura Fortuna' :
                     (data.cincoDeOro?.tema || 'blue') === 'emerald' ? 'Verde Esmeralda' :
                     (data.cincoDeOro?.tema || 'blue') === 'ruby' ? 'Rojo Rubí' : 'Noche Profunda'}
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                  {[
                    { id: 'blue', label: 'Azul Oficial', bg: 'bg-gradient-to-b from-[#001ae6] to-[#00086b]' },
                    { id: 'gold', label: 'Dorado', bg: 'bg-gradient-to-b from-[#d97706] to-[#78350f]' },
                    { id: 'purple', label: 'Púrpura', bg: 'bg-gradient-to-b from-[#6b21a8] to-[#3b0764]' },
                    { id: 'emerald', label: 'Verde', bg: 'bg-gradient-to-b from-[#047857] to-[#064e3b]' },
                    { id: 'ruby', label: 'Rojo Rubí', bg: 'bg-gradient-to-b from-[#b91c1c] to-[#450a0a]' },
                    { id: 'dark', label: 'Noche', bg: 'bg-gradient-to-b from-[#1e293b] to-[#020617]' }
                  ].map((th) => {
                    const isSelected = (data.cincoDeOro?.tema || 'blue') === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={async () => {
                          const updated = {
                            ...data,
                            cincoDeOro: {
                              ...data.cincoDeOro,
                              tema: th.id
                            }
                          };
                          setData(updated);
                          await handleSave(updated);
                        }}
                        className={`relative flex flex-col items-center justify-center py-3 px-1 rounded-xl border-2 transition-all shadow-md ${th.bg} ${
                          isSelected
                            ? 'border-yellow-400 ring-2 ring-yellow-400/50 scale-105 shadow-yellow-500/20'
                            : 'border-white/20 hover:border-white/50 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-1 right-1 bg-yellow-400 text-black rounded-full p-0.5 shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                        <span className="text-[11px] font-black text-white drop-shadow tracking-tight">
                          {th.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Mini Vista Previa en Vivo */}
                <div 
                  className="w-full p-3.5 rounded-xl border border-white/20 text-center shadow-lg transition-all duration-300 mt-1"
                  style={{ 
                    background: 
                      (data.cincoDeOro?.tema === 'gold') ? 'linear-gradient(180deg, #d97706, #78350f)' :
                      (data.cincoDeOro?.tema === 'purple') ? 'linear-gradient(180deg, #6b21a8, #3b0764)' :
                      (data.cincoDeOro?.tema === 'emerald') ? 'linear-gradient(180deg, #047857, #064e3b)' :
                      (data.cincoDeOro?.tema === 'ruby') ? 'linear-gradient(180deg, #b91c1c, #450a0a)' :
                      (data.cincoDeOro?.tema === 'dark') ? 'linear-gradient(180deg, #0f172a, #020617)' :
                      'linear-gradient(180deg, #001ae6, #00086b)'
                  }}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest text-yellow-300 block mb-0.5">
                    VISTA PREVIA DE LOS POZOS EN EL TV
                  </span>
                  <span className="text-base sm:text-lg font-black text-white block drop-shadow">
                    POZO DE ORO: {data.cincoDeOro?.pozoOro || '$ 16.500.000'} | REVANCHA: {data.cincoDeOro?.pozoRevancha || '$ 5.500.000'}
                  </span>
                  <span className="text-xs font-black text-yellow-300 block mt-1.5 bg-blue-950/90 py-1 px-3 rounded-lg border border-yellow-400 shadow">
                    PRÓXIMO: {data.cincoDeOro?.proximoSorteo || 'Próximo Sorteo'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PUBLICIDAD Y OFERTAS DEL COMERCIO (Con Vista Previa 16:9 en Vivo y Motivos Estacionales) */}
        {activeTab === 'kiosko' && (
          <div className="bg-gray-900 border border-amber-900/40 rounded-2xl p-4 sm:p-5 flex flex-col gap-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3.5">
              <div>
                <h2 className="text-base sm:text-lg font-black text-amber-400 uppercase tracking-wide flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-400" />
                  {storeName}
                </h2>
                <p className="text-xs text-gray-400">
                  {storeLang === 'zh'
                    ? '16:9 实时预览数字标牌海报工坊（支持 2027 羊年春节主题）'
                    : storeLang === 'en'
                    ? '16:9 live digital signage studio for your TV'
                    : 'Estudio de cartelería digital con vista previa real 16:9 para el televisor'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openNewPromoModal()}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 active:scale-95 text-black font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                {t(storeLang, 'promo.newBtn')}
              </button>
            </div>

            {/* Barra de Motivos Rápidos (1-Clic: Navidad, Liquidación, Halloween, Black Promo, Menú) */}
            <div className="bg-gray-950/70 border border-gray-800 rounded-xl p-3 flex flex-col gap-2">
              <span className="text-[11px] font-black text-yellow-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                {t(storeLang, 'promo.templatesTitle')}
              </span>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                {activeQuickTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => openNewPromoModal(tpl)}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 active:scale-95 text-xs font-bold text-white rounded-xl border border-gray-700 hover:border-amber-400/60 whitespace-nowrap transition shadow-sm"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {(!data.promociones || data.promociones.length === 0) ? (
              <div className="p-8 text-center bg-gray-950/60 rounded-xl border border-dashed border-gray-800 flex flex-col items-center gap-3">
                <Flame className="w-10 h-10 text-amber-500 mx-auto opacity-60" />
                <div>
                  <p className="text-sm font-bold text-gray-300">Todavía no hay anuncios creados</p>
                  <p className="text-xs text-gray-500 mt-1">Elegí una plantilla arriba o presioná "Nuevo Anuncio" para diseñarlo con vista previa.</p>
                </div>
                <button
                  type="button"
                  onClick={() => openNewPromoModal()}
                  className="mt-1 flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-black font-black text-xs rounded-xl shadow"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Crear Primer Anuncio
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {data.promociones.map((promo, idx) => (
                  <div key={promo.id || idx} className="bg-gray-950/80 border border-gray-800 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-md">
                    {/* Header of each promo item */}
                    <div className="flex items-center justify-between gap-2 border-b border-gray-800/80 pb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black uppercase text-gray-200 truncate">
                          {promo.titulo || 'Anuncio'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditPromoModal(idx)}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-amber-400 border border-amber-500/30 rounded-lg text-[11px] font-bold transition"
                        >
                          {storeLang === 'zh' ? '✏️ 编辑设计' : storeLang === 'en' ? '✏️ Design' : '✏️ Diseñar'}
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const newActive = promo.active === false ? true : false;
                            const list = [...(data.promociones || [])];
                            list[idx] = { ...list[idx], active: newActive };
                            const updated = { ...data, promociones: list };
                            setData(updated);
                            await handleSave(updated);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                            promo.active !== false
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          }`}
                        >
                          {promo.active !== false
                            ? t(storeLang, 'promo.active')
                            : t(storeLang, 'promo.hidden')}
                        </button>

                        <button
                          type="button"
                          onClick={() => removePromoSlide(idx)}
                          className="p-1.5 bg-red-950/50 hover:bg-red-900/70 text-red-400 rounded-lg transition"
                          title="Eliminar oferta"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* VISTA PREVIA REAL 16:9 DEL TELEVISOR */}
                    <div
                      onClick={() => openEditPromoModal(idx)}
                      className="cursor-pointer group relative"
                      title="Tocá para abrir el editor completo con vista previa"
                    >
                      <PromoLivePreview
                        promo={promo}
                        storeName={storeName}
                        storeType={storeType}
                        language={storeLang}
                        className={promo.active === false ? 'opacity-50 grayscale' : ''}
                      />
                      <span className="opacity-0 group-hover:opacity-100 transition absolute bottom-2 right-2 bg-black/80 text-yellow-300 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-yellow-400/40">
                         {storeLang === 'zh' ? '点击编辑海报设计' : storeLang === 'en' ? 'Tap to edit design' : 'Tocá para editar diseño'}
                      </span>
                    </div>

                    {/* Controles rápidos en tarjeta */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          {t(storeLang, 'promo.modelLabel')}
                        </label>
                        <select
                          value={promo.modelo || 'inclinado'}
                          onChange={(e) => updatePromoSlide(idx, 'modelo', e.target.value)}
                          className="w-full bg-gray-900 text-white text-xs font-bold py-1.5 px-2 rounded-lg border border-gray-700 focus:border-amber-400 outline-none"
                        >
                          {PROMO_MODELS.map((m) => {
                            const zhModelTitles = {
                              inclinado: '⚡ 醒目斜切',
                              clasico: '🏷️ 经典居中',
                              dividido: '📦 左右双栏',
                              urgencia: '🚨 限时清仓',
                              vitrina: '💎 精品橱窗',
                              lista: '📋 价目菜单'
                            };
                            return (
                              <option key={m.id} value={m.id}>
                                {storeLang === 'zh' && zhModelTitles[m.id] ? zhModelTitles[m.id] : m.title}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          {t(storeLang, 'promo.themeLabel')}
                        </label>
                        <select
                          value={promo.tema || 'orange'}
                          onChange={(e) => updatePromoSlide(idx, 'tema', e.target.value)}
                          className="w-full bg-gray-900 text-white text-xs font-bold py-1.5 px-2 rounded-lg border border-gray-700 focus:border-amber-400 outline-none"
                        >
                          {PROMO_THEMES.filter((th) => !th.langOnly || th.langOnly === storeLang).map((th) => {
                            const loc = getLocalizedThemeText(th.id, storeLang);
                            return (
                              <option key={th.id} value={th.id}>
                                {storeLang === 'zh' ? (loc.label || th.label) : `${th.label} — ${th.fullName}`}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          {t(storeLang, 'promo.titleLabel')}
                        </label>
                        <input
                          type="text"
                          value={promo.titulo || ''}
                          onChange={(e) => updatePromoSlide(idx, 'titulo', e.target.value)}
                          className="w-full bg-gray-900 text-white font-extrabold text-xs sm:text-sm py-1.5 px-2.5 rounded-lg border border-gray-700 focus:border-amber-400 outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          {t(storeLang, 'promo.priceLabel')}
                        </label>
                        <input
                          type="text"
                          value={promo.precio || ''}
                          onChange={(e) => updatePromoSlide(idx, 'precio', e.target.value)}
                          className="w-full bg-gray-900 text-yellow-300 font-mono font-black text-sm py-1.5 px-2.5 rounded-lg border border-gray-700 focus:border-amber-400 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB MEDIOS DE PAGO PERSONALIZABLE (Mercado Pago, Débito, OCA, Visa, Mastercard, BROU, etc.) */}
        {activeTab === 'pagos' && (() => {
          const mediosCfg = {
            ...activePaymentDefaults,
            ...(data.mediosPago || {}),
            metodos: {
              ...activePaymentDefaults.metodos,
              ...(data.mediosPago?.metodos || {})
            }
          };

          const updateMedios = (patch, { autoEnable = true } = {}) => {
            const next = {
              ...mediosCfg,
              ...(autoEnable && patch.enabled === undefined ? { enabled: true } : {}),
              ...patch,
              metodos: {
                ...mediosCfg.metodos,
                ...(patch.metodos || {})
              }
            };
            const updatedData = { ...data, mediosPago: next };
            setData(updatedData);
            return updatedData;
          };

          return (
            <div className="bg-gray-900 border border-sky-800/50 rounded-2xl p-4 sm:p-5 flex flex-col gap-5 shadow-xl">
              {/* Header + Interruptor Principal + Botón Mostrar Ahora */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3.5">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-sky-400 uppercase tracking-wide flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-sky-400" />
                    {t(storeLang, 'pay.enableTitle')}
                  </h2>
                  <p className="text-xs text-gray-400">
                    {t(storeLang, 'pay.enableSub')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = updateMedios({ enabled: !mediosCfg.enabled }, { autoEnable: false });
                      await handleSave(updated);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-lg border flex items-center gap-2 ${
                      mediosCfg.enabled
                        ? 'bg-emerald-500 text-black border-emerald-300'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    <span>{mediosCfg.enabled ? '🟢 Activa en Rotación' : '⚪ Inactiva (Activar)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const updated = updateMedios({ enabled: true }, { autoEnable: true });
                      await handleSave(updated);
                      setTimeout(() => sendTvControl('goto', null, 'mediosPago'), 180);
                    }}
                    className="px-4 py-2.5 bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 active:scale-95 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center gap-1.5"
                  >
                    <Tv className="w-4 h-4" />
                    <span>{t(storeLang, 'pay.saveShow')}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Vista Previa 16:9 en Vivo */}
                <div className="lg:col-span-6 lg:order-2 lg:sticky lg:top-20 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-sky-300 uppercase tracking-wider">
                      Vista Previa en Vivo del TV (16:9)
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">Logos Vectoriales HD</span>
                  </div>
                  <PaymentLivePreview mediosPago={mediosCfg} storeName={storeName} language={storeLang} />
                </div>

                {/* Controles de Personalización */}
                <div className="lg:col-span-6 lg:order-1 flex flex-col gap-4">
                  {/* Destacar Banner Mercado Pago (solo Español / Uruguay) */}
                  {storeLang === 'es' && (
                  <div
                    onClick={() => updateMedios({ destacarMercadoPago: !mediosCfg.destacarMercadoPago })}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition flex items-center justify-between gap-3 ${
                      mediosCfg.destacarMercadoPago
                        ? 'bg-sky-950/60 border-sky-400 shadow-md'
                        : 'bg-gray-950/60 border-gray-800 opacity-75'
                    }`}
                  >
                    <div>
                      <span className="text-xs sm:text-sm font-black text-white block">
                        💙 Destacar Banner Gigante de Mercado Pago (QR & Sin Contacto)
                      </span>
                      <span className="text-[11px] text-gray-300">
                        Ideal para incentivar pagos rápidos escaneando QR en mostrador
                      </span>
                    </div>
                    <div className={`w-10 h-6 rounded-full p-0.5 transition flex-shrink-0 ${mediosCfg.destacarMercadoPago ? 'bg-sky-400' : 'bg-gray-700'}`}>
                      <div className={`w-5 h-5 rounded-full bg-white transition transform ${mediosCfg.destacarMercadoPago ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                  </div>
                  )}

                  {/* Selección de Logos / Empresas Aceptadas */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-black text-yellow-400 uppercase tracking-wider">
                      {t(storeLang, 'pay.methodsTitle')}:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {activePaymentCatalog.map((item) => {
                        const checked = Boolean(mediosCfg.metodos[item.id]);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              updateMedios({
                                metodos: { [item.id]: !checked }
                              })
                            }
                            className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                              checked
                                ? 'bg-sky-950/50 border-sky-400 text-white shadow'
                                : 'bg-gray-950/50 border-gray-800 text-gray-400 hover:border-gray-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-extrabold block truncate">{item.label}</span>
                              <span className="text-[10px] text-sky-300/80 block">{item.badge}</span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${
                                checked ? 'bg-sky-400 text-black' : 'bg-gray-800'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tema de Color */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                      Estilo Visual del Fondo
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PAYMENT_THEMES.map((th) => {
                        const isSel = mediosCfg.tema === th.id;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => updateMedios({ tema: th.id })}
                            className={`py-2 px-3 rounded-xl border-2 text-xs font-black text-white bg-gradient-to-r ${th.gradient} ${
                              isSel ? 'border-yellow-400 scale-[1.02] shadow-lg' : 'border-white/20 opacity-75'
                            }`}
                          >
                            {th.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Textos Personalizables */}
                  <div className="flex flex-col gap-2.5 bg-gray-950/60 p-3.5 rounded-xl border border-gray-800">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                        Título Principal
                      </label>
                      <input
                        type="text"
                        value={mediosCfg.titulo}
                        onChange={(e) => updateMedios({ titulo: e.target.value })}
                        className="w-full bg-gray-900 text-white font-bold text-xs sm:text-sm py-2 px-3 rounded-lg border border-gray-700 focus:border-sky-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                        Subtítulo
                      </label>
                      <input
                        type="text"
                        value={mediosCfg.subtitulo}
                        onChange={(e) => updateMedios({ subtitulo: e.target.value })}
                        className="w-full bg-gray-900 text-gray-200 text-xs py-2 px-3 rounded-lg border border-gray-700 focus:border-sky-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                        Nota al Pie
                      </label>
                      <input
                        type="text"
                        value={mediosCfg.notaPie}
                        onChange={(e) => updateMedios({ notaPie: e.target.value })}
                        className="w-full bg-gray-900 text-yellow-300 text-xs py-2 px-3 rounded-lg border border-gray-700 focus:border-sky-400 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 7: CONFIGURACIÓN / PANTALLAS ACTIVAS */}
        {activeTab === 'config' && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col gap-5 shadow-xl">
            <div className="border-b border-gray-800 pb-3">
              <h2 className="text-base font-black text-yellow-400 uppercase tracking-wide flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Configuración del TV
              </h2>
              <p className="text-xs text-gray-400">Control de marca, rotación y pantallas activas</p>
            </div>

            {/* Nombre Visible del Comercio en el TV */}
            <div className="flex flex-col gap-2 bg-gray-950/60 p-3.5 rounded-xl border border-gray-800">
              <label className="text-sm font-bold text-white block">Nombre del Comercio en Pantalla</label>
              <input
                type="text"
                value={data.nombreComercio ?? storeName}
                onChange={(e) => setData({ ...data, nombreComercio: e.target.value })}
                placeholder="Ej: Kiosko Belvedere"
                className="w-full bg-gray-900 text-yellow-300 font-bold text-sm py-2 px-3 rounded-lg border border-gray-700 focus:border-yellow-400 outline-none"
              />
              <span className="text-[11px] text-gray-400">
                Aparece en los carteles de ofertas y en el pie informativo de todos los sorteos.
              </span>
            </div>

            {/* Rotation Duration */}
            <div className="flex flex-col gap-2.5 bg-gray-950/60 p-3.5 rounded-xl border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-bold text-white block">Tiempo por pantalla</label>
                  <span className="text-xs text-gray-400">Duración de cada sorteo o promo en el TV</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={data.rotationSeconds ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setData({
                        ...data,
                        rotationSeconds: val === '' ? '' : parseInt(val, 10)
                      });
                    }}
                    onBlur={() => {
                      if (!data.rotationSeconds || Number(data.rotationSeconds) < 5) {
                        setData({ ...data, rotationSeconds: 60 });
                      }
                    }}
                    className="w-16 bg-gray-900 text-yellow-400 font-mono font-bold text-center py-1.5 px-2 rounded-lg border border-gray-700 text-base focus:border-yellow-400 outline-none"
                  />
                  <span className="text-xs font-semibold text-gray-400">seg</span>
                </div>
              </div>

              {/* Botones de acceso rápido para segundos */}
              <div className="flex items-center gap-1.5 pt-1.5 border-t border-gray-800/80">
                <span className="text-[11px] font-bold text-gray-400 mr-1">Rápido:</span>
                {[10, 15, 20, 30, 45, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setData({ ...data, rotationSeconds: sec })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      Number(data.rotationSeconds) === sec
                        ? 'bg-yellow-400 text-black shadow font-black'
                        : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle individual screens (Solo visible en modo Kiosko) */}
            {!isComercio && (
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Pantallas de Lotería en el ciclo del TV
              </span>

              {[
                { key: 'quinielaVespertina', label: 'Quiniela Vespertina', badge: 'Verde' },
                { key: 'tombolaVespertina', label: 'Tómbola Vespertina', badge: 'Roja' },
                { key: 'quinielaNocturna', label: 'Quiniela Nocturna', badge: 'Verde' },
                { key: 'tombolaNocturna', label: 'Tómbola Nocturna', badge: 'Roja' },
                { key: 'cincoDeOroSorteo', label: '5 de Oro (Sorteo y Bolillas Doradas)', badge: 'Azul/Oro' },
                { key: 'cincoDeOro', label: '5 de Oro (Pozos Aproximados)', badge: 'Azul' }
              ].map((item) => {
                const isActive = data.activeScreens?.[item.key] !== false;
                return (
                  <div
                    key={item.key}
                    onClick={() => {
                      setData({
                        ...data,
                        activeScreens: {
                          ...data.activeScreens,
                          [item.key]: !isActive
                        }
                      });
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer select-none ${
                      isActive
                        ? 'bg-gray-800/80 border-yellow-400/50 shadow-sm'
                        : 'bg-gray-950/40 border-gray-800 opacity-60'
                    }`}
                  >
                    <span className="text-sm font-bold text-white">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-gray-400">{item.badge}</span>
                      <div className={`w-9 h-5 rounded-full p-0.5 transition ${isActive ? 'bg-emerald-500' : 'bg-gray-700'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white transition transform ${isActive ? 'translate-x-4' : 'translate-x-0'}`} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )}

            {/* SECCIÓN BASE DE DATOS LOCAL Y RESPALDOS */}
            <div className="flex flex-col gap-3 bg-gradient-to-br from-gray-950 via-slate-900 to-indigo-950/40 p-4 rounded-xl border border-indigo-500/30 mt-2 shadow-lg">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    {t(storeLang, 'cfg.backupTitle')}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {storeLang === 'zh' ? '持久化缓存' : 'Persistente'}
                </span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                {storeLang === 'zh'
                  ? '您的所有配置（促销海报、价格、轮播时长与收款方式）均已安全缓存在本设备中，云端自动同步不丢失。'
                  : 'Toda tu configuración (ofertas, precios, tiempos de rotación y temas) se guarda en la memoria de este dispositivo. Aunque el servidor de Render se apague o reinicie, tus datos se restauran solos automáticamente.'}
              </p>

              {localSavedDate && (
                <div className="text-[11px] text-gray-400 bg-black/40 px-3 py-1.5 rounded-lg flex items-center justify-between">
                  <span>{storeLang === 'zh' ? '上次本地保存时间：' : 'Último guardado local:'}</span>
                  <strong className="text-yellow-300 font-mono">{localSavedDate}</strong>
                </div>
              )}

              {/* Botones de Respaldo y Restauración */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => exportBackupJson(data, storeSlug)}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gray-800 hover:bg-gray-700 active:bg-indigo-600 text-xs font-bold text-gray-200 rounded-xl border border-gray-700 shadow-sm transition"
                  title="Descargar archivo JSON con toda tu configuración"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{t(storeLang, 'cfg.exportBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gray-800 hover:bg-gray-700 active:bg-indigo-600 text-xs font-bold text-gray-200 rounded-xl border border-gray-700 shadow-sm transition"
                  title="Restaurar configuración desde un archivo JSON"
                >
                  <Upload className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{t(storeLang, 'cfg.importBtn')}</span>
                </button>
              </div>

              {/* Input oculto para subir archivo JSON */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const imported = await importBackupJson(file);
                    if (imported && confirm('¿Deseas restaurar esta copia de seguridad? Se reemplazarán los datos actuales en este dispositivo y se emitirán al TV.')) {
                      setData(imported);
                      await handleSave(imported);
                      alert('¡Copia de seguridad restaurada y enviada al TV con éxito!');
                    }
                  } catch (err) {
                    alert(err.message);
                  } finally {
                    e.target.value = '';
                  }
                }}
              />
            </div>

            {/* SECCIÓN VINCULACIÓN ANDROID TV (QR / CÓDIGO / DESVINCULAR) */}
            <div className="flex flex-col gap-3 bg-gradient-to-br from-gray-950 via-slate-900 to-blue-950/40 p-4 rounded-xl border border-yellow-500/30 shadow-lg">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    {t(storeLang, 'cfg.pairTitle')}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {tvSyncInfo?.connectedTvs > 0
                    ? storeLang === 'zh'
                      ? `🟢 ${tvSyncInfo.connectedTvs} 台电视在线`
                      : `🟢 ${tvSyncInfo.connectedTvs} TV online`
                    : storeLang === 'zh'
                    ? '待绑定'
                    : 'Listo para vincular'}
                </span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                {storeLang === 'zh'
                  ? '使用手机扫描电视上的二维码或输入电视绑定码即可完成关联，也可随时远程解绑电视屏幕。'
                  : 'Vinculá tu pantalla Remote Board TV escaneando el QR con la cámara de tu iPhone o ingresando el Código TV que aparece en pantalla. También podés desvincularla remotamente para volver al QR.'}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPairTvFeedback(null);
                    setPairTvModalOpen(true);
                  }}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-black rounded-xl text-xs font-black shadow transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{storeLang === 'zh' ? '扫码 / 输入代码绑定电视' : 'Vincular TV con Código / QR'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUnpairTv()}
                  className="flex-1 px-4 py-2.5 bg-red-950/80 hover:bg-red-900 text-red-200 rounded-xl text-xs font-black border border-red-500/40 shadow transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Unlink className="w-4 h-4 text-red-400" />
                  <span>{t(storeLang, 'cfg.unpairBtn')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Floating Save Button Bar at Bottom */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-gray-950/90 backdrop-blur-lg border-t border-gray-800 p-3 sm:p-4">
        <div className="max-w-xl lg:max-w-5xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className={`flex-1 py-3.5 px-4 rounded-xl font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-xl transition transform active:scale-[0.98] ${
              saveSuccess
                ? 'bg-emerald-600 text-white'
                : 'bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-black'
            }`}
          >
            {saving ? (
              <>
                <RotateCw className="w-5 h-5 animate-spin" />
                {t(storeLang, 'header.saving')}
              </>
            ) : saveSuccess ? (
              <>
                <Check className="w-5 h-5" />
                {t(storeLang, 'header.saved')}
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {t(storeLang, 'promo.saveAndSend')}
              </>
            )}
          </button>
        </div>
      </footer>

      {/* Modal for Bulk Text Paste */}
      {pasteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-5 flex flex-col gap-4 shadow-2xl">
            <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
              <ClipboardPaste className="w-5 h-5 text-yellow-400" />
              Pegar Bloque de Números
            </h3>
            <p className="text-xs text-gray-400">
              Pega aquí la lista completa de números. El sistema extraerá automáticamente los 20 premios.
            </p>
            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Ejemplo: 016 362 312 058 682 907 395 838 697 760 282 651..."
              className="w-full bg-gray-900 text-white font-mono text-sm p-3 rounded-xl border border-gray-700 focus:border-yellow-400 outline-none"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setPasteModalOpen(false);
                  setPasteText('');
                }}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={handleBulkPaste}
                className="px-4 py-2 bg-yellow-400 text-black font-black rounded-xl text-xs hover:bg-yellow-300 shadow"
              >
                Cargar Números
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal to Change Security PIN */}
      {changePinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border-2 border-yellow-400 rounded-3xl w-full max-w-sm p-6 flex flex-col gap-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-yellow-400 text-black flex items-center justify-center mx-auto shadow">
              <Key className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-white uppercase tracking-wider">
              Cambiar PIN de Acceso
            </h3>
            <p className="text-xs text-gray-400">
              Ingresá el nuevo PIN de 4 a 6 dígitos numéricos (recomendado: 6) para proteger el panel de {storeName}.
            </p>

            <form onSubmit={handleChangePin} className="flex flex-col gap-4">
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-52 text-center text-3xl font-mono tracking-[0.3em] py-2.5 bg-gray-950 border-2 border-yellow-400 rounded-2xl text-white outline-none focus:ring-4 focus:ring-yellow-400/50 shadow-inner mx-auto block"
              />

              {changePinSuccess && (
                <p className="text-xs font-bold text-emerald-400 animate-bounce">
                  ✓ ¡PIN cambiado con éxito!
                </p>
              )}

              <div className="flex gap-2 justify-center mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setChangePinModalOpen(false);
                    setNewPinInput('');
                  }}
                  className="px-4 py-2.5 bg-gray-800 text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-yellow-400 text-black font-black rounded-xl text-xs hover:bg-yellow-300 shadow active:scale-95 transition"
                >
                  Guardar Nuevo PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Estudio de Diseño con Vista Previa 16:9 en Tiempo Real (Full Responsive) */}
      {promoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-gray-900 border-2 border-amber-500/70 rounded-3xl w-full max-w-xl lg:max-w-5xl p-4 sm:p-6 flex flex-col gap-4 shadow-2xl my-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 text-black flex items-center justify-center shadow flex-shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
                    {editingPromoIndex !== null ? 'Editar Cartel Publicitario' : 'Nuevo Cartel para el TV'}
                  </h3>
                  <p className="text-xs text-amber-400 font-medium">{storeName} • Vista Previa en Tiempo Real</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center text-sm font-bold transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePromoDraft} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* COLUMNA VISTA PREVIA EN VIVO (Arriba fija en móvil, a la derecha sticky en desktop) */}
              <div className="lg:col-span-6 lg:order-2 lg:sticky lg:top-2 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Así se verá exactamente en el TV (16:9)
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">HD 1280×720</span>
                </div>

                <PromoLivePreview
                  promo={promoDraft}
                  storeName={storeName}
                  storeType={storeType}
                  language={storeLang}
                />

                {/* Plantillas rápidas de 1 clic */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    {t(storeLang, 'promo.templatesTitle')}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeQuickTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          setPromoDraft({
                            ...promoDraft,
                            tag: tpl.tag,
                            titulo: promoDraft.titulo || tpl.titulo,
                            subtitulo: tpl.subtitulo,
                            precio: promoDraft.precio || tpl.precio,
                            precioAnterior: tpl.precioAnterior || promoDraft.precioAnterior || '',
                            tema: tpl.tema,
                            modelo: tpl.modelo
                          })
                        }
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-amber-300 border border-gray-700 transition"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* COLUMNA CONTROLES DE DISEÑO Y TEXTO */}
              <div className="lg:col-span-6 lg:order-1 flex flex-col gap-3.5">
                {/* 1. Motivos Estacionales (y Temáticas Chinas exclusivas en idioma Chino) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-black text-amber-400 uppercase tracking-wider">
                    🎉 {t(storeLang, 'promo.themeLabel')}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROMO_THEMES.filter((th) =>
                      storeLang === 'zh'
                        ? th.category === 'chinese' || th.category === 'seasonal'
                        : th.category === 'seasonal'
                    ).map((item) => {
                      const isSel = promoDraft.tema === item.id;
                      const locTheme = getLocalizedThemeText(item.id, storeLang);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPromoDraft({ ...promoDraft, tema: item.id })}
                          className={`relative py-2 px-2.5 rounded-xl border-2 transition text-left shadow ${item.previewBg} ${
                            isSel
                              ? 'border-yellow-400 ring-2 ring-yellow-400/50 scale-[1.02]'
                              : 'border-white/20 opacity-80 hover:opacity-100'
                          }`}
                        >
                          {isSel && (
                            <div className="absolute top-1 right-1 bg-yellow-400 text-black rounded-full p-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          )}
                          <span className="text-xs font-black text-white block drop-shadow">
                            {locTheme.label || item.label}
                          </span>
                          <span className="text-[10px] text-white/85 block truncate">
                            {locTheme.banner || item.fullName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Colores Clásicos */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider">
                    🎨 {storeLang === 'zh' ? '经典高对比度配色' : storeLang === 'en' ? 'Classic Colors' : 'Colores Clásicos'}
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {PROMO_THEMES.filter((th) => th.category === 'classic').map((item) => {
                      const isSel = promoDraft.tema === item.id;
                      const locTheme = getLocalizedThemeText(item.id, storeLang);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPromoDraft({ ...promoDraft, tema: item.id })}
                          className={`relative py-2 px-1 rounded-xl border-2 transition text-center shadow ${item.previewBg} ${
                            isSel
                              ? 'border-yellow-400 ring-2 ring-yellow-400/50 scale-105'
                              : 'border-white/20 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <span className="text-[11px] font-black text-white drop-shadow">
                            {locTheme.label || item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Variante de Diseño (6 Layouts) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                    📐 {t(storeLang, 'promo.modelLabel')} ({PROMO_MODELS.length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROMO_MODELS.map((m) => {
                      const isSel = (promoDraft.modelo || 'inclinado') === m.id;
                      const zhModels = {
                        inclinado: { title: '⚡ 醒目斜切', desc: '悬浮大号特惠价' },
                        clasico: { title: '🏷️ 经典居中', desc: '远距离高清大字' },
                        dividido: { title: '📦 左右双栏', desc: '左文案右大价格' },
                        urgencia: { title: '🚨 限时清仓', desc: '原价与特惠对比' },
                        vitrina: { title: '💎 精品橱窗', desc: '黑金尊享边框' },
                        lista: { title: '📋 价目菜单', desc: '用 | 分隔多行菜品' }
                      };
                      const displayM = storeLang === 'zh' && zhModels[m.id] ? zhModels[m.id] : m;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPromoDraft({ ...promoDraft, modelo: m.id })}
                          className={`p-2 rounded-xl border-2 transition text-left flex flex-col justify-between ${
                            isSel
                              ? 'bg-amber-500/20 border-yellow-400 text-white shadow'
                              : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:border-gray-700'
                          }`}
                        >
                          <span className="text-xs font-black block text-white">{displayM.title}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5 leading-tight">{displayM.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Escala de Animación del Cartel (1 al 5) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                      ✨ {t(storeLang, 'promo.animLabel')}
                    </label>
                    <span className="text-[11px] font-black text-emerald-400">
                      {storeLang === 'zh' ? `等级 ${promoDraft.animacionNivel || 3} / 5` : `Nivel ${promoDraft.animacionNivel || 3} / 5`}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(storeLang === 'zh'
                      ? [
                          { level: 1, label: '1', desc: '柔和' },
                          { level: 2, label: '2', desc: '适中' },
                          { level: 3, label: '3', desc: '较强' },
                          { level: 4, label: '4', desc: '强烈' },
                          { level: 5, label: '5', desc: '极强' }
                        ]
                      : [
                          { level: 1, label: '1', desc: 'Suave' },
                          { level: 2, label: '2', desc: 'Media' },
                          { level: 3, label: '3', desc: 'Fuerte' },
                          { level: 4, label: '4', desc: 'Alta' },
                          { level: 5, label: '5', desc: 'Máxima' }
                        ]
                    ).map((opt) => {
                      const isSel = Number(promoDraft.animacionNivel || 3) === opt.level;
                      return (
                        <button
                          key={opt.level}
                          type="button"
                          onClick={() => setPromoDraft({ ...promoDraft, animacionNivel: opt.level })}
                          className={`py-2 px-1 rounded-xl border-2 transition text-center ${
                            isSel
                              ? 'bg-yellow-400 border-white text-black shadow-lg scale-105'
                              : 'bg-gray-950/70 border-gray-800 text-gray-300 hover:border-gray-600'
                          }`}
                        >
                          <span className="text-sm font-black block leading-none">{opt.label}</span>
                          <span className={`text-[9px] font-bold block mt-0.5 ${isSel ? 'text-black' : 'text-gray-400'}`}>
                            {opt.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Etiqueta / Badge */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-amber-400" />
                    {t(storeLang, 'promo.tagLabel')}
                  </label>
                  <input
                    type="text"
                    value={promoDraft.tag}
                    onChange={(e) => setPromoDraft({ ...promoDraft, tag: e.target.value })}
                    placeholder={storeLang === 'zh' ? '例如：2027 新春特惠、双11直降、今日买一送一...' : 'SUPER PROMO, LIQUIDACIÓN, ESPECIAL NAVIDAD...'}
                    className="w-full bg-gray-950 text-white text-xs font-bold py-2 px-3 rounded-xl border border-gray-700 focus:border-amber-400 outline-none"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {(storeLang === 'zh'
                      ? ['🏮 2027 新春特惠', '🛍️ 双11狂欢', '🥮 中秋礼盒', '🔥 今日特惠', '买一送一', '新品上市']
                      : isComercio
                      ? ['OFERTA DE HOY', 'LIQUIDACIÓN', '🎄 NAVIDAD', '2x1 HOY', 'NUEVO INGRESO', 'COMBO']
                      : ['SUPER PROMO', 'OFERTA DE HOY', 'COMBO', '🎄 NAVIDAD', 'BEBIDAS', 'GOLOSINAS']
                    ).map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setPromoDraft({ ...promoDraft, tag: sug })}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition"
                      >
                        +{sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Título del Producto */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                    {t(storeLang, 'promo.titleLabel')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={promoDraft.titulo}
                    onChange={(e) => setPromoDraft({ ...promoDraft, titulo: e.target.value })}
                    placeholder={storeLang === 'zh' ? '例如：2027 丁未羊年新春大礼包 / 招牌现烤套餐' : 'Ej: Liquidación Invierno 40% OFF o Combo Familiar'}
                    className="w-full bg-gray-950 text-white font-extrabold text-sm sm:text-base py-2 px-3 rounded-xl border border-gray-700 focus:border-amber-400 outline-none"
                  />
                </div>

                {/* Precio Actual y Precio Anterior Tachado */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      {t(storeLang, 'promo.priceLabel')}
                    </label>
                    <input
                      type="text"
                      value={promoDraft.precio}
                      onChange={(e) => setPromoDraft({ ...promoDraft, precio: e.target.value })}
                      placeholder={storeLang === 'zh' ? '例如：¥ 88 或 2件 ¥ 158' : 'Ej: $ 590 o 2 x $ 990'}
                      className="w-full bg-gray-950 text-yellow-300 font-mono font-black text-base py-2 px-3 rounded-xl border border-gray-700 focus:border-emerald-400 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {t(storeLang, 'promo.oldPriceLabel')}
                    </label>
                    <input
                      type="text"
                      value={promoDraft.precioAnterior || ''}
                      onChange={(e) => setPromoDraft({ ...promoDraft, precioAnterior: e.target.value })}
                      placeholder={storeLang === 'zh' ? '例如：¥ 168（划线原价）' : 'Ej: $ 890 (sale tachado)'}
                      className="w-full bg-gray-950 text-gray-300 font-mono font-bold text-sm py-2 px-3 rounded-xl border border-gray-700 focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>

                {/* Subtítulo / Lista de ítems */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    {promoDraft.modelo === 'lista'
                      ? storeLang === 'zh'
                        ? '菜单 / 价目表项目（使用 | 分隔每行）'
                        : 'Ítems de la Pizarra (separá cada ítem con | )'
                      : t(storeLang, 'promo.subLabel')}
                  </label>
                  <input
                    type="text"
                    value={promoDraft.subtitulo}
                    onChange={(e) => setPromoDraft({ ...promoDraft, subtitulo: e.target.value })}
                    placeholder={
                      promoDraft.modelo === 'lista'
                        ? storeLang === 'zh'
                          ? '例如：生椰拿铁 ¥22 | 现烤牛角包 ¥18 | 杨枝甘露 ¥25'
                          : 'Ej: Pan Flauta $ 65 | Bizcochos x6 $ 140 | Café $ 90'
                        : storeLang === 'zh'
                        ? `${storeName} • 门店限时特惠`
                        : `Aprovechá hoy en ${storeName}`
                    }
                    className="w-full bg-gray-950 text-white text-xs font-medium py-2 px-3 rounded-xl border border-gray-700 focus:border-amber-400 outline-none"
                  />
                </div>

                {/* Pie de Pantalla */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    {t(storeLang, 'promo.noteLabel')}
                  </label>
                  <input
                    type="text"
                    value={promoDraft.nota}
                    onChange={(e) => setPromoDraft({ ...promoDraft, nota: e.target.value })}
                    placeholder={storeLang === 'zh' ? `限量供应 • ${storeName}` : `Hasta agotar stock | ${storeName}`}
                    className="w-full bg-gray-950 text-gray-300 text-xs py-2 px-3 rounded-xl border border-gray-700 focus:border-amber-400 outline-none"
                  />
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-2.5 justify-end pt-3 border-t border-gray-800 mt-1">
                  <button
                    type="button"
                    onClick={() => setPromoModalOpen(false)}
                    className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-xs font-bold transition"
                  >
                    {storeLang === 'zh' ? '取消' : storeLang === 'en' ? 'Cancel' : 'Cancelar'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    {t(storeLang, 'promo.saveAndSend')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Vincular Android TV (Código TV / Guía QR iOS) */}
      {pairTvModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-gray-900 border border-yellow-500/40 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-yellow-400" />
                <h3 className="text-base font-black text-white">
                  {storeLang === 'zh' ? '扫码或输入代码绑定电视' : 'Vincular Televisor'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPairTvModalOpen(false)}
                className="text-gray-400 hover:text-white text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              {storeLang === 'zh' ? (
                <>请输入电视屏幕右上角显示的 <strong>电视绑定码</strong>，即可直接绑定到 <strong className="text-yellow-300">{storeName}</strong>。</>
              ) : (
                <>Ingresá el <strong>Código TV</strong> que figura arriba a la derecha en la pantalla de tu televisor para vincularlo directo a <strong className="text-yellow-300">{storeName}</strong> (sin volver a escribir tu PIN).</>
              )}
            </p>

            <form onSubmit={handlePairTvSubmit} className="space-y-3">
              <input
                type="text"
                value={pairTvCodeInput}
                onChange={(e) => setPairTvCodeInput(e.target.value.toUpperCase())}
                placeholder="EJ: AB12CD"
                maxLength={12}
                autoFocus
                className="w-full bg-gray-950 border border-gray-700 focus:border-yellow-400 rounded-xl px-4 py-3 text-center font-mono text-2xl font-black text-yellow-400 tracking-widest uppercase outline-none"
              />

              {pairTvFeedback && (
                <div
                  className={`text-xs font-bold p-3 rounded-xl border ${
                    pairTvFeedback.ok
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                      : 'bg-red-950/60 border-red-500/50 text-red-300'
                  }`}
                >
                  {pairTvFeedback.msg}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPairTvModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-xs font-bold"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={pairTvLoading || !pairTvCodeInput.trim()}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-yellow-400 to-amber-500 disabled:opacity-50 text-black font-black text-xs rounded-xl shadow-lg active:scale-95 transition"
                >
                  {pairTvLoading ? 'Vinculando...' : 'Vincular Pantalla Ahora'}
                </button>
              </div>
            </form>

            <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] text-gray-400 leading-relaxed">
              📱 <strong>En iPhone (iOS):</strong> también podés apuntar directamente con la app <strong>Cámara</strong> de tu iPhone al QR del televisor y tocar el enlace amarillo que aparece en pantalla.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
