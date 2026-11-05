package engineer.mp.admin

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class NotificationWorker(
    private val context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    override suspend fun doWork(): Result {
        val prefs = context.getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val token = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN) ?: AdminApp.DEFAULT_API_TOKEN

        // Sin token configurado no hay nada que consultar todavía.
        if (token.isEmpty()) return Result.success()

        val feedUrl = "${serverUrl.trimEnd('/')}/api/admin/mobile-feed?token=$token"

        try {
            val requestBuilder = Request.Builder().url(feedUrl)
            if (token.isNotEmpty()) {
                requestBuilder.header("Authorization", "Bearer $token")
            }

            val response = client.newCall(requestBuilder.build()).execute()
            // Un token inválido no se arregla reintentando: evita bucles de batería.
            if (response.code == 401 || response.code == 403) {
                return Result.success()
            }
            if (!response.isSuccessful) {
                return Result.retry()
            }

            val body = response.body?.string() ?: return Result.success()
            val json = JSONObject(body)
            if (!json.optBoolean("success", false)) {
                return Result.success()
            }

            val notifsArray = json.optJSONArray("notifications")
            val notifiedSet = prefs.getStringSet("notified_ids", mutableSetOf())?.toMutableSet() ?: mutableSetOf()
            val newNotified = notifiedSet.toMutableSet()

            if (notifsArray != null) {
                for (i in 0 until notifsArray.length()) {
                    val item = notifsArray.getJSONObject(i)
                    val id = item.optString("id")
                    if (id.isEmpty() || notifiedSet.contains(id)) {
                        continue
                    }

                    val channel = item.optString("channel", AdminApp.CHANNEL_MESSAGES)
                    val title = item.optString("title", "Alerta MP Admin")
                    val message = item.optString("message", "")
                    val deepLink = item.optString("deepLink", "/admin")
                    val priority = item.optString("priority", "default")

                    showNotification(
                        id = id.hashCode(),
                        channelId = channel,
                        title = title,
                        message = message,
                        deepLink = deepLink,
                        highPriority = priority == "high"
                    )

                    newNotified.add(id)
                }
            }

            // Guardar historial de notificados (mantener últimos 200)
            if (newNotified.size > 200) {
                val trimmed = newNotified.toList().takeLast(150).toSet()
                prefs.edit().putStringSet("notified_ids", trimmed).apply()
            } else {
                prefs.edit().putStringSet("notified_ids", newNotified).apply()
            }

            return Result.success()
        } catch (e: Exception) {
            e.printStackTrace()
            return Result.retry()
        }
    }

    private fun showNotification(
        id: Int,
        channelId: String,
        title: String,
        message: String,
        deepLink: String,
        highPriority: Boolean
    ) {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("deepLink", deepLink)
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(if (highPriority) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)

        try {
            NotificationManagerCompat.from(context).notify(id, builder.build())
        } catch (ignored: SecurityException) {
            // Android 13 POST_NOTIFICATIONS permission not yet granted
        }
    }
}
