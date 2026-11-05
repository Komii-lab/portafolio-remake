package engineer.mp.admin

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class AdminApp : Application() {

    companion object {
        const val CHANNEL_SECURITY = "channel_security"
        const val CHANNEL_MESSAGES = "channel_messages"
        const val CHANNEL_BUSINESS = "channel_business"
        const val CHANNEL_ANALYTICS = "channel_analytics"
        const val CHANNEL_SERVICE = "channel_service"

        const val PREFS_NAME = "mp_admin_prefs"
        const val KEY_SERVER_URL = "server_url"
        const val KEY_API_TOKEN = "api_token"
        const val KEY_BIOMETRIC_ENABLED = "biometric_enabled"

        // Producción por defecto. El token se configura desde Ajustes con el
        // valor que muestra el panel web; nunca se embebe en el APK.
        const val DEFAULT_SERVER_URL = "https://marlon-pecho.vercel.app"
        const val DEFAULT_API_TOKEN = ""

        fun triggerImmediateSync(context: Context) {
            val req = OneTimeWorkRequestBuilder<NotificationWorker>().build()
            WorkManager.getInstance(context).enqueue(req)
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannels()
        startBackgroundService()
        scheduleNotificationWorker()
    }

    private fun startBackgroundService() {
        try {
            AdminNotificationService.startService(this)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            // 0. Canal del Servicio Foreground (silencioso)
            val serviceChannel = NotificationChannel(
                CHANNEL_SERVICE,
                "Servicio de Segundo Plano",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Mantiene el monitor de notificaciones activo permanentemente"
                setShowBadge(false)
            }

            // 1. Alertas de Seguridad
            val securityChannel = NotificationChannel(
                CHANNEL_SECURITY,
                "Alertas de Seguridad (Intrusiones)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notificaciones críticas de intentos de intrusión y bloqueos IP"
                enableLights(true)
                enableVibration(true)
            }

            // 2. Mensajes de Contacto
            val messagesChannel = NotificationChannel(
                CHANNEL_MESSAGES,
                "Mensajes de Contacto",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notificaciones de nuevos mensajes enviados desde el portafolio"
                enableLights(true)
                enableVibration(true)
            }

            // 3. Interacciones de Negocio (WhatsApp, CV, Correo)
            val businessChannel = NotificationChannel(
                CHANNEL_BUSINESS,
                "Interacciones de Negocio",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Clics en WhatsApp, descargas de CV y consultas directas"
            }

            // 4. Analítica y Resumen Diario
            val analyticsChannel = NotificationChannel(
                CHANNEL_ANALYTICS,
                "Analítica y Resumen Diario",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Visitas destacadas a proyectos y resumen del día"
            }

            manager.createNotificationChannels(
                listOf(serviceChannel, securityChannel, messagesChannel, businessChannel, analyticsChannel)
            )
        }
    }

    private fun scheduleNotificationWorker() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val periodicWork = PeriodicWorkRequestBuilder<NotificationWorker>(15, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "MPAdminNotificationWorker",
            ExistingPeriodicWorkPolicy.KEEP,
            periodicWork
        )
    }
}
