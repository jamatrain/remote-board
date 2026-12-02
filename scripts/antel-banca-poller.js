/**
 * Agente Sincronizador Residencial ("Antel Bridge")
 * -------------------------------------------------
 * Corre en cualquier equipo conectado a Wi-Fi en Uruguay (Mac, mini-PC, Raspberry
 * o Termux en Android) para consultar `info-api.labanca.com.uy` desde IP uruguaya
 * sin bloqueo de Cloudflare y empujar los nuevos sorteos a TODOS los kioskos/salones
 * conectados al servidor central en Render.
 *
 * Uso:
 *   REMOTE_BOARD_URL=https://kiosko-belvedere.onrender.com \
 *   SYNC_SECRET=4355 \
 *   node scripts/antel-banca-poller.js
 */

import { syncWithLaBanca } from '../src/services/labanca.js';

const REMOTE_BOARD_URL = (process.env.REMOTE_BOARD_URL || 'http://localhost:3000').replace(/\/$/, '');
const SYNC_SECRET = process.env.SYNC_SECRET || process.env.MASTER_ADMIN_KEY || '4355';
const INTERVAL_MINUTES = Math.max(2, parseInt(process.env.POLL_MINUTES || '5', 10));

let lastKnownDraws = {
  quinielaVespertina: { fecha: '', numeros: [] },
  tombolaVespertina: { fecha: '', numeros: [] },
  quinielaNocturna: { fecha: '', numeros: [] },
  tombolaNocturna: { fecha: '', numeros: [] },
  cincoDeOro: {}
};

async function tick() {
  const nowStr = new Date().toLocaleTimeString('es-UY');
  try {
    const { result, updatedData } = await syncWithLaBanca(lastKnownDraws);
    if (result.error) {
      console.warn(`[${nowStr}] ⚠️ Error consultando La Banca: ${result.error}`);
      return;
    }

    if (!result.updated) {
      console.log(`[${nowStr}] ℹ️ Sin cambios en sorteos oficiales.`);
      return;
    }

    const pushRes = await fetch(`${REMOTE_BOARD_URL}/api/internal/draws`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-sync-secret': SYNC_SECRET
      },
      body: JSON.stringify(updatedData)
    });

    if (!pushRes.ok) {
      throw new Error(`Push falló con HTTP ${pushRes.status}`);
    }

    const pushJson = await pushRes.json();
    lastKnownDraws = updatedData;
    console.log(
      `[${nowStr}] ⚡ Sorteos actualizados y emitidos a ${pushJson.storesNotified ?? 0} salas activas:`,
      result.details
    );
  } catch (err) {
    console.error(`[${nowStr}] ❌ Fallo en ciclo Antel Bridge:`, err.message);
  }
}

console.log(`🇺🇾 Iniciando Antel Bridge Poller -> ${REMOTE_BOARD_URL} (cada ${INTERVAL_MINUTES} min)`);
tick();
setInterval(tick, INTERVAL_MINUTES * 60 * 1000);
