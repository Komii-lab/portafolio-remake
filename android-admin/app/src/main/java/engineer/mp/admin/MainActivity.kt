package engineer.mp.admin

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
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
        if (!isGranted) {
            Toast.makeText(this, "Permiso de notificaciones denegado", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        checkNotificationPermission()
        setupListeners()
        setupWebView()

        // Sincronización inmediata de eventos al abrir
        AdminApp.triggerImmediateSync(this)

        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val biometricEnabled = prefs.getBoolean(AdminApp.KEY_BIOMETRIC_ENABLED, true)

        if (biometricEnabled && canAuthenticateBiometrics()) {
            promptBiometricAuthentication()
        } else {
            unlockAndLoad()
        }
    }

    private fun checkNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestNotificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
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
        binding.lockOverlay.animate().alpha(0f).setDuration(250).withEndAction {
            binding.lockOverlay.visibility = View.GONE
        }.start()

        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val deepLink = intent.getStringExtra("deepLink")

        val targetUrl = if (!deepLink.isNullOrEmpty()) {
            if (deepLink.startsWith("http")) deepLink else "${serverUrl.trimEnd('/')}$deepLink"
        } else {
            "${serverUrl.trimEnd('/')}/admin"
        }

        binding.webView.loadUrl(targetUrl)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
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

        // Los enlaces de descarga del APK se abren en el navegador del sistema.
        binding.webView.setDownloadListener { url, _, _, mimeType, _ ->
            if (url.endsWith(".apk", ignoreCase = true) || mimeType == "application/vnd.android.package-archive") {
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
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
                val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL

                if (url.startsWith(serverUrl) || url.contains("/admin")) {
                    return false
                }

                // Enlaces externos (WhatsApp, etc.) se abren en la app correspondiente
                try {
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                } catch (e: Exception) {
                    return false
                }
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                binding.swipeRefresh.isRefreshing = false
            }
        }
    }

    private fun showServerSettingsDialog() {
        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val currentUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val currentToken = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN) ?: AdminApp.DEFAULT_API_TOKEN
        val currentBio = prefs.getBoolean(AdminApp.KEY_BIOMETRIC_ENABLED, true)

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(50, 40, 50, 20)
        }

        val inputUrl = EditText(this).apply {
            hint = "URL del Servidor (ej. https://marlon-pecho.vercel.app)"
            setText(currentUrl)
        }
        val inputToken = EditText(this).apply {
            hint = "Token API para Notificaciones (opcional)"
            setText(currentToken)
        }

        layout.addView(inputUrl)
        layout.addView(inputToken)

        AlertDialog.Builder(this)
            .setTitle("⚙️ Ajustes de MP Admin")
            .setView(layout)
            .setPositiveButton("Guardar") { _, _ ->
                val newUrl = inputUrl.text.toString().trim()
                val newToken = inputToken.text.toString().trim()
                val savedUrl = newUrl.ifEmpty { AdminApp.DEFAULT_SERVER_URL }.trimEnd('/')

                prefs.edit()
                    .putString(AdminApp.KEY_SERVER_URL, savedUrl)
                    .putString(AdminApp.KEY_API_TOKEN, newToken)
                    .apply()

                Toast.makeText(this, "Ajustes guardados", Toast.LENGTH_SHORT).show()
                AdminApp.triggerImmediateSync(this)
                binding.webView.loadUrl("$savedUrl/admin")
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
