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
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform

// Anúncios do AdMob (tela cheia). O jogo chama VMAds.isReady() e VMAds.show();
// quando o anúncio fecha, avisa o jogo por VMAdDone(true/false).
class Anuncios(private val act: Activity, private val unidade: String, private val fechou: (Boolean) -> Unit) {
    @Volatile private var ad: InterstitialAd? = null
    private var carregando = false
    private var iniciado = false
    private val h = Handler(Looper.getMainLooper())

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
        Thread { MobileAds.initialize(act) { h.post { carregar() } } }.start()
    }

    private fun carregar() {
        if (ad != null || carregando) return
        carregando = true
        InterstitialAd.load(act, unidade, AdRequest.Builder().build(), object : InterstitialAdLoadCallback() {
            override fun onAdLoaded(a: InterstitialAd) { ad = a; carregando = false }
            override fun onAdFailedToLoad(e: LoadAdError) { carregando = false; h.postDelayed({ carregar() }, 60_000) }
        })
    }

    @JavascriptInterface fun isReady(): Boolean = ad != null

    @JavascriptInterface fun show() {
        act.runOnUiThread {
            val a = ad
            if (a == null) { fechou(false); return@runOnUiThread }
            ad = null
            a.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() { fechou(true); carregar() }
                override fun onAdFailedToShowFullScreenContent(e: AdError) { fechou(false); carregar() }
            }
            a.show(act)
        }
    }
}
