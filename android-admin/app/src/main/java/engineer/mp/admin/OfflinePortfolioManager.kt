package engineer.mp.admin

import android.content.Context
import android.webkit.WebResourceResponse
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.Executors

object OfflinePortfolioManager {

    const val OFFLINE_HOST = "offline.mp.engineer"
    const val OFFLINE_ENTRY_URL = "https://$OFFLINE_HOST/index.html"

    private val syncExecutor = Executors.newSingleThreadExecutor()

    @Volatile
    private var isSyncing = false

    fun getOfflineDir(context: Context): File {
        return File(context.filesDir, "offline_portfolio").apply {
            if (!exists()) mkdirs()
        }
    }

    fun getMediaDir(context: Context): File {
        return File(getOfflineDir(context), "media").apply {
            if (!exists()) mkdirs()
        }
    }

    fun getSyncedDataFile(context: Context): File {
        return File(getOfflineDir(context), "data.json")
    }

    fun hasSyncedData(context: Context): Boolean {
        val f = getSyncedDataFile(context)
        return f.exists() && f.length() > 10
    }

    fun syncInBackground(context: Context, serverUrl: String, onDone: ((Boolean) -> Unit)? = null) {
        if (isSyncing) return
        val appContext = context.applicationContext
        val cleanBase = serverUrl.trimEnd('/')

        syncExecutor.execute {
            isSyncing = true
            var ok = false
            try {
                val bundleUrl = "$cleanBase/api/offline-bundle"
                val rawJson = fetchText(bundleUrl)
                if (!rawJson.isNullOrBlank()) {
                    val root = JSONObject(rawJson)
                    val mediaDir = getMediaDir(appContext)
                    val urlMap = mutableMapOf<String, String>()

                    val collectAndDownload: (String?) -> Unit = { rawUrl ->
                        if (!rawUrl.isNullOrBlank() && !urlMap.containsKey(rawUrl)) {
                            val absoluteUrl = when {
                                rawUrl.startsWith("http://") || rawUrl.startsWith("https://") -> rawUrl
                                rawUrl.startsWith("/") -> "$cleanBase$rawUrl"
                                else -> null
                            }
                            if (absoluteUrl != null) {
                                val cachedName = downloadMediaIfNeeded(absoluteUrl, mediaDir)
                                if (cachedName != null) {
                                    urlMap[rawUrl] = "https://$OFFLINE_HOST/offline-media/$cachedName"
                                }
                            }
                        }
                    }

                    // 1. CV URL
                    collectAndDownload(root.optString("cvUrl", ""))

                    // 2. Hero Images
                    val heroImages = root.optJSONArray("heroImages")
                    if (heroImages != null) {
                        for (i in 0 until heroImages.length()) {
                            val item = heroImages.optJSONObject(i) ?: continue
                            collectAndDownload(item.optString("image", ""))
                        }
                    }

                    // 3. Testimonials
                    val testimonials = root.optJSONArray("testimonials")
                    if (testimonials != null) {
                        for (i in 0 until testimonials.length()) {
                            val item = testimonials.optJSONObject(i) ?: continue
                            collectAndDownload(item.optString("avatar_url", ""))
                        }
                    }

                    // 4. Projects (gallery + official_logo + sections)
                    val projects = root.optJSONArray("projects")
                    if (projects != null) {
                        for (i in 0 until projects.length()) {
                            val proj = projects.optJSONObject(i) ?: continue
                            val images = proj.optJSONArray("images")
                            if (images != null) {
                                for (j in 0 until images.length()) {
                                    val imgObj = images.optJSONObject(j) ?: continue
                                    collectAndDownload(imgObj.optString("image", ""))
                                }
                            }
                            val cs = proj.optJSONObject("content_structure")
                            if (cs != null) {
                                collectAndDownload(cs.optString("official_logo", ""))
                                val sections = cs.optJSONArray("sections")
                                if (sections != null) {
                                    for (s in 0 until sections.length()) {
                                        val sec = sections.optJSONObject(s) ?: continue
                                        collectAndDownload(sec.optString("desktopImage", ""))
                                        collectAndDownload(sec.optString("mobileImage", ""))
                                        val secImages = sec.optJSONArray("images")
                                        if (secImages != null) {
                                            for (k in 0 until secImages.length()) {
                                                collectAndDownload(secImages.optString(k, ""))
                                            }
                                        }
                                        val roles = sec.optJSONArray("roles")
                                        if (roles != null) {
                                            for (r in 0 until roles.length()) {
                                                val role = roles.optJSONObject(r) ?: continue
                                                val roleImgs = role.optJSONArray("images")
                                                if (roleImgs != null) {
                                                    for (ri in 0 until roleImgs.length()) {
                                                        collectAndDownload(roleImgs.optString(ri, ""))
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Rewrite remote URLs to offline local URLs inside the JSON
                    var rewrittenJson = root.toString()
                    for ((remote, local) in urlMap) {
                        rewrittenJson = rewrittenJson.replace(remote, local)
                    }

                    val targetFile = getSyncedDataFile(appContext)
                    val tmpFile = File(targetFile.parentFile, "data.json.tmp")
                    tmpFile.writeText(rewrittenJson, Charsets.UTF_8)
                    tmpFile.renameTo(targetFile)
                    ok = true
                }
            } catch (_: Exception) {
                ok = false
            } finally {
                isSyncing = false
                onDone?.invoke(ok)
            }
        }
    }

    fun interceptRequest(context: Context, urlString: String): WebResourceResponse? {
        val cleanPath = urlString.substringAfter("https://$OFFLINE_HOST").substringBefore('?').substringBefore('#')
        val path = if (cleanPath.isEmpty() || cleanPath == "/") "/index.html" else cleanPath

        return try {
            when {
                path == "/data.json" -> {
                    val synced = getSyncedDataFile(context)
                    if (synced.exists() && synced.length() > 10) {
                        WebResourceResponse("application/json", "UTF-8", FileInputStream(synced))
                    } else {
                        val stream = context.assets.open("offline/default-data.json")
                        WebResourceResponse("application/json", "UTF-8", stream)
                    }
                }
                path.startsWith("/offline-media/") -> {
                    val fileName = path.removePrefix("/offline-media/").replace("/", "")
                    val file = File(getMediaDir(context), fileName)
                    if (file.exists()) {
                        WebResourceResponse(guessMimeType(fileName), null, FileInputStream(file))
                    } else {
                        null
                    }
                }
                else -> {
                    val assetRel = path.trimStart('/')
                    val stream = context.assets.open("offline/$assetRel")
                    WebResourceResponse(guessMimeType(assetRel), "UTF-8", stream)
                }
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun fetchText(urlString: String): String? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(urlString).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15000
                readTimeout = 20000
                requestMethod = "GET"
                setRequestProperty("User-Agent", "MPAdminAndroidApp/1.0")
            }
            if (conn.responseCode in 200..299) {
                conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            } else {
                null
            }
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    private fun downloadMediaIfNeeded(urlString: String, mediaDir: File): String? {
        val ext = guessExtension(urlString)
        val fileName = "${sha256(urlString).take(24)}.$ext"
        val destFile = File(mediaDir, fileName)
        if (destFile.exists() && destFile.length() > 0) {
            return fileName
        }

        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(urlString).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15000
                readTimeout = 25000
                instanceFollowRedirects = true
                setRequestProperty("User-Agent", "MPAdminAndroidApp/1.0")
            }
            if (conn.responseCode in 200..299) {
                val tmp = File(mediaDir, "$fileName.tmp")
                conn.inputStream.use { input ->
                    FileOutputStream(tmp).use { output ->
                        input.copyTo(output)
                    }
                }
                if (tmp.length() > 0) {
                    tmp.renameTo(destFile)
                    fileName
                } else {
                    tmp.delete()
                    null
                }
            } else {
                null
            }
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    private fun sha256(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    private fun guessExtension(url: String): String {
        val clean = url.substringBefore('?').substringBefore('#').lowercase()
        return when {
            clean.endsWith(".png") -> "png"
            clean.endsWith(".webp") -> "webp"
            clean.endsWith(".gif") -> "gif"
            clean.endsWith(".svg") -> "svg"
            clean.endsWith(".pdf") -> "pdf"
            clean.endsWith(".jpeg") || clean.endsWith(".jpg") -> "jpg"
            else -> "bin"
        }
    }

    private fun guessMimeType(name: String): String {
        val lower = name.lowercase()
        return when {
            lower.endsWith(".html") -> "text/html"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".js") -> "application/javascript"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".gif") -> "image/gif"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".pdf") -> "application/pdf"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            else -> "application/octet-stream"
        }
    }
}
