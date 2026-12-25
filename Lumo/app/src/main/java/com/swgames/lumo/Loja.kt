package com.swgames.lumo

import android.app.Activity
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.android.billingclient.api.*
import org.json.JSONObject

// Compras dentro do app (Google Play Billing): pacotes de moedas (consumíveis) e "sem anúncios" (permanente).
// O jogo chama LumoShop.prices() e LumoShop.buy(id); a resposta volta por window.LumoBuy(id, ok) e window.LumoOwned(id).
class Loja(private val act: Activity, private val web: WebView, private val semAnuncios: () -> Unit) : PurchasesUpdatedListener {
    companion object {
        val MOEDAS = listOf("lumo_coins_s", "lumo_coins_m", "lumo_coins_l")
        const val SEM_ADS = "lumo_noads"
    }
    private val cliente: BillingClient = BillingClient.newBuilder(act).setListener(this)
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).build()
    private val detalhes = HashMap<String, ProductDetails>()

    fun iniciar() {
        cliente.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) { if (r.responseCode == BillingClient.BillingResponseCode.OK) { buscar(); restaurar() } }
            override fun onBillingServiceDisconnected() { }
        })
    }
    private fun buscar() {
        val lista = (MOEDAS + SEM_ADS).map { QueryProductDetailsParams.Product.newBuilder().setProductId(it).setProductType(BillingClient.ProductType.INAPP).build() }
        cliente.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(lista).build()) { _, res ->
            for (d in res.productDetailsList) detalhes[d.productId] = d
            js("window.LumoPrices&&LumoPrices()")
        }
    }
    private fun restaurar() {
        cliente.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()) { _, compras -> for (p in compras) tratar(p, false) }
    }
    @JavascriptInterface fun prices(): String { val o = JSONObject(); for ((k, d) in detalhes) o.put(k, d.oneTimePurchaseOfferDetails?.formattedPrice ?: ""); return o.toString() }
    @JavascriptInterface fun buy(id: String) {
        val d = detalhes[id]; if (d == null) { js("window.LumoBuy&&LumoBuy('$id',false)"); return }
        act.runOnUiThread {
            val p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build()
            cliente.launchBillingFlow(act, BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(p)).build())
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
            if (id == SEM_ADS) {
                semAnuncios(); js("window.LumoOwned&&LumoOwned('$id')")
                if (!p.isAcknowledged) cliente.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.purchaseToken).build()) { }
            } else if (id in MOEDAS) {
                // consome e só então entrega as moedas (assim não entrega duas vezes)
                cliente.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.purchaseToken).build()) { res, _ ->
                    if (res.responseCode == BillingClient.BillingResponseCode.OK) js("window.LumoBuy&&LumoBuy('$id',true)")
                }
            }
        }
    }
    private fun js(c: String) { act.runOnUiThread { web.evaluateJavascript(c, null) } }
}
