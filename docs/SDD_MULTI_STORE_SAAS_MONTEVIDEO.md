# SDD: Migración Multi-Comercio SaaS & Plan Comercial Montevideo (`feature/multi-store-saas`)

> **Rama activa:** `feature/multi-store-saas` (creada desde `main`)  
> **Regla de Oro #1:** Cero regresión para **Kiosko Belvedere**. Las rutas actuales (`/tv` y `/`) deben seguir operando exactamente igual para el comercio fundador (`storeSlug = 'belvedere'`).  
> **Regla de Oro #2 (Realidad de Calle en Kioskos):** **Cero dependencia de Wi-Fi fijo en el local.** Muchos kioskos y salones solo tienen internet cuando el dueño comparte datos móviles (**Hotspot**) desde su celular unos segundos para sincronizar la Android TV Box.

---

## 0. Arquitectura "Hotspot Burst & 100% Offline TV" (Tu Mayor Diferencial Comercial)

A diferencia de los sistemas tradicionales de cartelería digital que exigen fibra óptica 24/7 y quedan con pantalla de error cuando no hay Wi-Fi, `remote-board` implementa **Autonomía Total Offline**:

1. **Service Worker App-Shell (`public/sw.js`):** Cachea el HTML, JS, CSS y tipografías en la Android TV Box bajo estrategia *Network-First con Fallback Offline inmediato (3.5s)*. Si el comerciante enciende la zapatilla eléctrica a las 8:00 AM **sin Wi-Fi ni Hotspot**, el TV arranca igual en pantalla completa mostrando los últimos sorteos y ofertas guardados.
2. **Persistencia Offline Aislada (`kb_tv_offline_data__${slug}`):** Cada vez que la TV Box detecta el Hotspot del celular (`window.addEventListener('online')`), descarga el estado nuevo de su comercio y lo persiste en `localStorage`.
3. **Ahorro del 99% de Datos Móviles (`?client=tv&since=...`):** Mientras el Hotspot está prendido, si no hubo cambios el servidor responde `{"_unchanged": true}` (35 bytes) en lugar de reenviar todo el JSON cada 3 segundos, cuidando el plan de datos móviles del comerciante.
4. **Semáforo de Confirmación en el Celular (`/api/stores/:slug/tv-status`):** El panel móvil le avisa en vivo al dueño:
   - 🟡 *"Cambios pendientes: encendé Compartir Internet unos segundos"*
   - 🟢 *"TV conectado por Hotspot y sincronizado (ya podés apagar Compartir Internet)"*
   - 📶 *"TV autónomo al día (girando sin Wi-Fi)"*

> **Argumento de venta letal en Montevideo:** *"No tenés que pagar internet ni tener Wi-Fi en el kiosko. Actualizás desde tu celular, prendés Compartir Internet 15 segundos para que el TV chupe los números nuevos, apagás los datos compartidos y el televisor queda trabajando solo todo el día sin gastar un mega."*

---

## 1. Arquitectura Objetivo: de "1 Kiosko por Servidor" a "100 Salones en 1 Solo Motor"

Hoy `server.js` lee un único `data/board-data.json` y emite eventos SSE a un único array `sseClients`. Si conectás un segundo kiosko, sus promociones y su botón de pausa pisarían el TV de *Kiosko Belvedere*.

La clave arquitectónica es **separar el Estado Global (Sorteos de La Banca) del Estado Privado de cada Comercio (Ofertas, PIN, Rotación y Mando Remoto)**:

```mermaid
flowchart TD
    subgraph IngestaUY["🇺🇾 Agente Sincronizador Residencial (IP Antel)"]
        Poller["Cron Ligero Local (Kiosko/Casa)<br/>15:05-15:35 y 21:05-22:30 hs"]
        LaBanca["API Oficial La Banca<br/>info-api.labanca.com.uy"]
        Poller -->|"Fetch IP Uruguaya"| LaBanca
    end

    subgraph Cloud["☁️ Servidor Multi-Store (Node.js + Supabase)"]
        GlobalDraws[("🎰 Tabla: rb_global_draws<br/>(1 fila compartida por todo UY)")]
        StoresTable[("🏪 Tabla: rb_stores<br/>(1 fila por comercio: promos, PIN, plan)")]
        SSERooms["Broker SSE por Salas<br/>Map<storeSlug, Set<Client>>"]
    end

    subgraph Clientes["📺 Puntos de Venta en Montevideo"]
        TV1["TV Kiosko Belvedere<br/>/tv (default: belvedere)"]
        TV2["TV Salón Paso Molino<br/>/s/paso-molino/tv"]
        TV3["TV Sub-Agencia Prado<br/>/s/agencia-prado/tv"]
    end

    Poller -->|"POST /api/internal/draws"| GlobalDraws
    GlobalDraws ==>|"Broadcast Global de Sorteos"| SSERooms
    StoresTable -->|"Broadcast Aislado por Slug"| SSERooms
    SSERooms ==> TV1
    SSERooms ==> TV2
    SSERooms ==> TV3
```

---

## 2. Modelo de Datos en Supabase PostgreSQL

Reutilizando tu experiencia y cuenta de Supabase (cero costo fijo adicional en etapa inicial):

```sql
-- 1. Sorteos oficiales globales (se actualiza 1 sola vez y alimenta a N comercios)
CREATE TABLE public.rb_global_draws (
    id TEXT PRIMARY KEY DEFAULT 'uy_official',
    fecha_general TEXT NOT NULL DEFAULT '',
    quiniela_vespertina JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    tombola_vespertina JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    quiniela_nocturna JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    tombola_nocturna JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    cinco_de_oro JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Configuración y promociones aisladas por comercio (Tenant)
CREATE TABLE public.rb_stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(64) UNIQUE NOT NULL,          -- ej: 'belvedere', 'salon-prado'
    nombre_comercio VARCHAR(120) NOT NULL,     -- ej: 'Kiosko Belvedere'
    pin_hash VARCHAR(64) NOT NULL,             -- SHA-256 del PIN de 4 dígitos del dueño
    plan_status VARCHAR(24) NOT NULL DEFAULT 'active', -- 'trial' | 'active' | 'past_due' | 'suspended'
    paid_until DATE,
    rotation_seconds INT NOT NULL DEFAULT 60,
    is_paused BOOLEAN NOT NULL DEFAULT false,
    active_screens JSONB NOT NULL DEFAULT '{
      "quinielaVespertina": true,
      "tombolaVespertina": true,
      "quinielaNocturna": true,
      "tombolaNocturna": true,
      "cincoDeOroSorteo": true,
      "cincoDeOro": true
    }'::jsonb,
    cinco_de_oro_tema VARCHAR(24) NOT NULL DEFAULT 'blue',
    promociones JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);
```

> **Detalle Comercial Brillante (`plan_status`):** Si un salón deja de pagar el abono mensual (`plan_status = 'past_due'`), el TV no se rompe ni queda en negro: puede mostrar un banner discreto al pie o desactivar temporalmente las diapositivas de ofertas hasta regularizar con link de MercadoPago.

---

## 3. Cambios Técnicos Concretos por Archivo (Plan de Implementación)

### A. Backend (`server.js` + `src/services/storeRepository.js`)
1. **Resolución de `storeSlug` con retrocompatibilidad:**
   - Helper `resolveSlug(req)` lee `req.params.slug || req.query.store || req.headers['x-store-slug'] || 'belvedere'`.
   - Así, `/api/data` sigue devolviendo `belvedere`, mientras que `/api/stores/salon-prado/data` devuelve la mezcla (`mergeBoardView(globalDraws, storeConfig)`) de los sorteos oficiales globales + las promos de `salon-prado`.
2. **Salas SSE aisladas (`Map<string, Set<Client>>`):**
   - `GET /api/events?store=salon-prado` suscribe ese TV únicamente a la sala `salon-prado`.
   - `broadcastStoreUpdate(slug, mergedData)` envía cambios de ofertas/pausa/goto **solo** a los TVs de ese comercio.
   - `broadcastGlobalDraws(draws)` recorre todas las salas activas y actualiza los números de Quiniela/Tómbola/5 de Oro en todos los TVs del país simultáneamente.
3. **Persistencia con Fallback Local en Servidor:**
   - Si `SUPABASE_URL` está configurado → lee/escribe en `rb_stores` y cachea en memoria RAM para latencia 0ms.
   - Si no está configurado (dev local) → guarda en `data/stores/{slug}.json` manteniendo tu resiliencia actual.
4. **Endpoint Interno de Sorteos (`POST /api/internal/draws`):**
   - Protegido con `x-sync-secret: process.env.SYNC_SECRET`. Recibe el JSON limpio desde un dispositivo con IP uruguaya (Antel) y dispara `broadcastGlobalDraws`.

### B. Frontend (`src/App.jsx`, `src/utils/localStore.js`, `src/components/TVBoard.jsx`)
1. **Ruteo dinámico por URL (`src/App.jsx`):**
   - Soporta `/s/:slug/tv` (TV del cliente) y `/s/:slug` (Panel celular del dueño del salón).
   - Mantiene `/tv` y `/` apuntando a `slug = 'belvedere'`.
2. **Namespacing en `localStore.js`:**
   - Cambiar las keys fijas `kb_admin_board_data` y `kb_tv_offline_data` por `kb_admin_board_data_${slug}` y `kb_tv_offline_data_${slug}`.
3. **Marca Blanca Dinámica en Pantalla (`nombre_comercio`):**
   - En `KioskoSlide.jsx` y cabeceras/pies de sorteos, reemplazar el string fijo *"Kiosko Belvedere"* por `data.nombreComercio || 'Kiosko Belvedere'`. Cada comerciante ve el nombre de **su propio salón** en el TV (eso enamora al dueño del kiosko en el primer minuto).

---

## 4. Plan Comercial de Calle: Primeros 10 Clientes Pagos en Montevideo

### 4.1. Qué Vendés Exactamente ("Kit Cartelera Quinielera + Ofertas")
El dueño de un salón o sub-agencia en Montevideo **no quiere configurar nada técnico**. Vendés una solución física enchufable:
* **Hardware incluido en la activación:** 1 Android TV Box (`MXQ Pro` / `TV Stick` comprado al por mayor en Montevideo por ~\$1.300–\$1.700 UYU) ya preconfigurada por vos en tu casa con `Fully Kiosk Browser` apuntando a `.../s/nombre-del-salon/tv`.
* **Precio de Instalación / Activación (Pago único):** **\$3.500 UYU** (recuperás el 100% del hardware en el día 1 y ganás ~\$1.800 UYU limpios por instalar).
* **Suscripción Mensual:** **\$1.190 UYU/mes** por débito automático de MercadoPago *(Promo "Primeros 10 Salones Fundadores": **\$990 UYU/mes** fijos por 1 año)*.

### 4.2. Por Qué el Comerciante te Dice que Sí en 2 Minutos
1. **Ahorra trabajo diario:** Nunca más pasar con marcador los 20 premios de Quiniela y Tómbola a la tarde y a la noche.
2. **Aumenta ventas de alto margen:** La comisión de juego oficial es baja, pero toda la gente que entra a mirar la pizarra se queda mirando el TV 30 segundos: justo ahí salta en gigante *"PROMO 2 PANCHOS + REFRESCO \$160"*. Con vender **2 combos extra por día**, el sistema se paga solo 3 veces en el mes.
3. **Control total desde el WhatsApp/Celular:** Si sube la Coca-Cola, el dueño cambia el precio desde el sillón de su casa en 10 segundos.

### 4.3. Los 3 Canales de Venta (Cero Gasto en Publicidad)
1. **El Showroom Vivo (*Kiosko Belvedere*):** Poné un pequeño zócalo discreto de 3 segundos cada 10 minutos o una tarjetita en el mostrador para colegas/proveedores.
2. **Alianza con Preventistas y Repartidores (Tu Fuerza de Ventas Comisionista):**
   - Por el kiosko de tu señora pasan todas las semanas preventistas de refrescos, golosinas, cigarrillos, panificados y recargas. Ellos visitan **30 a 50 kioskos y sub-agencias por día** y tienen confianza directa con los dueños.
   - **Trato simple:** *"Por cada salón o sub-agencia al que le muestres este video de 25 segundos y me pida instalar la cartelera, te doy **\$1.000 pesos en mano** el día que se la conecto"*.
3. **Recorrida corta de sábado (Barrios vecinos):** Belvedere, Paso Molino, Prado, La Teja, Nuevo París. Entrás de par a par como vecino y colega comerciante (*"Con mi señora tenemos el Kiosko Belvedere acá cerca, soy ingeniero de software e hicimos este sistema para nuestro local..."*). Esa empatía a tus 49 años es imbatible.
