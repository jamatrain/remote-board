/**
 * Utilidades para la base de datos local y persistencia en el dispositivo del administrador.
 * Soporta aislamiento por `storeSlug` preservando intactas las claves originales
 * (`kb_admin_board_data` y `kb_admin_board_backup`) para Kiosko Belvedere (`belvedere`).
 */

import { DEFAULT_STORE_SLUG, normalizeStoreSlug } from './storeContext';

function resolveStorageKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_admin_board_data' : `kb_admin_board_data__${clean}`;
}

function resolveBackupKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_admin_board_backup' : `kb_admin_board_backup__${clean}`;
}

/**
 * Obtiene los datos guardados en el almacenamiento local del dispositivo para el comercio.
 */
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

/**
 * Guarda los datos en el almacenamiento local del dispositivo con timestamp.
 */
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

/**
 * Verifica si existen datos previos guardados en este dispositivo para el comercio.
 */
export function hasLocalData(storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return Boolean(localStorage.getItem(resolveStorageKey(storeSlug)));
  } catch {
    return false;
  }
}

/**
 * Crea un respaldo de seguridad previo a sobrescrituras.
 */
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

/**
 * Descarga una copia de seguridad física en formato JSON.
 */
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

/**
 * Lee y valida un archivo JSON de respaldo seleccionado por el usuario.
 */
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

/**
 * Restablece la base de datos local a valores vacíos para este comercio.
 */
export function clearLocalData(storeSlug = DEFAULT_STORE_SLUG) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.removeItem(resolveStorageKey(storeSlug));
  } catch (e) {
    console.warn('Error limpiando base local:', e);
  }
}

/**
 * Compara y sincroniza inteligentemente los datos del servidor (Render/Supabase) con la base local (celular).
 */
export function reconcileData(serverData, localData) {
  if (!serverData && !localData) return { dataToUse: null, shouldRepopulateServer: false };
  if (!localData) return { dataToUse: serverData, shouldRepopulateServer: false };
  if (!serverData) return { dataToUse: localData, shouldRepopulateServer: true };

  // Si la caché local pertenecía a otro comercio, descartarla a favor del servidor
  if (serverData.storeSlug && localData.storeSlug && serverData.storeSlug !== localData.storeSlug) {
    return { dataToUse: serverData, shouldRepopulateServer: false };
  }

  const serverTime = serverData.updatedAt ? new Date(serverData.updatedAt).getTime() : 0;
  const localTime = localData.updatedAt ? new Date(localData.updatedAt).getTime() : 0;
  const localSavedTime = localData._localSavedAt ? new Date(localData._localSavedAt).getTime() : localTime;

  const isServerStale = localSavedTime > serverTime || localTime > serverTime;
  const hasLocalPromos = Array.isArray(localData.promociones) && localData.promociones.length > 0;
  const serverHasNoPromos = !Array.isArray(serverData.promociones) || serverData.promociones.length === 0;

  if (isServerStale || (hasLocalPromos && serverHasNoPromos && serverData.planStatus !== 'suspended')) {
    const merged = {
      ...serverData,
      ...localData,
      storeSlug: serverData.storeSlug || localData.storeSlug,
      nombreComercio: localData.nombreComercio || serverData.nombreComercio,
      planStatus: serverData.planStatus || localData.planStatus || 'active',
      quinielaVespertina:
        serverData.quinielaVespertina?.fecha >= (localData.quinielaVespertina?.fecha || '')
          ? serverData.quinielaVespertina
          : localData.quinielaVespertina,
      tombolaVespertina:
        serverData.tombolaVespertina?.fecha >= (localData.tombolaVespertina?.fecha || '')
          ? serverData.tombolaVespertina
          : localData.tombolaVespertina,
      quinielaNocturna:
        serverData.quinielaNocturna?.fecha >= (localData.quinielaNocturna?.fecha || '')
          ? serverData.quinielaNocturna
          : localData.quinielaNocturna,
      tombolaNocturna:
        serverData.tombolaNocturna?.fecha >= (localData.tombolaNocturna?.fecha || '')
          ? serverData.tombolaNocturna
          : localData.tombolaNocturna,
      promociones: localData.promociones || serverData.promociones || [],
      rotationSeconds: localData.rotationSeconds || serverData.rotationSeconds || 60,
      activeScreens: localData.activeScreens || serverData.activeScreens,
      cincoDeOro: {
        ...serverData.cincoDeOro,
        tema: localData.cincoDeOro?.tema || serverData.cincoDeOro?.tema || 'blue'
      },
      updatedAt: new Date().toISOString()
    };
    return { dataToUse: merged, shouldRepopulateServer: true };
  }

  const merged = {
    ...serverData,
    storeSlug: serverData.storeSlug || localData.storeSlug,
    nombreComercio: serverData.nombreComercio || localData.nombreComercio,
    planStatus: serverData.planStatus || 'active',
    promociones:
      serverData.planStatus === 'suspended'
        ? []
        : Array.isArray(serverData.promociones) && serverData.promociones.length > 0
        ? serverData.promociones
        : localData.promociones || [],
    rotationSeconds: serverData.rotationSeconds || localData.rotationSeconds || 60,
    activeScreens: {
      ...localData.activeScreens,
      ...serverData.activeScreens
    }
  };

  return { dataToUse: merged, shouldRepopulateServer: false };
}
