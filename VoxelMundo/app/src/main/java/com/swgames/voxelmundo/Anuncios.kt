package com.swgames.voxelmundo

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform

// Anúncios do AdMob (tela cheia). O jogo chama VMAds.isReady() e VMAds.show();
// quando o anúncio fecha, avisa o jogo por VMAdDone(true/false).
class Anuncios(private val act: Activity, private val unidade: String, private val unidadeRec: String,
               private val fechou: (Boolean) -> Unit, private val recompensa: (Boolean) -> Unit) {
    @Volatile private var rec: RewardedAd? = null
    private var carregandoRec = false
    @Volatile private var ad: InterstitialAd? = null
    private var carregando = false
    private var iniciado = false
    private val h = Handler(Looper.getMainLooper())
    // quem comprou "Remover anúncios" não vê mais anúncio de tela cheia (o com recompensa continua opcional)
    @Volatile var semAnuncios = false

    fun iniciar() {
        // consentimento (obrigatório na Europa e no Reino Unido); no Brasil normalmente nem aparece
        val ci = UserMessagingPlatform.getConsentInformation(act)
        ci.requestConsentInfoUpdate(act, ConsentRequestParameters.Builder().build(), {
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(act) { _ -> if (ci.canRequestAds()) ligar() }
        }, { _ -> ligar() })
        if (ci.canRequestAds()) ligar()
    }

    private fun ligar() {
        if (iniciado) return; iniciado = true
        Thread { MobileAds.initialize(act) { h.post { carregar(); carregarRec() } } }.start()
    }

    private fun carregar() {
        if (ad != null || carregando) return
        carregando = true
        InterstitialAd.load(act, unidade, AdRequest.Builder().build(), object : InterstitialAdLoadCallback() {
            override fun onAdLoaded(a: InterstitialAd) { ad = a; carregando = false }
            override fun onAdFailedToLoad(e: LoadAdError) { carregando = false; h.postDelayed({ carregar() }, 60_000) }
        })
    }

    private fun carregarRec() {
        if (rec != null || carregandoRec) return
        carregandoRec = true
        RewardedAd.load(act, unidadeRec, AdRequest.Builder().build(), object : RewardedAdLoadCallback() {
            override fun onAdLoaded(a: RewardedAd) { rec = a; carregandoRec = false }
            override fun onAdFailedToLoad(e: LoadAdError) { carregandoRec = false; h.postDelayed({ carregarRec() }, 60_000) }
        })
    }

    @JavascriptInterface fun isReady(): Boolean = ad != null && !semAnuncios
    @JavascriptInterface fun rewardReady(): Boolean = rec != null

    // anúncio com recompensa: o jogo só dá o prêmio se a pessoa assistir até o fim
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

    @JavascriptInterface fun show() {
        act.runOnUiThread {
            val a = ad
            if (a == null || semAnuncios) { fechou(false); return@runOnUiThread }
            ad = null
            a.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() { fechou(true); carregar() }
                override fun onAdFailedToShowFullScreenContent(e: AdError) { fechou(false); carregar() }
            }
            a.show(act)
        }
    }
}
