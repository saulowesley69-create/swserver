package com.swgames.lumo

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.DisplayMetrics
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.widget.FrameLayout
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform

// Anuncios do AdMob: banner embaixo, tela cheia entre fases e com recompensa (dica).
// O jogo chama LumoAds.isReady()/show() e LumoAds.rewardReady()/showReward(); a resposta volta por AdDone(bool) e RewardDone(bool).
class Anuncios(private val act: Activity, private val banner: FrameLayout, private val idBanner: String, private val idInter: String, private val idRec: String,
               private val fechou: (Boolean) -> Unit, private val recompensa: (Boolean) -> Unit) {
    @Volatile private var inter: InterstitialAd? = null
    @Volatile private var rec: RewardedAd? = null
    private var carregandoInter = false
    private var carregandoRec = false
    private var iniciado = false
    private val h = Handler(Looper.getMainLooper())
    private val pref = act.getSharedPreferences("lumo", Activity.MODE_PRIVATE)
    private fun semAds() = pref.getBoolean("semAds", false)
    // chamado quando a pessoa compra "sem anúncios": some o banner e a tela cheia entre fases
    fun desligar() { pref.edit().putBoolean("semAds", true).apply(); act.runOnUiThread { banner.removeAllViews(); banner.visibility = android.view.View.GONE }; inter = null }
    @JavascriptInterface fun noAds(): Boolean = semAds()

    fun iniciar() {
        // consentimento (obrigatorio na Europa e no Reino Unido; no Brasil normalmente nem aparece)
        val ci = UserMessagingPlatform.getConsentInformation(act)
        ci.requestConsentInfoUpdate(act, ConsentRequestParameters.Builder().build(), {
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(act) { _ -> if (ci.canRequestAds()) ligar() }
        }, { _ -> ligar() })
        if (ci.canRequestAds()) ligar()
    }

    private fun ligar() {
        if (iniciado) return; iniciado = true
        Thread { MobileAds.initialize(act) { h.post { criarBanner(); carregarInter(); carregarRec() } } }.start()
    }

    private fun criarBanner() {
        if (semAds()) { banner.visibility = android.view.View.GONE; return }
        val dm = DisplayMetrics(); @Suppress("DEPRECATION") act.windowManager.defaultDisplay.getMetrics(dm)
        val largura = (dm.widthPixels / dm.density).toInt()
        val v = AdView(act)
        v.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(act, largura))
        v.adUnitId = idBanner
        banner.addView(v, FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, android.view.Gravity.CENTER))
        v.loadAd(AdRequest.Builder().build())
    }

    private fun carregarInter() {
        if (inter != null || carregandoInter) return
        carregandoInter = true
        InterstitialAd.load(act, idInter, AdRequest.Builder().build(), object : InterstitialAdLoadCallback() {
            override fun onAdLoaded(a: InterstitialAd) { inter = a; carregandoInter = false }
            override fun onAdFailedToLoad(e: LoadAdError) { carregandoInter = false; h.postDelayed({ carregarInter() }, 60_000) }
        })
    }

    private fun carregarRec() {
        if (rec != null || carregandoRec) return
        carregandoRec = true
        RewardedAd.load(act, idRec, AdRequest.Builder().build(), object : RewardedAdLoadCallback() {
            override fun onAdLoaded(a: RewardedAd) { rec = a; carregandoRec = false }
            override fun onAdFailedToLoad(e: LoadAdError) { carregandoRec = false; h.postDelayed({ carregarRec() }, 60_000) }
        })
    }

    @JavascriptInterface fun privacyRequired(): Boolean =
        UserMessagingPlatform.getConsentInformation(act).privacyOptionsRequirementStatus ==
            com.google.android.ump.ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED
    @JavascriptInterface fun privacyOptions() {
        h.post { UserMessagingPlatform.showPrivacyOptionsForm(act) { _ -> } }
    }
    @JavascriptInterface fun isReady(): Boolean = inter != null && !semAds()
    @JavascriptInterface fun rewardReady(): Boolean = rec != null

    @JavascriptInterface fun show() {
        act.runOnUiThread {
            val a = inter
            if (a == null) { fechou(false); return@runOnUiThread }
            inter = null
            a.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() { fechou(true); carregarInter() }
                override fun onAdFailedToShowFullScreenContent(e: AdError) { fechou(false); carregarInter() }
            }
            a.show(act)
        }
    }

    // com recompensa: o jogo so da a dica se a pessoa assistir ate o fim
    @JavascriptInterface fun showReward() {
        act.runOnUiThread {
            val a = rec
            if (a == null) { recompensa(false); carregarRec(); return@runOnUiThread }
            rec = null
            var ganhou = false
            a.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() { recompensa(ganhou); carregarRec() }
                override fun onAdFailedToShowFullScreenContent(e: AdError) { recompensa(false); carregarRec() }
            }
            a.show(act) { ganhou = true }
        }
    }
}
