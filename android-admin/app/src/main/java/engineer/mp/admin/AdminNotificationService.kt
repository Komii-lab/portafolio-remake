package engineer.mp.admin

import android.app.Notification
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.RingtoneManager
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class AdminNotificationService : Service() {

    private val serviceJob = SupervisorJob()
    private val serviceScope = CoroutineScope(Dispatchers.IO + serviceJob)

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .build()

    companion object {
        const val SERVICE_NOTIF_ID = 9001

        fun startService(context: Context) {
            val prefs = context.getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
            val token = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN)
                ?.trim()
                .orEmpty()
            if (token.isEmpty()) return

            val intent = Intent(context, AdminNotificationService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        startForeground(SERVICE_NOTIF_ID, createForegroundNotification())
        startPollingLoop()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        return START_STICKY
    }

    private fun createForegroundNotification(): Notification {
        val launchIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, AdminApp.CHANNEL_SERVICE)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("MP Admin Activo")
            .setContentText("Monitor de mensajes y seguridad en tiempo real")
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setOngoing(true)
            .setContentIntent(pendingIntent)
            .build()
    }

    private fun startPollingLoop() {
        serviceScope.launch {
            while (isActive) {
                try {
                    pollFeed()
                } catch (e: Exception) {
                    // Silenciar fallas transitorias de red
                }
                delay(8000) // Consultar cada 8 segundos para notificaciones instantáneas
            }
        }
    }

    private fun pollFeed() {
        val prefs = getSharedPreferences(AdminApp.PREFS_NAME, Context.MODE_PRIVATE)
        val serverUrl = prefs.getString(AdminApp.KEY_SERVER_URL, AdminApp.DEFAULT_SERVER_URL) ?: AdminApp.DEFAULT_SERVER_URL
        val token = prefs.getString(AdminApp.KEY_API_TOKEN, AdminApp.DEFAULT_API_TOKEN) ?: AdminApp.DEFAULT_API_TOKEN

        if (token.isBlank()) return

        val feedUrl = "${serverUrl.trimEnd('/')}/api/admin/mobile-feed?token=$token"

        val request = Request.Builder()
            .url(feedUrl)
            .header("Authorization", "Bearer $token")
            .build()

        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return

            val body = response.body?.string() ?: return
            val json = JSONObject(body)
            if (!json.optBoolean("success", false)) return

            val notifsArray = json.optJSONArray("notifications") ?: return
            val notifiedSet = prefs.getStringSet("notified_ids", mutableSetOf())?.toMutableSet() ?: mutableSetOf()
            val newNotified = notifiedSet.toMutableSet()

            for (i in 0 until notifsArray.length()) {
                val item = notifsArray.getJSONObject(i)
                val id = item.optString("id")
                if (id.isEmpty() || notifiedSet.contains(id)) {
                    continue
                }

                val channel = item.optString("channel", AdminApp.CHANNEL_MESSAGES)
                val title = item.optString("title", "MP Admin")
                val message = item.optString("message", "")
                val deepLink = item.optString("deepLink", "/admin")
                val priority = item.optString("priority", "high")

                postNotification(id, channel, title, message, deepLink, priority)
                newNotified.add(id)
            }

            if (newNotified.size > notifiedSet.size) {
                val trimmed = if (newNotified.size > 200) newNotified.toList().takeLast(100).toSet() else newNotified
                prefs.edit().putStringSet("notified_ids", trimmed).apply()
            }
        }
    }

    private fun postNotification(
        id: String,
        channel: String,
        title: String,
        message: String,
        deepLink: String,
        priority: String
    ) {
        val targetIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("deep_link", deepLink)
        }

        val pendingIntent = PendingIntent.getActivity(
            this,
            id.hashCode(),
            targetIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)

        val builder = NotificationCompat.Builder(this, channel)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setSound(soundUri)
            .setVibrate(longArrayOf(0, 350, 150, 350))
            .setPriority(if (priority == "high") NotificationCompat.PRIORITY_MAX else NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)

        try {
            val manager = NotificationManagerCompat.from(this)
            manager.notify(id.hashCode(), builder.build())
        } catch (e: SecurityException) {
            // Permiso denegado por el usuario
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceJob.cancel()
        val restartIntent = Intent(applicationContext, BootReceiver::class.java).apply {
            action = "engineer.mp.admin.RESTART_SERVICE"
        }
        sendBroadcast(restartIntent)
    }
}
