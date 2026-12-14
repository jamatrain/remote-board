# Estrategia Google Play Store & Portfolio (Pendiente para retomar)

> **Estado:** Guardado para retomar más adelante.  
> **Objetivo principal:** Publicar soluciones en Google Play como respaldo de portfolio profesional / CV (más que retorno económico directo).

---

## 1. Estrategia Recomendada por Aplicación

| App | ¿Publicar en Google Play? | Motivo / Consideraciones |
| :--- | :--- | :--- |
| **App Móvil (`mobile_app` Flutter)** | ✅ **Sí (Prioridad 1)** | Candidata ideal para Google Play. Requiere generar `.aab` firmado, enlazar política de privacidad (`privacidad.html` de `remote-board-site`) y proveer un PIN de comercio demo para el revisor de Google. |
| **App Android TV (`android-tv` Kotlin)** | ⚠️ **Mantener distribución directa (`/apk`)** | Google Play prohíbe `REQUEST_INSTALL_PACKAGES` (auto-update OTA externo) y exige revisión estricta de navegación D-Pad/TV. Conviene seguir distribuyendo el APK directo para las TV Box, o eventualmente crear un *flavor* sin OTA si se quisiera publicar. |

---

## 2. Requisitos Administrativos de Cuenta Personal Nueva en Google Play

1. **Registro:** Pago único de **USD 25** + verificación de identidad (documento + domicilio).
2. **Prueba cerrada obligatoria:** Mínimo **12 testers** optados durante **14 días continuos** antes de poder pasar a Producción.
3. **Acceso para revisión de Google (App Access):** Crear un comercio de demo en `/superadmin` con un PIN fijo para que el equipo revisor de Google pueda probar todas las vistas sin bloqueos.
4. **Ficha de tienda y cumplimiento:**
   * Política de privacidad pública (ya existente en `remote-board-site`).
   * Declaración de permisos (especialmente cámara para el escáner QR de vinculación de TV).
   * Ícono 512×512, banner gráfico 1024×500 y capturas de pantalla.

---

## 3. Checklist Técnico para Cuando se Retome

- [ ] Generar *Upload Keystore* (`.jks`) y configurar firma de release (`.aab`) en `mobile_app/android/app/build.gradle` (y secrets en GitHub Actions).
- [ ] Verificar permisos mínimos en `mobile_app/android/app/src/main/AndroidManifest.xml`.
- [ ] Configurar `applicationId` definitivo (único en Play Store) y `versionCode` / `versionName`.
- [ ] Crear comercio/PIN de prueba estable para Google Play App Review.
- [ ] Preparar prueba cerrada (12 testers × 14 días) y luego promover a Producción.
- [ ] Enlazar la ficha de Google Play + demo en vivo + arquitectura en CV / LinkedIn / `remote-board-site`.
