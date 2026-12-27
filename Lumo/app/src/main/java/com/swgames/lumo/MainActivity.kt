package com.swgames.lumo

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

// Lumo: o jogo (assets/index.html) numa WebView, com o banner do AdMob embaixo.
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var anuncios: Anuncios? = null

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        if (android.os.Build.VERSION.SDK_INT >= 28) window.attributes = window.attributes.apply { layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()

        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#0A0E1F"))
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false; web.isHorizontalScrollBarEnabled = false
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            useWideViewPort = true; loadWithOverviewMode = true // deixa o jogo escolher o tamanho da tela no tablet
            textZoom = 100
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? = loader.shouldInterceptRequest(request.url)
            override fun onPageFinished(view: WebView, url: String) { (view.parent as? View)?.setBackgroundColor(Color.parseColor("#0A0E1F")); view.visibility = View.VISIBLE }
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == "appassets.androidplatform.net") return false
                try { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } catch (_: Exception) { }
                return true
            }
        }
        web.webChromeClient = WebChromeClient()

        val banner = FrameLayout(this)
        val raiz = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        web.visibility = View.INVISIBLE // a tela de abertura (logo) fica até o jogo carregar
        raiz.addView(web, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        raiz.addView(banner, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        setContentView(raiz)
        // o jogo nunca fica embaixo da câmera, do teclado ou das barras do sistema (quando elas estão fixas na tela)
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, ins ->
            val i = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsetsCompat.CONSUMED
        }
        telaCheia()

        val ads = Anuncios(this, banner, BuildConfig.ADMOB_BANNER, BuildConfig.ADMOB_INTERSTITIAL, BuildConfig.ADMOB_REWARDED,
            { ok -> runOnUiThread { web.evaluateJavascript("window.AdDone&&AdDone(" + ok + ")", null) } },
            { ganhou -> runOnUiThread { web.evaluateJavascript("window.RewardDone&&RewardDone(" + ganhou + ")", null) } })
        anuncios = ads
        web.addJavascriptInterface(ads, "LumoAds")
        val nat = Nativo(this, web); web.addJavascriptInterface(nat, "LumoNative")
        // regra: nada de selecionar/copiar texto segurando o dedo
        web.isLongClickable = false; web.setOnLongClickListener { true }; web.isHapticFeedbackEnabled = false

        if (saved == null || web.restoreState(saved) == null) web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        ads.iniciar()
        val loja = Loja(this, web) { ads.desligar() }; web.addJavascriptInterface(loja, "LumoShop"); loja.iniciar()
        nat.playGames()
        Lembrete.canal(this)
        // Android 13+: pede permissão de notificação na segunda vez que o jogo abre (não logo de cara)
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            val pref = getSharedPreferences("lumo", MODE_PRIVATE); val n = pref.getInt("aberturas", 0) + 1
            pref.edit().putInt("aberturas", n).apply()
            if (n >= 2 && !pref.getBoolean("pediuNotif", false) && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                pref.edit().putBoolean("pediuNotif", true).apply()
                requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 77)
            }
        }
    }
    // tela cheia: esconde a barra de cima e os botões de navegação; deslizar da borda mostra por alguns segundos
    private fun telaCheia() {
        WindowCompat.getInsetsController(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }
    // depois de anúncio, compra, login ou teclado as barras podem voltar: esconde de novo
    override fun onWindowFocusChanged(foco: Boolean) { super.onWindowFocusChanged(foco); if (foco) telaCheia() }
    override fun onStop() { super.onStop(); try { Lembrete.agendar(this) } catch (_: Throwable) { } }

    override fun onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.lumoHide&&lumoHide(false)", null) }
    override fun onPause() { web.evaluateJavascript("window.lumoHide&&lumoHide(true)", null); web.onPause(); super.onPause() }
    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web.saveState(out) }

    // botao voltar: o jogo trata (pausa, volta ao menu); se nao tratar, fecha o app
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("(window.lumoBack&&lumoBack())?'1':'0'") { r -> if (r == null || !r.contains("1")) finish() }
    }
}


// ponte simples: compartilhar texto (WhatsApp etc.) e colar da area de transferencia
class Nativo(private val act: Activity, private val web: WebView) {
    @Volatile private var nome = ""
    @Volatile private var logado = false
    private val ach: Map<String, String> = BuildConfig.PGS_ACH.split(';').mapNotNull { val p = it.split('='); if (p.size == 2 && p[1].isNotBlank()) p[0].trim() to p[1].trim() else null }.toMap()
    private val pgsOk get() = BuildConfig.PGS_APP_ID.isNotBlank()
    // login automatico do Play Games (v2 entra sozinho quando possivel)
    fun playGames() {
        if (!pgsOk) return
        try {
            com.google.android.gms.games.PlayGamesSdk.initialize(act)
            com.google.android.gms.games.PlayGames.getGamesSignInClient(act).isAuthenticated.addOnCompleteListener { t -> entrou(t.isSuccessful && t.result?.isAuthenticated == true) }
        } catch (_: Throwable) { }
    }
    private fun entrou(ok: Boolean) {
        logado = ok; if (!ok) return
        com.google.android.gms.games.PlayGames.getPlayersClient(act).currentPlayer.addOnSuccessListener { pl ->
            conta = pl.playerId ?: ""; nome = pl.displayName ?: ""
            js("window.LumoPlayer&&LumoPlayer(" + org.json.JSONObject.quote(nome) + ")")
        }
    }
    @Volatile private var conta = ""
    private fun js(c: String) { act.runOnUiThread { web.evaluateJavascript(c, null) } }
    // botão "Entrar no Play Games" (quando o login automático não rolou)
    @android.webkit.JavascriptInterface fun signIn() {
        if (!pgsOk) return
        act.runOnUiThread { try { com.google.android.gms.games.PlayGames.getGamesSignInClient(act).signIn().addOnCompleteListener { t -> val ok = t.isSuccessful && t.result?.isAuthenticated == true; entrou(ok); if (!ok) js("window.LumoSignFail&&LumoSignFail()") } } catch (_: Throwable) { js("window.LumoSignFail&&LumoSignFail()") } }
    }
    @android.webkit.JavascriptInterface fun account(): String = conta
    // ---- backup do progresso: "Jogos salvos" do Play Games, guardado na conta Google do próprio jogador ----
    private fun snap() = com.google.android.gms.games.PlayGames.getSnapshotsClient(act)
    private fun abrir() = snap().open("lumo_progresso", true, com.google.android.gms.games.SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED)
    @android.webkit.JavascriptInterface fun cloudLoad() {
        if (!pgsOk || !logado) { js("window.CloudData&&CloudData(false,'')"); return }
        act.runOnUiThread { try {
            abrir().addOnCompleteListener { t ->
                try {
                    val sn = t.result.data!!; val b = sn.snapshotContents.readFully() ?: ByteArray(0); snap().discardAndClose(sn)
                    js("window.CloudData&&CloudData(true,'" + android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP) + "')")
                } catch (_: Throwable) { js("window.CloudData&&CloudData(false,'')") }
            }
        } catch (_: Throwable) { js("window.CloudData&&CloudData(false,'')") } }
    }
    @android.webkit.JavascriptInterface fun cloudSave(b64: String, desc: String) {
        if (!pgsOk || !logado) { js("window.CloudSaved&&CloudSaved(false)"); return }
        act.runOnUiThread { try {
            val dados = android.util.Base64.decode(b64, android.util.Base64.DEFAULT)
            abrir().addOnCompleteListener { t ->
                try {
                    val sn = t.result.data!!; sn.snapshotContents.writeBytes(dados)
                    snap().commitAndClose(sn, com.google.android.gms.games.snapshot.SnapshotMetadataChange.Builder().setDescription(desc).build())
                        .addOnCompleteListener { c -> js("window.CloudSaved&&CloudSaved(" + c.isSuccessful + ")") }
                } catch (_: Throwable) { js("window.CloudSaved&&CloudSaved(false)") }
            }
        } catch (_: Throwable) { js("window.CloudSaved&&CloudSaved(false)") } }
    }
    // relógio que não dá pra mexer (tempo desde que o celular ligou) — usado para a energia não ser trapaceada
    @android.webkit.JavascriptInterface fun uptime(): Double = android.os.SystemClock.elapsedRealtime().toDouble()
    @android.webkit.JavascriptInterface fun energyFull(ms: Double) { try { Lembrete.energia(act, ms.toLong()) } catch (_: Throwable) { } }
    @android.webkit.JavascriptInterface fun copy(t: String) {
        act.runOnUiThread { try { val cm = act.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager; cm.setPrimaryClip(android.content.ClipData.newPlainText("Lumo", t)) } catch (_: Throwable) { } }
    }
    @android.webkit.JavascriptInterface fun playerName(): String = nome
    // com o Play Games ativo, o proprio Google mostra o aviso da conquista (o jogo nao mostra o dele)
    @android.webkit.JavascriptInterface fun pgsOn(): Boolean = pgsOk && logado
    @android.webkit.JavascriptInterface fun unlock(key: String) {
        val id = ach[key] ?: return; if (!pgsOk || !logado) return
        act.runOnUiThread { try { com.google.android.gms.games.PlayGames.getAchievementsClient(act).unlock(id) } catch (_: Throwable) { } }
    }
    @android.webkit.JavascriptInterface fun showAch(): Boolean {
        if (!pgsOk || !logado) return false
        act.runOnUiThread { try { com.google.android.gms.games.PlayGames.getAchievementsClient(act).achievementsIntent.addOnSuccessListener { act.startActivityForResult(it, 9001) } } catch (_: Throwable) { } }
        return true
    }
    @android.webkit.JavascriptInterface fun share(text: String) {
        act.runOnUiThread {
            val i = Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text) }
            act.startActivity(Intent.createChooser(i, null))
        }
    }
    @android.webkit.JavascriptInterface fun paste(): String {
        val cm = act.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager
        return cm.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(act)?.toString() ?: ""
    }
}
