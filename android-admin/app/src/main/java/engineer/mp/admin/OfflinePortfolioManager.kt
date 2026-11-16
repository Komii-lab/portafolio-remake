package engineer.mp.admin

import android.content.Context
import android.webkit.WebResourceResponse
import org.json.JSONArray
import org.json.JSONObject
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
                    val urlCache = mutableMapOf<String, String>()

                    val localizeUrl: (String?) -> String? = { rawUrl ->
                        if (rawUrl.isNullOrBlank()) {
                            rawUrl
                        } else if (rawUrl.startsWith("data:image/")) {
                            rawUrl
                        } else if (urlCache.containsKey(rawUrl)) {
                            urlCache[rawUrl]
                        } else {
                            val absoluteUrl = when {
                                rawUrl.startsWith("http://") || rawUrl.startsWith("https://") -> rawUrl
                                rawUrl.startsWith("/") -> "$cleanBase$rawUrl"
                                else -> null
                            }
                            if (absoluteUrl != null) {
                                val cachedName = downloadMediaIfNeeded(absoluteUrl, mediaDir)
                                if (cachedName != null) {
                                    val local = "https://$OFFLINE_HOST/offline-media/$cachedName"
                                    urlCache[rawUrl] = local
                                    local
                                } else {
                                    rawUrl
                                }
                            } else {
                                rawUrl
                            }
                        }
                    }

                    // 1. CV URL
                    val cvUrl = root.optString("cvUrl", "")
                    if (cvUrl.isNotBlank()) {
                        localizeUrl(cvUrl)?.let { root.put("cvUrl", it) }
                    }

                    // 2. Hero Images
                    val heroImages = root.optJSONArray("heroImages")
                    if (heroImages != null) {
                        for (i in 0 until heroImages.length()) {
                            val item = heroImages.optJSONObject(i) ?: continue
                            val img = item.optString("image", "")
                            if (img.isNotBlank()) localizeUrl(img)?.let { item.put("image", it) }
                        }
                    }

                    // 3. Testimonials
                    val testimonials = root.optJSONArray("testimonials")
                    if (testimonials != null) {
                        for (i in 0 until testimonials.length()) {
                            val item = testimonials.optJSONObject(i) ?: continue
                            val avatar = item.optString("avatar_url", "")
                            if (avatar.isNotBlank()) localizeUrl(avatar)?.let { item.put("avatar_url", it) }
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
                                    val img = imgObj.optString("image", "")
                                    if (img.isNotBlank()) localizeUrl(img)?.let { imgObj.put("image", it) }
                                }
                            }
                            val cs = proj.optJSONObject("content_structure")
                            if (cs != null) {
                                val logo = cs.optString("official_logo", "")
                                if (logo.isNotBlank()) localizeUrl(logo)?.let { cs.put("official_logo", it) }

                                val sections = cs.optJSONArray("sections")
                                if (sections != null) {
                                    for (s in 0 until sections.length()) {
                                        val sec = sections.optJSONObject(s) ?: continue
                                        val dImg = sec.optString("desktopImage", "")
                                        if (dImg.isNotBlank()) localizeUrl(dImg)?.let { sec.put("desktopImage", it) }

                                        val mImg = sec.optString("mobileImage", "")
                                        if (mImg.isNotBlank()) localizeUrl(mImg)?.let { sec.put("mobileImage", it) }

                                        val secImages = sec.optJSONArray("images")
                                        if (secImages != null) {
                                            for (k in 0 until secImages.length()) {
                                                val sImg = secImages.optString(k, "")
                                                if (sImg.isNotBlank()) localizeUrl(sImg)?.let { secImages.put(k, it) }
                                            }
                                        }
                                        val roles = sec.optJSONArray("roles")
                                        if (roles != null) {
                                            for (r in 0 until roles.length()) {
                                                val role = roles.optJSONObject(r) ?: continue
                                                val roleImgs = role.optJSONArray("images")
                                                if (roleImgs != null) {
                                                    for (ri in 0 until roleImgs.length()) {
                                                        val rImg = roleImgs.optString(ri, "")
                                                        if (rImg.isNotBlank()) localizeUrl(rImg)?.let { roleImgs.put(ri, it) }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    val targetFile = getSyncedDataFile(appContext)
                    val tmpFile = File(targetFile.parentFile, "data.json.tmp")
                    tmpFile.writeText(root.toString(), Charsets.UTF_8)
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
                    if (file.exists() && file.length() > 0) {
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
                readTimeout = 25000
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

        var currentUrl = urlString
        for (hop in 0 until 5) {
            var conn: HttpURLConnection? = null
            try {
                conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 15000
                    readTimeout = 30000
                    instanceFollowRedirects = false
                    setRequestProperty(
                        "User-Agent",
                        "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
                    )
                }
                val code = conn.responseCode
                if (code in 300..399) {
                    val location = conn.getHeaderField("Location") ?: return null
                    currentUrl = URL(URL(currentUrl), location).toString()
                    continue
                }
                if (code in 200..299) {
                    val tmp = File(mediaDir, "$fileName.tmp")
                    conn.inputStream.use { input ->
                        FileOutputStream(tmp).use { output ->
                            input.copyTo(output)
                        }
                    }
                    return if (tmp.length() > 0) {
                        tmp.renameTo(destFile)
                        fileName
                    } else {
                        tmp.delete()
                        null
                    }
                }
                return null
            } catch (_: Exception) {
                return null
            } finally {
                conn?.disconnect()
            }
        }
        return null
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
