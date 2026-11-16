package engineer.mp.admin

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.view.View
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import engineer.mp.admin.databinding.ActivityMainBinding
import java.util.concurrent.Executor

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null

    private val filePickerLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK && result.data != null) {
            val data = result.data
            val results: Array<Uri>? = if (data?.clipData != null) {
                val clip = data.clipData!!
                val list = mutableListOf<Uri>()
                for (i in 0 until clip.itemCount) {
                    val uri = clip.getItemAt(i).uri
                    if (uri != null) {
                        list.add(uri)
                    }
                }
                list.toTypedArray()
            } else if (data?.data != null) {
                arrayOf(data.data!!)
            } else {
                null
            }
            fileUploadCallback?.onReceiveValue(results)
        } else {
            fileUploadCallback?.onReceiveValue(null)
        }
        fileUploadCallback = null
    }

    private val requestNotificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            AdminNotificationService.startService(this)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        checkNotificationPermission()
        requestBatteryOptimizationExemption()
        setupListeners()
        setupWebView()

        // Iniciar servicio foreground para notificaciones 24/7
        AdminNotificationService.startService(this)

        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val biometricEnabled = prefs.getBoolean(AdminApp.KEY_BIOMETRIC_ENABLED, true)

        if (biometricEnabled && canAuthenticateBiometrics()) {
            promptBiometricAuthentication()
        } else {
            unlockAndLoad()
        }
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleDeepLink(intent)
    }

    private fun checkNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestNotificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    private fun requestBatteryOptimizationExemption() {
        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val token = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN)
            ?.trim()
            .orEmpty()
        if (token.isEmpty()) return

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
            if (pm != null && !pm.isIgnoringBatteryOptimizations(packageName)) {
                try {
                    val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    startActivity(intent)
                } catch (e: Exception) {
                    // Silenciar si el fabricante bloquea el intent
                }
            }
        }
    }

    private fun setupListeners() {
        binding.btnUnlock.setOnClickListener {
            promptBiometricAuthentication()
        }

        binding.btnServerSettings.setOnClickListener {
            showServerSettingsDialog()
        }

        binding.swipeRefresh.setOnRefreshListener {
            binding.webView.reload()
        }

        // Solo permitir el gesto de refrescar cuando el WebView está arriba;
        // así el desplazamiento normal nunca queda secuestrado por SwipeRefresh.
        binding.swipeRefresh.setOnChildScrollUpCallback { _, _ ->
            binding.webView.scrollY > 0
        }

        binding.btnOpenOffline.setOnClickListener {
            binding.errorView.visibility = View.GONE
            binding.webView.loadUrl(OfflinePortfolioManager.OFFLINE_ENTRY_URL)
        }

        binding.btnRetry.setOnClickListener {
            binding.errorView.visibility = View.GONE
            loadTargetAdminUrl()
        }

        binding.btnChangeServer.setOnClickListener {
            showServerSettingsDialog()
        }
    }

    private fun canAuthenticateBiometrics(): Boolean {
        val biometricManager = BiometricManager.from(this)
        return biometricManager.canAuthenticate(
            BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.BIOMETRIC_WEAK
        ) == BiometricManager.BIOMETRIC_SUCCESS
    }

    private fun promptBiometricAuthentication() {
        val executor: Executor = ContextCompat.getMainExecutor(this)
        val biometricPrompt = BiometricPrompt(
            this,
            executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    super.onAuthenticationSucceeded(result)
                    unlockAndLoad()
                }

                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    super.onAuthenticationError(errorCode, errString)
                    binding.txtStatus.visibility = View.VISIBLE
                    binding.txtStatus.text = "Error biométrico: $errString"
                }

                override fun onAuthenticationFailed() {
                    super.onAuthenticationFailed()
                    binding.txtStatus.visibility = View.VISIBLE
                    binding.txtStatus.text = getString(R.string.biometric_failed)
                }
            }
        )

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle(getString(R.string.biometric_title))
            .setSubtitle(getString(R.string.biometric_subtitle))
            .setDescription(getString(R.string.biometric_description))
            .setNegativeButtonText(getString(R.string.biometric_negative))
            .build()

        biometricPrompt.authenticate(promptInfo)
    }

    private fun unlockAndLoad() {
        // Ocultarlo de inmediato evita que un overlay transparente intercepte
        // los gestos táctiles del WebView.
        binding.lockOverlay.animate().cancel()
        binding.lockOverlay.alpha = 1f
        binding.lockOverlay.visibility = View.GONE
        loadTargetAdminUrl()
    }

    private fun isNetworkAvailable(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val network = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(network) ?: return false
            return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        }
        @Suppress("DEPRECATION")
        return cm.activeNetworkInfo?.isConnected == true
    }

    private fun loadTargetAdminUrl() {
        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val deepLink = intent.getStringExtra("deep_link") ?: intent.getStringExtra("deepLink")

        if (!isNetworkAvailable() && deepLink.isNullOrEmpty()) {
            binding.errorView.visibility = View.GONE
            binding.webView.loadUrl(OfflinePortfolioManager.OFFLINE_ENTRY_URL)
            Toast.makeText(this, "Sin internet: abriendo Portafolio Offline", Toast.LENGTH_SHORT).show()
            return
        }

        // Sincronizar copia offline en segundo plano cuando hay conexión
        if (isNetworkAvailable()) {
            OfflinePortfolioManager.syncInBackground(this, serverUrl)
        }

        val targetUrl = if (!deepLink.isNullOrEmpty()) {
            if (deepLink.startsWith("http")) deepLink else "${serverUrl.trimEnd('/')}$deepLink"
        } else {
            "${serverUrl.trimEnd('/')}/admin"
        }

        binding.errorView.visibility = View.GONE
        binding.webView.loadUrl(targetUrl)
    }

    private fun handleDeepLink(intent: Intent?) {
        val deepLink = intent?.getStringExtra("deep_link") ?: intent?.getStringExtra("deepLink") ?: intent?.data?.path
        if (!deepLink.isNullOrEmpty()) {
            val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
            val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
            val fullUrl = if (deepLink.startsWith("http")) deepLink else "${serverUrl.trimEnd('/')}$deepLink"
            binding.webView.loadUrl(fullUrl)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        binding.webView.isNestedScrollingEnabled = true

        val webSettings: WebSettings = binding.webView.settings
        webSettings.javaScriptEnabled = true
        webSettings.domStorageEnabled = true
        webSettings.databaseEnabled = true
        webSettings.useWideViewPort = true
        webSettings.loadWithOverviewMode = true
        webSettings.setSupportZoom(false)
        webSettings.cacheMode = WebSettings.LOAD_DEFAULT
        webSettings.allowFileAccess = true
        webSettings.userAgentString = "${webSettings.userAgentString} MPAdminAndroidApp/1.0"

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(binding.webView, true)

        binding.webView.setDownloadListener { url, _, _, mimeType, _ ->
            val cleanUrl = url.substringBefore('?')
            if (cleanUrl.endsWith(".apk", ignoreCase = true) || mimeType == "application/vnd.android.package-archive") {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (e: Exception) {
                    Toast.makeText(this, "No se pudo abrir la descarga", Toast.LENGTH_SHORT).show()
                }
            }
        }

        binding.webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress < 100) {
                    binding.progressBar.visibility = View.VISIBLE
                    binding.progressBar.progress = newProgress
                } else {
                    binding.progressBar.visibility = View.GONE
                    binding.swipeRefresh.isRefreshing = false
                }
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = filePathCallback

                val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "*/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }

                try {
                    filePickerLauncher.launch(intent)
                } catch (e: Exception) {
                    fileUploadCallback = null
                    return false
                }
                return true
            }
        }

        binding.webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val url = request?.url?.toString() ?: return null
                if (url.startsWith("https://${OfflinePortfolioManager.OFFLINE_HOST}")) {
                    return OfflinePortfolioManager.interceptRequest(this@MainActivity, url)
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                binding.errorView.visibility = View.GONE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                binding.progressBar.visibility = View.GONE
                binding.swipeRefresh.isRefreshing = false
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
                val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL

                if (url.startsWith("https://${OfflinePortfolioManager.OFFLINE_HOST}")) {
                    return false
                }

                if (url.startsWith(serverUrl) || url.contains("/admin")) {
                    return false
                }

                try {
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                } catch (e: Exception) {
                    return false
                }
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    binding.progressBar.visibility = View.GONE
                    binding.swipeRefresh.isRefreshing = false
                    val failedUrl = request.url?.toString() ?: ""
                    if (!failedUrl.startsWith("https://${OfflinePortfolioManager.OFFLINE_HOST}")) {
                        binding.errorView.visibility = View.VISIBLE
                        binding.txtErrorDetails.text = "No se pudo conectar a:\n$failedUrl\n(${error?.description ?: "Sin conexión"})\n\nPuedes abrir tu Portafolio Offline sin internet."
                    }
                }
            }
        }
    }

    private fun showServerSettingsDialog() {
        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val currentUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val currentToken = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN) ?: AdminApp.DEFAULT_API_TOKEN

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(50, 40, 50, 20)
        }

        val inputUrl = EditText(this).apply {
            hint = "URL del Servidor (ej. https://marlon-pecho.vercel.app)"
            setText(currentUrl)
        }
        val inputToken = EditText(this).apply {
            hint = "Token API para Notificaciones"
            setText(currentToken)
        }

        // Botones de presets rápidos para facilitar el cambio
        val presetsLayout = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(0, 20, 0, 10)
        }

        val btnPresetProd = Button(this).apply {
            text = "Producción"
            textSize = 12f
            setOnClickListener {
                inputUrl.setText("https://marlon-pecho.vercel.app")
            }
        }

        val btnPresetAlt = Button(this).apply {
            text = "Alternativa"
            textSize = 12f
            setOnClickListener {
                inputUrl.setText("https://mp-engineer.vercel.app")
            }
        }

        val btnSyncOffline = Button(this).apply {
            text = "Sincronizar Offline"
            textSize = 12f
            setOnClickListener {
                val url = inputUrl.text.toString().trim().ifEmpty { AdminApp.DEFAULT_SERVER_URL }.trimEnd('/')
                Toast.makeText(this@MainActivity, "Sincronizando portafolio offline...", Toast.LENGTH_SHORT).show()
                OfflinePortfolioManager.syncInBackground(this@MainActivity, url) { ok ->
                    runOnUiThread {
                        Toast.makeText(
                            this@MainActivity,
                            if (ok) "Portafolio offline actualizado ✓" else "No se pudo sincronizar ahora",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }
        }

        val btnOpenOfflineMode = Button(this).apply {
            text = "Ver Offline"
            textSize = 12f
            setOnClickListener {
                binding.errorView.visibility = View.GONE
                binding.webView.loadUrl(OfflinePortfolioManager.OFFLINE_ENTRY_URL)
            }
        }

        presetsLayout.addView(btnPresetProd)
        presetsLayout.addView(btnPresetAlt)
        presetsLayout.addView(btnSyncOffline)
        presetsLayout.addView(btnOpenOfflineMode)

        val txtTip = TextView(this).apply {
            text = "El servicio de notificaciones se conecta a esta URL y revisa novedades cada 8 segundos."
            textSize = 11f
            setTextColor(ContextCompat.getColor(context, R.color.text_secondary))
            setPadding(0, 15, 0, 0)
        }

        layout.addView(inputUrl)
        layout.addView(inputToken)
        layout.addView(presetsLayout)
        layout.addView(txtTip)

        AlertDialog.Builder(this)
            .setTitle("Conexión de MP Admin")
            .setView(layout)
            .setPositiveButton("Guardar y Conectar") { _, _ ->
                val newUrl = inputUrl.text.toString().trim()
                val newToken = inputToken.text.toString().trim()
                val savedUrl = newUrl.ifEmpty { AdminApp.DEFAULT_SERVER_URL }.trimEnd('/')

                prefs.edit()
                    .putString(AdminApp.KEY_SERVER_URL, savedUrl)
                    .putString(AdminApp.KEY_API_TOKEN, newToken.ifEmpty { AdminApp.DEFAULT_API_TOKEN })
                    .apply()

                Toast.makeText(this, "Ajustes guardados. Conectando...", Toast.LENGTH_SHORT).show()
                AdminNotificationService.startService(this)
                requestBatteryOptimizationExemption()
                loadTargetAdminUrl()
            }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (binding.webView.canGoBack()) {
            binding.webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
