package com.swgames.voxelmundo

import android.app.Activity
import android.content.Context
import android.webkit.JavascriptInterface
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams

// Compra "Remover anúncios" (produto único, pago uma vez só, vale para sempre).
// O jogo usa VMBuy.price(), VMBuy.owned() e VMBuy.buy(); o resultado volta por VMNoAds(true/false).
class Compras(private val act: Activity, private val avisar: (String) -> Unit) {
    companion object { const val PRODUTO = "remove_ads" }
    private val prefs = act.getSharedPreferences("vm_compras", Context.MODE_PRIVATE)
    @Volatile private var dono = prefs.getBoolean("noads", false)
    @Volatile private var detalhes: ProductDetails? = null
    @Volatile private var preco = ""

    private val cliente: BillingClient = BillingClient.newBuilder(act)
        .setListener { r, compras -> if (r.responseCode == BillingClient.BillingResponseCode.OK && compras != null) compras.forEach { tratar(it) }
            else if (r.responseCode == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) marcar(true)
            else if (r.responseCode != BillingClient.BillingResponseCode.USER_CANCELED) avisar("erro") }
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    fun iniciar() {
        cliente.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) {
                if (r.responseCode != BillingClient.BillingResponseCode.OK) return
                buscarProduto(); conferirCompras()
            }
            override fun onBillingServiceDisconnected() { }
        })
    }

    private fun buscarProduto() {
        val p = QueryProductDetailsParams.newBuilder().setProductList(listOf(
            QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUTO).setProductType(BillingClient.ProductType.INAPP).build())).build()
        cliente.queryProductDetailsAsync(p) { r, res ->
            val d = res.productDetailsList.firstOrNull()
            if (r.responseCode == BillingClient.BillingResponseCode.OK && d != null) {
                detalhes = d; preco = d.oneTimePurchaseOfferDetails?.formattedPrice ?: ""; avisar("preco")
            }
        }
    }

    // quem já comprou (até em outro celular, com a mesma conta Google) continua sem anúncios
    fun conferirCompras() {
        cliente.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()) { r, lista ->
            if (r.responseCode != BillingClient.BillingResponseCode.OK) return@queryPurchasesAsync
            val tem = lista.any { it.products.contains(PRODUTO) && it.purchaseState == Purchase.PurchaseState.PURCHASED }
            lista.filter { it.products.contains(PRODUTO) }.forEach { tratar(it) }
            if (!tem && dono) marcar(false) // reembolsada: volta a ter anúncios
        }
    }

    private fun tratar(c: Purchase) {
        if (!c.products.contains(PRODUTO)) return
        if (c.purchaseState == Purchase.PurchaseState.PENDING) { avisar("pendente"); return }
        if (c.purchaseState != Purchase.PurchaseState.PURCHASED) return
        marcar(true)
        if (!c.isAcknowledged) cliente.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(c.purchaseToken).build()) { }
    }

    private fun marcar(v: Boolean) {
        val mudou = v != dono
        dono = v; prefs.edit().putBoolean("noads", v).apply()
        if (mudou || v) avisar(if (v) "comprado" else "removido")
    }

    @JavascriptInterface fun owned(): Boolean = dono
    @JavascriptInterface fun price(): String = preco
    @JavascriptInterface fun available(): Boolean = detalhes != null

    @JavascriptInterface fun buy() {
        act.runOnUiThread {
            val d = detalhes
            if (d == null) { avisar("indisponivel"); buscarProduto(); return@runOnUiThread }
            val p = BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(
                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build()
            cliente.launchBillingFlow(act, p)
        }
    }
}
