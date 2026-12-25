package com.swgames.lumo

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import java.util.Locale
import java.util.concurrent.TimeUnit

// Notificação local: lembra o jogador de voltar quando ele fica um tempo sem abrir o jogo.
class Lembrete(ctx: Context, p: WorkerParameters) : Worker(ctx, p) {
    override fun doWork(): Result { mostrar(applicationContext, inputData.getInt("tipo", 1)); return Result.success() }

    companion object {
        const val CANAL = "lembretes"
        fun canal(ctx: Context) {
            if (Build.VERSION.SDK_INT >= 26) {
                val pt = Locale.getDefault().language == "pt"
                val c = NotificationChannel(CANAL, if (pt) "Lembretes" else "Reminders", NotificationManager.IMPORTANCE_DEFAULT)
                ctx.getSystemService(NotificationManager::class.java).createNotificationChannel(c)
            }
        }
        // chamado quando o jogador sai do jogo: reagenda para 1 dia e 3 dias depois
        fun agendar(ctx: Context) {
            val wm = WorkManager.getInstance(ctx)
            wm.enqueueUniqueWork("lembrete1", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<Lembrete>().setInitialDelay(24, TimeUnit.HOURS).setInputData(workDataOf("tipo" to 1)).build())
            wm.enqueueUniqueWork("lembrete3", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<Lembrete>().setInitialDelay(72, TimeUnit.HOURS).setInputData(workDataOf("tipo" to 3)).build())
        }
        // energia cheia: agenda para o momento em que recarrega tudo (ou cancela se já está cheia)
        fun energia(ctx: Context, ms: Long) {
            val wm = WorkManager.getInstance(ctx)
            if (ms <= 0) { wm.cancelUniqueWork("energia"); return }
            wm.enqueueUniqueWork("energia", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<Lembrete>().setInitialDelay(ms, TimeUnit.MILLISECONDS).setInputData(workDataOf("tipo" to 5)).build())
        }
        fun mostrar(ctx: Context, tipo: Int) {
            if (Build.VERSION.SDK_INT >= 33 && ctx.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
            canal(ctx)
            val pt = Locale.getDefault().language == "pt"
            val (t, m) = if (tipo == 5) {
                if (pt) "Sua energia está cheia! ⚡" to "Volte e continue guiando a luz. Suas 5 energias estão prontas!" else "Your energy is full! ⚡" to "Come back and keep guiding the light. All 5 energy is ready!"
            } else if (tipo == 1) {
                if (pt) "Os cristais estão apagados" to "Volte e guie a luz! Sua próxima fase está esperando." else "The crystals went dark" to "Come back and guide the light! Your next level is waiting."
            } else {
                if (pt) "Fases novas na Comunidade" to "Jogadores publicaram desafios novos. Será que você consegue?" else "New community levels" to "Players shared new challenges. Can you beat them?"
            }
            val abre = PendingIntent.getActivity(ctx, tipo, Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            val n = NotificationCompat.Builder(ctx, CANAL).setSmallIcon(R.drawable.ic_notif).setContentTitle(t).setContentText(m)
                .setStyle(NotificationCompat.BigTextStyle().bigText(m)).setAutoCancel(true).setContentIntent(abre).build()
            try { NotificationManagerCompat.from(ctx).notify(100 + tipo, n) } catch (_: SecurityException) { }
        }
    }
}
