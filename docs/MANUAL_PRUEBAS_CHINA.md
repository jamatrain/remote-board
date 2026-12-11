# Manual de Pruebas — Remote Board (iPhone + iPad en China)

## 1. Preparación previa para el Administrador (Juan)

1. **Verificar variable de entorno en Render (`MASTER_ADMIN_KEY`):**
   * En el dashboard de Render → tu servicio → **Environment**, asegurate de tener definida `MASTER_ADMIN_KEY` con una clave fuerte de al menos **16 caracteres** (distinta de `4355`).
2. **Crear el comercio de prueba desde `/superadmin` (o desde la App Android):**
   * **Idioma:** `🇨🇳 中文` (Chino) — esto bloquea automáticamente el modo `Comercio` (sin La Banca ni Kiosko), activa las temáticas chinas (`🏮 春节大吉`, `🛍️ 双11狂欢`, `🥮 中秋佳节`), precios en **Yuanes (`¥`)** y medios de pago de China (**微信支付 WeChat Pay, 支付宝 Alipay, 中国银联 UnionPay, VISA, Mastercard, 现金**).
   * **Nombre visible:** ej. `China Demo Store` o `精选门店测试`
   * **Slug:** ej. `china-demo`
   * **PIN inicial:** usá un PIN único aleatorio de **6 dígitos** (ej. `739148`, **nunca `123456` ni `4355`**).
3. **Links que vas a compartir:**
   * **Para el iPad (Pantalla TV):** `https://<TU-DOMINIO-RENDER>/s/china-demo/tv`
   * **Para el iPhone (Panel de Control Web App):** `https://<TU-DOMINIO-RENDER>/s/china-demo` (e indicarle su PIN de 6 dígitos por separado).

---

## 2. Mensaje listo para enviar al contacto en China (简体中文)

> **Remote Board 测试指南（iPhone 控制端 + iPad 电视大屏）**
>
> 您好！您可以直接通过 Safari 浏览器在 **iPad（模拟门店电视屏）** 和 **iPhone（模拟店主手机遥控端）** 上体验 Remote Board 智能商业数字标牌系统，无需安装任何软件：
>
> **第 1 步 — 在 iPad 上打开电视大屏（横向放置效果最佳）：**
> 1. 用 iPad 的 Safari 打开大屏链接：`https://<TU-DOMINIO>/s/china-demo/tv`
> 2. 将 iPad 横屏摆放，点击右下角 **全屏图标**（或添加到主屏幕）即可全屏轮播门店海报与收款方式看板。
>
> **第 2 步 — 在 iPhone 上打开手机控制后台：**
> 1. 用 iPhone 的 Safari 打开控制链接：`https://<TU-DOMINIO>/s/china-demo`
> 2. 输入您的 6 位安全 PIN 码（`XXXXXX`）登录后台。
> 3. **推荐体验功能：**
>    * **促销海报（促销海报标签页）：** 点击一键快捷模板（内置 **🏮 春节大吉**、**🛍️ 双11狂欢**、**🥮 中秋礼盒**、**📋 今日菜单**，全部采用人民币 `¥` 标价），修改标题或价格后点击 **保存并推送至电视**，iPad 将在 **1 秒内实时刷新**。
>    * **收款方式（收款方式标签页）：** 自由开启或关闭 **微信支付、支付宝、中国银联、VISA、Mastercard、现金**，点击保存后立即在 iPad 大屏展示。
>    * **实时遥控（顶部遥控栏）：** 可直接暂停轮播、切换上一页/下一页或调整每页停留时间。

---

## 3. Version in English (if needed)

> **Remote Board Quick Test Guide (iPhone Controller + iPad TV Display)**
>
> 1. **On your iPad (TV Display — Landscape mode):**
>    * Open `https://<YOUR-DOMAIN>/s/china-demo/tv` in Safari and hold the iPad horizontally to see the live 16:9 signage screen.
> 2. **On your iPhone (Mobile Control Panel):**
>    * Open `https://<YOUR-DOMAIN>/s/china-demo` in Safari and sign in with your 6-digit PIN (`XXXXXX`).
>    * Try creating a promo from the **Quick Templates** (includes Chinese festive themes & `¥` pricing), toggling **Payment Methods** (WeChat Pay, Alipay, UnionPay, VISA, Mastercard, Cash), and using the **Live TV Remote** (Pause / Next / Prev) — your iPad will update instantaneously in real time!
