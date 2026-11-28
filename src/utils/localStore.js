/**
 * Utilidades para la base de datos local y persistencia en el dispositivo del administrador.
 * Soporta aislamiento por `storeSlug` preservando intactas las claves originales
 * (`kb_admin_board_data` y `kb_admin_board_backup`) para Kiosko Belvedere (`belvedere`),
 * e incorpora comparación real de fechas `DD/MM/AA` + `configUpdatedAt` separado de `updatedAt`.
 */

import { DEFAULT_STORE_SLUG, normalizeStoreSlug } from './storeContext.js';

function resolveStorageKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_admin_board_data' : `kb_admin_board_data__${clean}`;
}

function resolveBackupKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_admin_board_backup' : `kb_admin_board_backup__${clean}`;
}

export function getLocalData(storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = localStorage.getItem(resolveStorageKey(storeSlug));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Error leyendo base de datos local:', err);
    return null;
  }
}

export function saveLocalData(data, storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage || !data) return false;
  try {
    const toStore = {
      ...data,
      storeSlug: normalizeStoreSlug(storeSlug),
      _localSavedAt: new Date().toISOString()
    };
    localStorage.setItem(resolveStorageKey(storeSlug), JSON.stringify(toStore));
    return true;
  } catch (err) {
    console.warn('Error guardando en base de datos local:', err);
    return false;
  }
}

export function hasLocalData(storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return Boolean(localStorage.getItem(resolveStorageKey(storeSlug)));
  } catch {
    return false;
  }
}

export function createSafetyBackup(data, storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage || !data) return;
  try {
    localStorage.setItem(
      resolveBackupKey(storeSlug),
      JSON.stringify({
        ...data,
        _backupDate: new Date().toISOString()
      })
    );
  } catch (e) {
    // Ignore backup failure
  }
}

export function exportBackupJson(data, storeSlug = DEFAULT_STORE_SLUG) {
  try {
    const clean = normalizeStoreSlug(storeSlug);
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const filePrefix = clean === DEFAULT_STORE_SLUG ? 'kiosko-belvedere' : clean;
    link.href = url;
    link.download = `${filePrefix}-backup-${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    alert('Error al exportar copia de seguridad: ' + err.message);
    return false;
  }
}

export function importBackupJson(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No se seleccionó ningún archivo'));
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (!json || typeof json !== 'object') {
          throw new Error('El archivo no contiene un formato de configuración válido.');
        }
        resolve(json);
      } catch (err) {
        reject(new Error('Error al leer el archivo JSON: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo desde el dispositivo'));
    reader.readAsText(file);
  });
}

export function clearLocalData(storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.removeItem(resolveStorageKey(storeSlug));
  } catch (e) {
    console.warn('Error limpiando base local:', e);
  }
}

/**
 * Convierte fechas 'DD/MM/AA' o 'AAAA-MM-DD' a timestamp numérico para evitar bugs en cambios de mes (ej. 30/11 vs 01/12).
 */
export function parseFechaToTimestamp(fechaStr) {
  if (!fechaStr || typeof fechaStr !== 'string') return 0;
  const trimmed = fechaStr.trim();
  const ddmmyy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);
  if (ddmmyy) {
    const day = Number(ddmmyy[1]);
    const month = Number(ddmmyy[2]) - 1;
    const year = ddmmyy[3].length === 2 ? 2000 + Number(ddmmyy[3]) : Number(ddmmyy[3]);
    return new Date(year, month, day).getTime() || 0;
  }
  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function pickNewerLotteryGame(serverGame, localGame) {
  const serverTs = parseFechaToTimestamp(serverGame?.fecha);
  const localTs = parseFechaToTimestamp(localGame?.fecha);
  return serverTs >= localTs && serverTs > 0 ? serverGame : localGame || serverGame;
}

function pickNewerCincoDeOro(serverC5, localC5) {
  const serverTs = parseFechaToTimestamp(serverC5?.fecha);
  const localTs = parseFechaToTimestamp(localC5?.fecha);
  const newerDraws = serverTs >= localTs && serverTs > 0 ? serverC5 : localC5 || serverC5;
  return {
    ...newerDraws,
    tema: localC5?.tema || serverC5?.tema || 'blue'
  };
}

export function reconcileData(serverData, localData) {
  if (!serverData && !localData) return { dataToUse: null, shouldRepopulateServer: false };
  if (!localData) return { dataToUse: serverData, shouldRepopulateServer: false };
  if (!serverData) return { dataToUse: localData, shouldRepopulateServer: true };

  if (serverData.planStatus === 'suspended' || serverData.suspended) {
    return { dataToUse: serverData, shouldRepopulateServer: false };
  }

  if (serverData.storeSlug && localData.storeSlug && serverData.storeSlug !== localData.storeSlug) {
    return { dataToUse: serverData, shouldRepopulateServer: false };
  }

  const serverConfigTime = serverData.configUpdatedAt ? new Date(serverData.configUpdatedAt).getTime() : 0;
  const localTime = localData.updatedAt ? new Date(localData.updatedAt).getTime() : 0;
  const localSavedTime = localData._localSavedAt ? new Date(localData._localSavedAt).getTime() : localTime;
  const localConfigTime = localData.configUpdatedAt
    ? new Date(localData.configUpdatedAt).getTime()
    : localSavedTime;

  const isLocalConfigNewer = localConfigTime > serverConfigTime;
  const hasLocalPromos = Array.isArray(localData.promociones) && localData.promociones.length > 0;
  const serverHasNoPromos = !Array.isArray(serverData.promociones) || serverData.promociones.length === 0;

  if ((isLocalConfigNewer || (hasLocalPromos && serverHasNoPromos)) && serverData.planStatus !== 'suspended') {
    const resolvedConfigTimestamp =
      localData.configUpdatedAt ||
      (localConfigTime > 0 ? new Date(localConfigTime).toISOString() : new Date().toISOString());

    const merged = {
      ...serverData,
      ...localData,
      storeSlug: serverData.storeSlug || localData.storeSlug,
      storeType: serverData.storeType || localData.storeType,
      nombreComercio: localData.nombreComercio || serverData.nombreComercio,
      planStatus: serverData.planStatus || localData.planStatus || 'active',
      quinielaVespertina: pickNewerLotteryGame(serverData.quinielaVespertina, localData.quinielaVespertina),
      tombolaVespertina: pickNewerLotteryGame(serverData.tombolaVespertina, localData.tombolaVespertina),
      quinielaNocturna: pickNewerLotteryGame(serverData.quinielaNocturna, localData.quinielaNocturna),
      tombolaNocturna: pickNewerLotteryGame(serverData.tombolaNocturna, localData.tombolaNocturna),
      promociones: localData.promociones || serverData.promociones || [],
      mediosPago: localData.mediosPago || serverData.mediosPago || { enabled: false },
      rotationSeconds: localData.rotationSeconds || serverData.rotationSeconds || 60,
      activeScreens: localData.activeScreens || serverData.activeScreens,
      cincoDeOro: pickNewerCincoDeOro(serverData.cincoDeOro, localData.cincoDeOro),
      lastCommand: null,
      configUpdatedAt: resolvedConfigTimestamp,
      updatedAt: new Date().toISOString()
    };
    return { dataToUse: merged, shouldRepopulateServer: true };
  }

  const merged = {
    ...serverData,
    storeSlug: serverData.storeSlug || localData.storeSlug,
    storeType: serverData.storeType || localData.storeType,
    nombreComercio: serverData.nombreComercio || localData.nombreComercio,
    planStatus: serverData.planStatus || 'active',
    promociones:
      serverData.planStatus === 'suspended'
        ? []
        : Array.isArray(serverData.promociones) && serverData.promociones.length > 0
        ? serverData.promociones
        : localData.promociones || [],
    mediosPago: serverData.mediosPago || localData.mediosPago || { enabled: false },
    rotationSeconds: serverData.rotationSeconds || localData.rotationSeconds || 60,
    activeScreens: {
      ...localData.activeScreens,
      ...serverData.activeScreens
    }
  };

  return { dataToUse: merged, shouldRepopulateServer: false };
}
