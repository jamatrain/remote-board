package uy.remoteboard.tv

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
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
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var loadingLayout: LinearLayout
    private lateinit var tvStatus: TextView

    private lateinit var prefs: SharedPreferences
    private val handler = Handler(Looper.getMainLooper())
    private var retryCount = 0
    private var isPageLoadedSuccessfully = false
    private var hasError = false

    companion object {
        const val PREFS_NAME = "rb_tv_prefs"
        const val KEY_SERVER_URL = "server_url"
        const val DEFAULT_URL = "https://kiosko-belvedere.onrender.com/tv"
        const val RETRY_DELAY_MS = 5000L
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
        settings.userAgentString = "$defaultUserAgent RemoteBoardTV/1.0"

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
                if (!hasError) {
                    isPageLoadedSuccessfully = true
                    retryCount = 0
                    loadingLayout.animate()
                        .alpha(0f)
                        .setDuration(400)
                        .withEndAction {
                            loadingLayout.visibility = View.GONE
                            loadingLayout.alpha = 1f
                        }
                        .start()
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    hasError = true
                    scheduleAutoRetry()
                }
            }
        }
    }

    private fun getTargetUrl(): String {
        return prefs.getString(KEY_SERVER_URL, DEFAULT_URL) ?: DEFAULT_URL
    }

    private fun loadTargetUrl() {
        val url = getTargetUrl()
        tvStatus.text = "Conectando con el servidor..."
        loadingLayout.visibility = View.VISIBLE
        webView.loadUrl(url)
    }

    private fun scheduleAutoRetry() {
        retryCount++
        loadingLayout.visibility = View.VISIBLE
        tvStatus.text = "Reconectando en 5 segundos... (Intento $retryCount)"

        handler.removeCallbacksAndMessages(null)
        handler.postDelayed({
            loadTargetUrl()
        }, RETRY_DELAY_MS)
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
            "Cancelar"
        )

        AlertDialog.Builder(this)
            .setTitle("Configuración de Pantalla TV")
            .setItems(options) { dialog, which ->
                when (which) {
                    0 -> {
                        webView.reload()
                    }
                    1 -> {
                        showChangeUrlDialog()
                    }
                    2 -> {
                        // Limpiar almacenamiento local del WebView para desvincular
                        webView.evaluateJavascript(
                            "localStorage.removeItem('kb_tv_store_slug'); window.location.reload();",
                            null
                        )
                    }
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
}
