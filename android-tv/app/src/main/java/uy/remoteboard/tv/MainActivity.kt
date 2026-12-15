package uy.remoteboard.tv

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var loadingLayout: LinearLayout
    private lateinit var tvStatus: TextView

    private lateinit var prefs: SharedPreferences
    private val handler = Handler(Looper.getMainLooper())
    private var retryRunnable: Runnable? = null
    private var loadTimeoutRunnable: Runnable? = null
    private var retryCount = 0
    private var isPageLoadedSuccessfully = false
    private var hasError = false
    private var triedCacheFallback = false

    companion object {
        const val PREFS_NAME = "rb_tv_prefs"
        const val KEY_SERVER_URL = "server_url"
        const val DEFAULT_URL = "https://remote-board-xf6p.onrender.com/tv"
        const val LEGACY_DEFAULT_URL = "https://kiosko-belvedere.onrender.com/tv"
        const val RETRY_DELAY_MS = 5000L
        const val LOAD_TIMEOUT_MS = 20000L
        const val UPDATE_CHECK_DELAY_MS = 10000L
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        // Pantalla siempre encendida (Kiosk digital signage)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        loadingLayout = findViewById(R.id.loadingLayout)
        tvStatus = findViewById(R.id.tvStatus)

        applyImmersiveFullscreen()
        setupWebView()
        loadTargetUrl()

        // Chequeo silencioso de actualizaciones OTA 10s después del arranque
        handler.postDelayed({
            checkForAppUpdate(silent = true)
        }, UPDATE_CHECK_DELAY_MS)
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
        webView.onResume()
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        webView.destroy()
        super.onDestroy()
    }

    private fun applyImmersiveFullscreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                )
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        // Forzar aceleración por hardware (GPU) para banners y animaciones fluidas en TV Box
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.loadsImagesAutomatically = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        val defaultUserAgent = settings.userAgentString
        settings.userAgentString = "$defaultUserAgent RemoteBoardTV/${BuildConfig.VERSION_NAME}"

        webView.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                return super.onConsoleMessage(consoleMessage)
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                hasError = false
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                cancelLoadTimeout()
                if (hasError) return

                // Verificar que la página cargada sea realmente Remote Board y NO el interstitial
                // de "Application loading / Waking up" que sirve Render durante el cold-start.
                val verifyJs = """
                    (function() {
                        try {
                            var hasRoot = !!document.getElementById('root');
                            var title = (document.title || '').toLowerCase();
                            var bodyText = ((document.body && document.body.innerText) || '').toLowerCase();
                            var isRenderInterstitial =
                                (bodyText.indexOf('render') !== -1 &&
                                    (bodyText.indexOf('loading') !== -1 ||
                                     bodyText.indexOf('waking') !== -1 ||
                                     bodyText.indexOf('starting') !== -1 ||
                                     bodyText.indexOf('spin') !== -1)) ||
                                title.indexOf('application loading') !== -1 ||
                                title.indexOf('502') !== -1 ||
                                title.indexOf('503') !== -1 ||
                                title.indexOf('504') !== -1;
                            return hasRoot && !isRenderInterstitial;
                        } catch (e) {
                            return false;
                        }
                    })();
                """.trimIndent()

                view?.evaluateJavascript(verifyJs) { result ->
                    if (isFinishing || isDestroyed) return@evaluateJavascript
                    val isRealApp = result?.trim() == "true"
                    if (isRealApp) {
                        isPageLoadedSuccessfully = true
                        retryCount = 0
                        cancelRetry()
                        webView.settings.cacheMode = WebSettings.LOAD_DEFAULT
                        loadingLayout.animate()
                            .alpha(0f)
                            .setDuration(400)
                            .withEndAction {
                                loadingLayout.visibility = View.GONE
                                loadingLayout.alpha = 1f
                            }
                            .start()
                    } else if (!isPageLoadedSuccessfully) {
                        // Render devolvió su pantalla temporal de encendido: detener su loop interno
                        // y reintentar limpiamente desde la app nativa.
                        hasError = true
                        webView.stopLoading()
                        scheduleAutoRetry("Despertando servidor en la nube...")
                    }
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                val statusCode = errorResponse?.statusCode ?: 0
                if (request?.isForMainFrame == true && statusCode >= 500) {
                    if (isPageLoadedSuccessfully) {
                        return
                    }
                    hasError = true
                    cancelLoadTimeout()
                    webView.stopLoading()
                    scheduleAutoRetry("Servidor iniciando (HTTP $statusCode)...")
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    // Si el tablero ya estaba visible en pantalla, jamás taparlo por cortes del Hotspot
                    if (isPageLoadedSuccessfully) {
                        return
                    }
                    cancelLoadTimeout()
                    // Si falló con red, intentar inmediatamente servir desde caché offline antes de reintentar
                    if (!triedCacheFallback) {
                        triedCacheFallback = true
                        webView.settings.cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK
                        webView.loadUrl(getTargetUrl())
                        return
                    }
                    hasError = true
                    scheduleAutoRetry("Sin respuesta del servidor...")
                }
            }
        }
    }

    private fun getTargetUrl(): String {
        val saved = prefs.getString(KEY_SERVER_URL, null)?.trim()
        if (saved.isNullOrEmpty() || saved.startsWith("https://kiosko-belvedere.onrender.com")) {
            return DEFAULT_URL
        }
        return saved
    }

    private fun getServerOrigin(): String {
        return try {
            val uri = Uri.parse(getTargetUrl())
            val portPart = if (uri.port != -1) ":${uri.port}" else ""
            "${uri.scheme}://${uri.host}$portPart"
        } catch (_: Exception) {
            "https://remote-board-xf6p.onrender.com"
        }
    }

    private fun isNetworkAvailable(): Boolean {
        return try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val net = cm.activeNetwork ?: return false
                val caps = cm.getNetworkCapabilities(net) ?: return false
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            } else {
                @Suppress("DEPRECATION")
                cm.activeNetworkInfo?.isConnected == true
            }
        } catch (_: Exception) {
            false
        }
    }

    private fun cancelRetry() {
        retryRunnable?.let { handler.removeCallbacks(it) }
        retryRunnable = null
    }

    private fun cancelLoadTimeout() {
        loadTimeoutRunnable?.let { handler.removeCallbacks(it) }
        loadTimeoutRunnable = null
    }

    private fun loadTargetUrl() {
        cancelRetry()
        cancelLoadTimeout()

        val url = getTargetUrl()
        val online = isNetworkAvailable()
        triedCacheFallback = !online
        webView.settings.cacheMode = when {
            !online -> WebSettings.LOAD_CACHE_ELSE_NETWORK
            retryCount > 0 -> WebSettings.LOAD_NO_CACHE
            else -> WebSettings.LOAD_DEFAULT
        }
        tvStatus.text = when {
            !online -> "Iniciando en modo offline (sin Wi-Fi)..."
            retryCount > 0 -> "Despertando servidor... (Intento ${retryCount + 1})"
            else -> "Conectando con el servidor..."
        }
        loadingLayout.visibility = View.VISIBLE
        hasError = false

        // Watchdog de 20s: si Render mantiene el socket abierto durante el cold-start
        // sin completar ni dar error, corta y reintenta limpiamente.
        if (online && !isPageLoadedSuccessfully) {
            val timeoutTask = Runnable {
                if (!isPageLoadedSuccessfully && !isFinishing && !isDestroyed) {
                    hasError = true
                    webView.stopLoading()
                    scheduleAutoRetry("El servidor está demorando en iniciar...")
                }
            }
            loadTimeoutRunnable = timeoutTask
            handler.postDelayed(timeoutTask, LOAD_TIMEOUT_MS)
        }

        webView.loadUrl(url)
    }

    private fun scheduleAutoRetry(reason: String = "Reconectando con el servidor...") {
        retryCount++
        cancelLoadTimeout()
        cancelRetry()
        loadingLayout.visibility = View.VISIBLE
        tvStatus.text = "$reason Reintentando en 5s... (Intento $retryCount)"

        val task = Runnable {
            loadTargetUrl()
        }
        retryRunnable = task
        handler.postDelayed(task, RETRY_DELAY_MS)
    }

    // Soporte para Control Remoto de Android TV (D-Pad, flechas, números y menú)
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN) {
            when (event.keyCode) {
                KeyEvent.KEYCODE_MENU -> {
                    showQuickSettingsDialog()
                    return true
                }
                KeyEvent.KEYCODE_BACK -> {
                    if (event.isLongPress) {
                        showQuickSettingsDialog()
                        return true
                    }
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }

    private fun showQuickSettingsDialog() {
        val options = arrayOf(
            "Recargar Tablero",
            "Cambiar URL del Servidor",
            "Desvincular Pantalla (Restablecer PIN)",
            "Buscar Actualizaciones (v${BuildConfig.VERSION_NAME})",
            "Cancelar"
        )

        AlertDialog.Builder(this)
            .setTitle("Configuración de Pantalla TV")
            .setItems(options) { dialog, which ->
                when (which) {
                    0 -> webView.reload()
                    1 -> showChangeUrlDialog()
                    2 -> {
                        webView.evaluateJavascript(
                            "localStorage.removeItem('kb_tv_store_slug'); window.location.reload();",
                            null
                        )
                    }
                    3 -> checkForAppUpdate(silent = false)
                    else -> dialog.dismiss()
                }
            }
            .show()
    }

    private fun showChangeUrlDialog() {
        val input = EditText(this)
        input.setText(getTargetUrl())
        input.setSelectAllOnFocus(true)

        AlertDialog.Builder(this)
            .setTitle("URL del Servidor")
            .setView(input)
            .setPositiveButton("Guardar y Conectar") { _, _ ->
                val newUrl = input.text.toString().trim()
                if (newUrl.isNotEmpty()) {
                    prefs.edit().putString(KEY_SERVER_URL, newUrl).apply()
                    loadTargetUrl()
                }
            }
            .setNegativeButton("Restablecer Default") { _, _ ->
                prefs.edit().putString(KEY_SERVER_URL, DEFAULT_URL).apply()
                loadTargetUrl()
            }
            .show()
    }

    // ============================================================================
    // AUTO-ACTUALIZACIÓN OTA DEL APK
    // ============================================================================
    private fun checkForAppUpdate(silent: Boolean) {
        if (!silent) {
            Toast.makeText(this, "Buscando actualizaciones...", Toast.LENGTH_SHORT).show()
        }

        Thread {
            try {
                val endpoint = "${getServerOrigin()}/api/tv/version"
                val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 6000
                    readTimeout = 6000
                    requestMethod = "GET"
                }

                if (conn.responseCode != HttpURLConnection.HTTP_OK) {
                    conn.disconnect()
                    if (!silent) {
                        runOnUiThread {
                            Toast.makeText(this, "No se pudo consultar actualizaciones", Toast.LENGTH_SHORT).show()
                        }
                    }
                    return@Thread
                }

                val body = conn.inputStream.bufferedReader().use { it.readText() }
                conn.disconnect()

                val json = JSONObject(body)
                val remoteCode = json.optInt("versionCode", 1)
                val remoteName = json.optString("versionName", "1.0.0")
                val downloadUrl = json.optString("downloadUrl", "${getServerOrigin()}/apk")

                runOnUiThread {
                    if (isFinishing || isDestroyed) return@runOnUiThread
                    if (remoteCode > BuildConfig.VERSION_CODE) {
                        AlertDialog.Builder(this)
                            .setTitle("Nueva versión disponible (v$remoteName)")
                            .setMessage("Hay una actualización de Remote Board TV lista para instalar. ¿Querés descargarla e instalarla ahora?")
                            .setPositiveButton("Actualizar Ahora") { _, _ ->
                                downloadAndInstallApk(downloadUrl)
                            }
                            .setNegativeButton("Más Tarde", null)
                            .show()
                    } else if (!silent) {
                        Toast.makeText(
                            this,
                            "Ya tenés la última versión (v${BuildConfig.VERSION_NAME})",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            } catch (_: Exception) {
                if (!silent) {
                    runOnUiThread {
                        Toast.makeText(this, "Error buscando actualizaciones", Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }.start()
    }

    private fun openConnectionFollowingRedirects(startUrl: String, maxRedirects: Int = 5): HttpURLConnection {
        var currentUrl = startUrl
        var redirects = 0
        while (redirects < maxRedirects) {
            val conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = 15000
                readTimeout = 30000
                requestMethod = "GET"
            }
            val code = conn.responseCode
            if (code == HttpURLConnection.HTTP_MOVED_TEMP ||
                code == HttpURLConnection.HTTP_MOVED_PERM ||
                code == HttpURLConnection.HTTP_SEE_OTHER ||
                code == 307 || code == 308
            ) {
                val location = conn.getHeaderField("Location")
                conn.disconnect()
                if (location.isNullOrBlank()) throw IllegalStateException("Redirect sin Location")
                currentUrl = location
                redirects++
            } else {
                return conn
            }
        }
        throw IllegalStateException("Demasiados redirects al descargar el APK")
    }

    private fun downloadAndInstallApk(downloadUrl: String) {
        Toast.makeText(this, "Descargando actualización...", Toast.LENGTH_LONG).show()

        Thread {
            try {
                val updatesDir = File(cacheDir, "updates").apply { mkdirs() }
                val apkFile = File(updatesDir, "remote-board-tv.apk")

                val conn = openConnectionFollowingRedirects(downloadUrl)
                if (conn.responseCode != HttpURLConnection.HTTP_OK) {
                    conn.disconnect()
                    throw IllegalStateException("HTTP ${conn.responseCode}")
                }

                conn.inputStream.use { input ->
                    FileOutputStream(apkFile).use { output ->
                        input.copyTo(output)
                    }
                }
                conn.disconnect()

                val apkUri = FileProvider.getUriForFile(
                    this,
                    "${BuildConfig.APPLICATION_ID}.fileprovider",
                    apkFile
                )

                val installIntent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(apkUri, "application/vnd.android.package-archive")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                runOnUiThread {
                    startActivity(installIntent)
                }
            } catch (e: Exception) {
                runOnUiThread {
                    Toast.makeText(
                        this,
                        "No se pudo descargar la actualización: ${e.message}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }.start()
    }
}
