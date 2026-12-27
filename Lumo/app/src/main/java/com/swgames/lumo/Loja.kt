package com.swgames.lumo

import android.app.Activity
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.android.billingclient.api.*
import org.json.JSONObject

// Compras dentro do app (Google Play Billing): pacotes de moedas (consumíveis) "sem anúncios" e "Lumo PRO" (permanentes).
// O jogo chama LumoShop.prices() e LumoShop.buy(id); a resposta volta por window.LumoBuy(id, ok) e window.LumoOwned(id).
class Loja(private val act: Activity, private val web: WebView, private val semAnuncios: () -> Unit) : PurchasesUpdatedListener {
    companion object {
        val MOEDAS = listOf("lumo_coins_s", "lumo_coins_m", "lumo_coins_l")
        const val SEM_ADS = "lumo_noads"
        const val PRO = "lumo_pro" // criador de capas + sem anúncios
    }
    private val cliente: BillingClient = BillingClient.newBuilder(act).setListener(this)
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).enableAutoServiceReconnection().build()
    private val detalhes = java.util.concurrent.ConcurrentHashMap<String, ProductDetails>()
    // compras de moedas pagas: token -> "c:id" (consumindo) ou "p:id" (pronta pra entregar). Só sai daqui quando o jogo confirma.
    private val fila = act.getSharedPreferences("compras", Activity.MODE_PRIVATE)
    @JavascriptInterface fun pending(): String {
        val a = org.json.JSONArray()
        for ((t, v) in fila.all) { val s = v as? String ?: continue; if (s.startsWith("p:")) a.put(JSONObject().put("t", t).put("id", s.substring(2))) }
        return a.toString()
    }
    @JavascriptInterface fun delivered(t: String) { fila.edit().remove(t).commit() }

    fun iniciar() {
        cliente.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) { if (r.responseCode == BillingClient.BillingResponseCode.OK) { buscar(); restaurar() } }
            override fun onBillingServiceDisconnected() { }
        })
    }
    private fun buscar() {
        val lista = (MOEDAS + SEM_ADS + PRO).map { QueryProductDetailsParams.Product.newBuilder().setProductId(it).setProductType(BillingClient.ProductType.INAPP).build() }
        cliente.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(lista).build()) { _, res ->
            for (d in res.productDetailsList) detalhes[d.productId] = d
            js("window.LumoPrices&&LumoPrices()")
        }
    }
    private fun restaurar() {
        cliente.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()) { r, compras ->
            if (r.responseCode == BillingClient.BillingResponseCode.OK) {
                // o app fechou no meio do consumo: se o Google já não lista a compra, ela foi consumida e falta entregar
                val abertas = compras.map { it.purchaseToken }.toSet(); val ed = fila.edit(); var tem = false
                for ((t, v) in fila.all) { val s = v as? String ?: continue; if (s.startsWith("c:") && t !in abertas) { ed.putString(t, "p:" + s.substring(2)); tem = true } }
                ed.commit(); if (tem) js("window.LumoBuy&&LumoBuy('',true)")
                for (p in compras) tratar(p, false)
            }
        }
    }
    @JavascriptInterface fun prices(): String { val o = JSONObject(); for ((k, d) in detalhes) o.put(k, d.oneTimePurchaseOfferDetails?.formattedPrice ?: ""); return o.toString() }
    // Busca o produto de novo na hora da compra: dados guardados há muito tempo fazem o Google responder "item não encontrado".
    @JavascriptInterface fun buy(id: String) {
        val lista = listOf(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build())
        cliente.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(lista).build()) { r, res ->
            for (d in res.productDetailsList) detalhes[d.productId] = d
            val d = if (r.responseCode == BillingClient.BillingResponseCode.OK) res.productDetailsList.firstOrNull() else detalhes[id]
            if (d == null) js("window.LumoBuy&&LumoBuy('$id',false)") else abrir(d)
        }
    }
    private fun abrir(d: ProductDetails) {
        act.runOnUiThread {
            val b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d)
            val oferta = d.oneTimePurchaseOfferDetails?.offerToken
            if (!oferta.isNullOrEmpty()) b.setOfferToken(oferta)
            val r = cliente.launchBillingFlow(act, BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(b.build())).build())
            if (r.responseCode != BillingClient.BillingResponseCode.OK) android.util.Log.w("LumoLoja", "compra ${d.productId}: ${r.responseCode} ${r.debugMessage}")
        }
    }
    override fun onPurchasesUpdated(r: BillingResult, compras: MutableList<Purchase>?) {
        if (r.responseCode == BillingClient.BillingResponseCode.OK && compras != null) for (p in compras) tratar(p, true)
        else if (r.responseCode == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) restaurar()
        else js("window.LumoBuy&&LumoBuy('',false)")
    }
    private fun tratar(p: Purchase, nova: Boolean) {
        if (p.purchaseState != Purchase.PurchaseState.PURCHASED) return
        for (id in p.products) {
            if (id == SEM_ADS || id == PRO) {
                semAnuncios(); js("window.LumoOwned&&LumoOwned('$id')")
                if (!p.isAcknowledged) cliente.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.purchaseToken).build()) { }
            } else if (id in MOEDAS) {
                fila.edit().putString(p.purchaseToken, "c:$id").commit()
                cliente.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.purchaseToken).build()) { res, _ ->
                    if (res.responseCode == BillingClient.BillingResponseCode.OK) { fila.edit().putString(p.purchaseToken, "p:$id").commit(); js("window.LumoBuy&&LumoBuy('$id',true)") }
                }
            }
        }
    }
    private fun js(c: String) { act.runOnUiThread { web.evaluateJavascript(c, null) } }
}
