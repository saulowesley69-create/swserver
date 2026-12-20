package com.swgames.voxelmundo

import android.Manifest
import android.app.Activity
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.webkit.JavascriptInterface
import androidx.core.app.NotificationCompat
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.util.Calendar
import java.util.concurrent.TimeUnit

// Lembretes do VoxelMundo: 2 por dia (manhã 10h e tarde 17h30), só se a pessoa não jogou nas últimas 3 horas.
// Tudo local, sem servidor. O jogo avisa quando a pessoa joga, o idioma e se já pegou o presente do dia.
object Lembretes {
    const val CANAL = "vm_lembretes_v1"
    private const val TRABALHO = "vm_lembrete"
    private const val PREFS = "vm_lembretes"
    val HORARIOS = listOf(10 * 60, 17 * 60 + 30) // minutos do dia

    fun prefs(c: Context) = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun criarCanal(c: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = c.getSystemService(NotificationManager::class.java) ?: return
        if (nm.getNotificationChannel(CANAL) != null) return
        val nome = when (idioma(c)) { "en" -> "Reminders"; "es" -> "Recordatorios"; "fr" -> "Rappels"; "de" -> "Erinnerungen"; "it" -> "Promemoria"; else -> "Lembretes" }
        val ch = NotificationChannel(CANAL, nome, NotificationManager.IMPORTANCE_DEFAULT)
        val som = Uri.parse("android.resource://" + c.packageName + "/" + R.raw.vm_notif)
        ch.setSound(som, AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
        ch.enableVibration(true)
        nm.createNotificationChannel(ch)
    }

    fun idioma(c: Context): String = prefs(c).getString("lang", null) ?: run {
        val l = java.util.Locale.getDefault().language; if (l in listOf("pt", "en", "es", "fr", "de", "it")) l else "en" }

    fun podeNotificar(c: Context): Boolean {
        if (!prefs(c).getBoolean("on", true)) return false
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
        return true
    }

    // marca o próximo horário (10h ou 17h30)
    fun agendar(c: Context) {
        val agora = Calendar.getInstance()
        val min = agora.get(Calendar.HOUR_OF_DAY) * 60 + agora.get(Calendar.MINUTE)
        val prox = Calendar.getInstance().apply { set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }
        val h = HORARIOS.firstOrNull { it > min + 1 }
        if (h != null) { prox.set(Calendar.HOUR_OF_DAY, h / 60); prox.set(Calendar.MINUTE, h % 60) }
        else { prox.add(Calendar.DAY_OF_YEAR, 1); prox.set(Calendar.HOUR_OF_DAY, HORARIOS[0] / 60); prox.set(Calendar.MINUTE, HORARIOS[0] % 60) }
        val espera = (prox.timeInMillis - agora.timeInMillis).coerceAtLeast(60_000L)
        val req = OneTimeWorkRequestBuilder<LembreteWorker>().setInitialDelay(espera, TimeUnit.MILLISECONDS).build()
        WorkManager.getInstance(c).enqueueUniqueWork(TRABALHO, ExistingWorkPolicy.REPLACE, req)
    }

    private fun hoje(): String { val d = Calendar.getInstance(); return "" + d.get(Calendar.YEAR) + "-" + (d.get(Calendar.MONTH) + 1) + "-" + d.get(Calendar.DAY_OF_MONTH) }

    // escolhe e mostra a mensagem do horário
    fun talvezMostrar(c: Context) {
        if (!podeNotificar(c)) return
        val p = prefs(c); val agora = System.currentTimeMillis()
        val ultima = p.getLong("played", 0L)
        if (ultima == 0L) return // nunca jogou ainda: não incomoda
        if (agora - ultima < 3 * 3600_000L) return // jogou faz pouco
        val diasFora = ((agora - ultima) / 86_400_000L).toInt()
        if (diasFora >= 60) return // sumiu faz muito tempo: para de insistir
        val manha = Calendar.getInstance().get(Calendar.HOUR_OF_DAY) < 14
        if (diasFora >= 30 && (manha || (agora / 86_400_000L) % 2L != 0L)) return // 30+ dias: 1 a cada 2 dias
        val l = idioma(c)
        val versao = try { c.packageManager.getPackageInfo(c.packageName, 0).let { if (Build.VERSION.SDK_INT >= 28) it.longVersionCode else @Suppress("DEPRECATION") it.versionCode.toLong() } } catch (_: Exception) { 0L }
        val n = p.getInt("seq", 0); p.edit().putInt("seq", n + 1).apply()
        val presenteHoje = p.getString("gift", "") == hoje()
        val tipo = when {
            versao > p.getLong("seenVer", versao) && !p.getBoolean("updNotified$versao", false) -> { p.edit().putBoolean("updNotified$versao", true).apply(); "upd" }
            diasFora >= 7 -> listOf("back1", "back2", "back3")[n % 3] // 7+ dias: chama de volta com o Baú de Boas-Vindas
            diasFora >= 3 && !manha -> "miss"
            manha && !presenteHoje -> "gift"
            else -> listOf("tele", "moon", "build", "island", "night")[n % 5]
        }
        val (titulo, texto) = Textos.de(l, tipo)
        criarCanal(c)
        val abrir = Intent(c, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val pi = PendingIntent.getActivity(c, 1, abrir, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val b = NotificationCompat.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_stat_vm)
            .setColor(0xFF4CAF50.toInt())
            .setContentTitle(titulo).setContentText(texto)
            .setStyle(NotificationCompat.BigTextStyle().bigText(texto))
            .setContentIntent(pi).setAutoCancel(true)
            .setSound(Uri.parse("android.resource://" + c.packageName + "/" + R.raw.vm_notif))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
        try { c.getSystemService(NotificationManager::class.java)?.notify(7001, b.build()) } catch (_: SecurityException) { }
    }
}

class LembreteWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {
    override fun doWork(): Result {
        try { Lembretes.talvezMostrar(applicationContext) } catch (_: Exception) { }
        Lembretes.agendar(applicationContext) // marca o próximo
        return Result.success()
    }
}

// ponte com o jogo (window.VMNotif)
class LembretesPonte(private val act: Activity, private val evento: (String) -> Unit) {
    private val p = Lembretes.prefs(act)
    init {
        val v = try { act.packageManager.getPackageInfo(act.packageName, 0).let { if (Build.VERSION.SDK_INT >= 28) it.longVersionCode else @Suppress("DEPRECATION") it.versionCode.toLong() } } catch (_: Exception) { 0L }
        p.edit().putLong("seenVer", v).apply()
        Lembretes.criarCanal(act); Lembretes.agendar(act)
    }
    @JavascriptInterface fun played() { p.edit().putLong("played", System.currentTimeMillis()).apply() }
    @JavascriptInterface fun setLang(l: String) { if (l != p.getString("lang", null)) p.edit().putString("lang", l).apply() }
    @JavascriptInterface fun setGift(dia: String) { p.edit().putString("gift", dia).apply() }
    @JavascriptInterface fun isOn(): Boolean = p.getBoolean("on", true)
    @JavascriptInterface fun allowed(): Boolean = Build.VERSION.SDK_INT < 33 || act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
    @JavascriptInterface fun needsAsk(): Boolean = Build.VERSION.SDK_INT >= 33 && !allowed()
    @JavascriptInterface fun setOn(on: Boolean) {
        p.edit().putBoolean("on", on).apply()
        if (on && !allowed()) ask() else evento(if (on) "on" else "off")
    }
    @JavascriptInterface fun ask() {
        if (Build.VERSION.SDK_INT < 33 || allowed()) { evento("granted"); return }
        act.runOnUiThread { act.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 8) }
    }
    fun resultado(ok: Boolean) { evento(if (ok) "granted" else "denied") }
    // só para testar: mostra uma agora
    @JavascriptInterface fun test() { p.edit().putLong("played", System.currentTimeMillis() - 4 * 3600_000L).apply(); Lembretes.talvezMostrar(act) }
}

object Textos {
    private val T: Map<String, Map<String, Pair<String, String>>> = mapOf(
        "pt" to mapOf(
            "gift" to ("Seu presente do dia chegou" to "Entre no VoxelMundo para pegar o presente. No 7º dia seguido vem o melhor!"),
            "upd" to ("Atualização nova no VoxelMundo" to "Novidades chegaram ao seu mundo. Venha ver o que mudou!"),
            "miss" to ("Seu mundo sente sua falta" to "A Ilha Flutuante ainda está lá esperando. Que tal construir algo hoje?"),
            "tele" to ("Céu limpo hoje à noite" to "Leve o telescópio do Observatório Estelar e procure planetas e cometas."),
            "moon" to ("Noite de lua cheia" to "Nas noites de lua cheia os mobs vêm mais equipados. Topa o desafio?"),
            "build" to ("Hora de construir" to "Uma casa, uma torre ou um castelo? Seu mundo está pronto para a próxima obra."),
            "island" to ("Já achou uma Ilha Flutuante?" to "Elas ficam lá no alto, com cachoeira e baú. Explore e encontre uma!"),
            "night" to ("A noite está chegando" to "Prepare as tochas e a espada. Será que você sobrevive até o amanhecer?"),
            "back1" to ("Seu Baú de Boas-Vindas está pronto" to "Faz tempo que você não aparece! Entre no VoxelMundo e pegue um baú com diamantes e maçãs douradas."),
            "back2" to ("Seu mundo ficou parado esperando você" to "Sua casa, seus baús e seus bichos continuam lá. Volte hoje e ganhe um Baú de Boas-Vindas!"),
            "back3" to ("Os mobs tomaram conta do seu mundo" to "Zumbis e esqueletos estão rondando sua base. Volte, defenda seu mundo e pegue seu Baú de Boas-Vindas!")),
        "en" to mapOf(
            "gift" to ("Your daily gift is here" to "Open VoxelMundo to claim it. The 7th day in a row has the best one!"),
            "upd" to ("New VoxelMundo update" to "New things arrived in your world. Come see what changed!"),
            "miss" to ("Your world misses you" to "The Floating Island is still waiting. How about building something today?"),
            "tele" to ("Clear skies tonight" to "Use the telescope in the Star Observatory to find planets and comets."),
            "moon" to ("Full moon night" to "On full moon nights mobs come better equipped. Up for the challenge?"),
            "build" to ("Time to build" to "A house, a tower or a castle? Your world is ready for the next project."),
            "island" to ("Found a Floating Island yet?" to "They float high up, with a waterfall and a chest. Go find one!"),
            "night" to ("Night is coming" to "Get your torches and sword ready. Can you survive until sunrise?"),
            "back1" to ("Your Welcome Back Chest is ready" to "Long time no see! Open VoxelMundo and claim a chest with diamonds and golden apples."),
            "back2" to ("Your world has been waiting for you" to "Your house, chests and animals are still there. Come back today and get a Welcome Back Chest!"),
            "back3" to ("Mobs have taken over your world" to "Zombies and skeletons are lurking around your base. Come back, defend your world and grab your Welcome Back Chest!")),
        "es" to mapOf(
            "gift" to ("Tu regalo del día llegó" to "Entra en VoxelMundo para recogerlo. ¡El 7º día seguido trae el mejor!"),
            "upd" to ("Nueva actualización de VoxelMundo" to "Llegaron novedades a tu mundo. ¡Ven a ver qué cambió!"),
            "miss" to ("Tu mundo te extraña" to "La Isla Flotante sigue esperando. ¿Qué tal construir algo hoy?"),
            "tele" to ("Cielo despejado esta noche" to "Usa el telescopio del Observatorio Estelar para buscar planetas y cometas."),
            "moon" to ("Noche de luna llena" to "En luna llena los mobs vienen mejor equipados. ¿Aceptas el reto?"),
            "build" to ("Hora de construir" to "¿Una casa, una torre o un castillo? Tu mundo está listo para la próxima obra."),
            "island" to ("¿Ya encontraste una Isla Flotante?" to "Flotan en lo alto, con cascada y cofre. ¡Ve a buscar una!"),
            "night" to ("Se acerca la noche" to "Prepara las antorchas y la espada. ¿Sobrevivirás hasta el amanecer?"),
            "back1" to ("Tu Cofre de Bienvenida está listo" to "¡Hace tiempo que no apareces! Entra en VoxelMundo y recoge un cofre con diamantes y manzanas doradas."),
            "back2" to ("Tu mundo te está esperando" to "Tu casa, tus cofres y tus animales siguen ahí. ¡Vuelve hoy y gana un Cofre de Bienvenida!"),
            "back3" to ("Los mobs se apoderaron de tu mundo" to "Zombis y esqueletos rondan tu base. ¡Vuelve, defiende tu mundo y recoge tu Cofre de Bienvenida!")),
        "fr" to mapOf(
            "gift" to ("Ton cadeau du jour est arrivé" to "Ouvre VoxelMundo pour le récupérer. Le 7e jour d'affilée est le meilleur !"),
            "upd" to ("Nouvelle mise à jour de VoxelMundo" to "Des nouveautés sont arrivées dans ton monde. Viens voir !"),
            "miss" to ("Ton monde s'ennuie de toi" to "L'Île Flottante t'attend toujours. Et si tu construisais quelque chose aujourd'hui ?"),
            "tele" to ("Ciel dégagé ce soir" to "Utilise le télescope de l'Observatoire Stellaire pour trouver planètes et comètes."),
            "moon" to ("Nuit de pleine lune" to "Les nuits de pleine lune, les monstres sont mieux équipés. Tu relèves le défi ?"),
            "build" to ("C'est l'heure de construire" to "Une maison, une tour ou un château ? Ton monde est prêt pour le prochain projet."),
            "island" to ("As-tu trouvé une Île Flottante ?" to "Elles flottent tout en haut, avec cascade et coffre. Pars en chercher une !"),
            "night" to ("La nuit approche" to "Prépare tes torches et ton épée. Survivras-tu jusqu'à l'aube ?"),
            "back1" to ("Ton Coffre de Retour est prêt" to "Ça fait longtemps ! Ouvre VoxelMundo et récupère un coffre avec des diamants et des pommes dorées."),
            "back2" to ("Ton monde t'attend" to "Ta maison, tes coffres et tes animaux sont toujours là. Reviens aujourd'hui et gagne un Coffre de Retour !"),
            "back3" to ("Les monstres ont envahi ton monde" to "Zombies et squelettes rôdent autour de ta base. Reviens, défends ton monde et prends ton Coffre de Retour !")),
        "de" to mapOf(
            "gift" to ("Dein Tagesgeschenk ist da" to "Öffne VoxelMundo und hol es dir. Am 7. Tag in Folge gibt es das beste!"),
            "upd" to ("Neues VoxelMundo-Update" to "Neues ist in deiner Welt angekommen. Schau es dir an!"),
            "miss" to ("Deine Welt vermisst dich" to "Die Schwebende Insel wartet noch auf dich. Wie wäre es, heute etwas zu bauen?"),
            "tele" to ("Klarer Himmel heute Nacht" to "Nutze das Teleskop in einer Sternwarte und finde Planeten und Kometen."),
            "moon" to ("Vollmondnacht" to "Bei Vollmond sind die Monster besser ausgerüstet. Nimmst du die Herausforderung an?"),
            "build" to ("Zeit zum Bauen" to "Ein Haus, ein Turm oder eine Burg? Deine Welt ist bereit für das nächste Projekt."),
            "island" to ("Schon eine Schwebende Insel gefunden?" to "Sie schweben hoch oben, mit Wasserfall und Truhe. Such dir eine!"),
            "night" to ("Die Nacht kommt" to "Mach Fackeln und Schwert bereit. Überlebst du bis zum Morgen?"),
            "back1" to ("Deine Willkommenstruhe ist bereit" to "Lange nicht gesehen! Öffne VoxelMundo und hol dir eine Truhe mit Diamanten und goldenen Äpfeln."),
            "back2" to ("Deine Welt wartet auf dich" to "Dein Haus, deine Truhen und deine Tiere sind noch da. Komm heute zurück und hol dir eine Willkommenstruhe!"),
            "back3" to ("Monster haben deine Welt übernommen" to "Zombies und Skelette schleichen um deine Basis. Komm zurück, verteidige deine Welt und hol deine Willkommenstruhe!")),
        "it" to mapOf(
            "gift" to ("Il tuo regalo del giorno è arrivato" to "Apri VoxelMundo per riscattarlo. Il 7° giorno di fila c'è il migliore!"),
            "upd" to ("Nuovo aggiornamento di VoxelMundo" to "Sono arrivate novità nel tuo mondo. Vieni a vedere!"),
            "miss" to ("Il tuo mondo sente la tua mancanza" to "L'Isola Fluttuante ti aspetta ancora. Che ne dici di costruire qualcosa oggi?"),
            "tele" to ("Cielo sereno stanotte" to "Usa il telescopio dell'Osservatorio Stellare per trovare pianeti e comete."),
            "moon" to ("Notte di luna piena" to "Con la luna piena i mostri sono più equipaggiati. Accetti la sfida?"),
            "build" to ("È ora di costruire" to "Una casa, una torre o un castello? Il tuo mondo è pronto per il prossimo progetto."),
            "island" to ("Hai già trovato un'Isola Fluttuante?" to "Fluttuano in alto, con cascata e baule. Vai a cercarne una!"),
            "night" to ("Sta arrivando la notte" to "Prepara torce e spada. Riuscirai a sopravvivere fino all'alba?"),
            "back1" to ("Il tuo Baule di Bentornato è pronto" to "È passato un po'! Apri VoxelMundo e prendi un baule con diamanti e mele d'oro."),
            "back2" to ("Il tuo mondo ti sta aspettando" to "Casa, bauli e animali sono ancora lì. Torna oggi e ricevi un Baule di Bentornato!"),
            "back3" to ("I mostri hanno invaso il tuo mondo" to "Zombie e scheletri si aggirano intorno alla tua base. Torna, difendi il tuo mondo e prendi il tuo Baule di Bentornato!"))
    )
    fun de(l: String, tipo: String): Pair<String, String> = (T[l] ?: T["en"]!!)[tipo] ?: T["en"]!![tipo]!!
}
