package com.swgames.trustmebro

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
import androidx.webkit.WebViewAssetLoader

// Trust Me Bro: o jogo (assets/index.html) numa WebView em tela cheia deitada, com banner do AdMob nos menus.
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var anuncios: Anuncios? = null

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()

        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#120F24"))
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false; web.isHorizontalScrollBarEnabled = false
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? = loader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == "appassets.androidplatform.net") return false
                try { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } catch (_: Exception) { }
                return true
            }
        }
        web.webChromeClient = WebChromeClient()

        val banner = FrameLayout(this)
        val raiz = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.parseColor("#120F24")) }
        raiz.addView(web, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        raiz.addView(banner, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        setContentView(raiz)

        val ads = Anuncios(this, banner, BuildConfig.ADMOB_BANNER, BuildConfig.ADMOB_INTERSTITIAL, BuildConfig.ADMOB_REWARDED,
            { ok -> runOnUiThread { web.evaluateJavascript("window.AdDone&&AdDone(" + ok + ")", null) } },
            { ganhou -> runOnUiThread { web.evaluateJavascript("window.RewardDone&&RewardDone(" + ganhou + ")", null) } })
        anuncios = ads
        web.addJavascriptInterface(ads, "GameAds")
        banner.visibility = View.GONE

        if (saved == null || web.restoreState(saved) == null) web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        ads.iniciar()
    }

    override fun onResume() { super.onResume(); web.onResume(); telaCheia() }
    override fun onWindowFocusChanged(f: Boolean) { super.onWindowFocusChanged(f); if (f) telaCheia() }
    @Suppress("DEPRECATION")
    private fun telaCheia() {
        window.decorView.systemUiVisibility = (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN)
    }
    override fun onPause() { web.onPause(); super.onPause() }
    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web.saveState(out) }

    // botao voltar: o jogo trata (pausa, volta ao menu); se nao tratar, fecha o app
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("(window.gameBack&&gameBack())?'1':'0'") { r -> if (r == null || !r.contains("1")) finish() }
    }
}

