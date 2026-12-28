package com.swgames.lumo.nativo.motor

import android.graphics.*
import kotlin.math.max
import kotlin.math.min

// Desenha textos, painéis e botões em pixel art. As medidas são em "unidades": a tela sempre tem pelo menos 360 x 680.
class Pincel(val arte: Arte) {
    val liso = Paint().apply { isFilterBitmap = false; isAntiAlias = false }
    private val letra = Paint(Paint.ANTI_ALIAS_FLAG).apply { typeface = arte.fonte; textAlign = Paint.Align.CENTER }
    private val a = Rect(); private val b = RectF()

    fun largura(t: String, tam: Float): Float { letra.textSize = tam; return letra.measureText(t) }
    fun texto(c: Canvas, t: String, x: Float, y: Float, tam: Float, cor: Int, sombra: Float = 0f, alinha: Paint.Align = Paint.Align.CENTER) {
        letra.textSize = tam; letra.textAlign = alinha; letra.shader = null
        if (sombra > 0) { letra.color = 0xFF070918.toInt(); letra.alpha = Color.alpha(cor); c.drawText(t, x + sombra, y + sombra, letra) }
        letra.color = cor; c.drawText(t, x, y, letra)
    }
    fun textoCores(c: Canvas, t: String, x: Float, y: Float, tam: Float, cores: IntArray, sombra: Float) {
        letra.textSize = tam; letra.textAlign = Paint.Align.CENTER; val w = letra.measureText(t); letra.shader = null; letra.color = 0xFF070918.toInt(); c.drawText(t, x + sombra, y + sombra, letra)
        letra.color = -1; letra.shader = LinearGradient(x - w / 2, 0f, x + w / 2, 0f, cores, null, Shader.TileMode.CLAMP); c.drawText(t, x, y, letra); letra.shader = null
    }
    fun linhas(t: String, tam: Float, larg: Float): List<String> { val r = ArrayList<String>(); var l = ""; for (p in t.split(' ')) { val n = if (l.isEmpty()) p else "$l $p"; if (largura(n, tam) > larg && l.isNotEmpty()) { r.add(l); l = p } else l = n }; r.add(l); return r }
    fun imagem(c: Canvas, i: Bitmap, x: Float, y: Float, w: Float, h: Float, alfa: Int = 255) { b.set(x, y, x + w, y + h); liso.alpha = alfa; c.drawBitmap(i, null, b, liso); liso.alpha = 255 }
    // imagem esticada sem deformar os cantos
    fun moldura(c: Canvas, i: Bitmap, x: Float, y: Float, w: Float, h: Float, sx: Int, sy: Int, alfa: Int = 255) {
        liso.alpha = alfa; val dx = min(sx.toFloat(), w / 2); val dy = min(sy.toFloat(), h / 2)
        val ox = intArrayOf(0, sx, i.width - sx, i.width); val oy = intArrayOf(0, sy, i.height - sy, i.height); val px = floatArrayOf(x, x + dx, x + w - dx, x + w); val py = floatArrayOf(y, y + dy, y + h - dy, y + h)
        for (r in 0..2) for (q in 0..2) { a.set(ox[q], oy[r], ox[q + 1], oy[r + 1]); b.set(px[q], py[r], px[q + 1], py[r + 1]); if (b.width() > 0 && b.height() > 0) c.drawBitmap(i, a, b, liso) }; liso.alpha = 255
    }
    fun painel(c: Canvas, x: Float, y: Float, w: Float, h: Float, cor: String = "azul") = moldura(c, arte.img("botoes/painel_$cor"), x, y, w, h, 12, 12)
}

class Botao(var texto: String, val cor: String, val icone: String? = null, val tam: Float = 24f, val aoTocar: () -> Unit) {
    val r = RectF(); var apertado = false; var visivel = true; var apagado = false
    fun em(x: Float, y: Float, w: Float, h: Float): Botao { r.set(x, y, x + w, y + h); return this }
    fun dentro(x: Float, y: Float) = visivel && x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 6
    fun desenha(c: Canvas, p: Pincel) {
        if (!visivel) return; val d = if (apertado) 3f else 0f; val alfa = if (apagado) 100 else 255
        p.moldura(c, p.arte.img("botoes/btn_$cor" + if (apertado) "_ap" else ""), r.left - 4, r.top - 4 + d, r.width() + 8, r.height() + 12, 12, 16, alfa)
        val tinta = (if (cor == "escuro" || cor == "vinho" || cor == "cinza") 0xEAF2FF else 0x06101E) or (alfa shl 24); val m = r.centerY() + d
        val li = if (icone != null) max(18f, tam) else 0f; val lt = if (texto.isEmpty()) 0f else p.largura(texto, tam); val e = if (li > 0 && lt > 0) 7f else 0f; val x0 = r.centerX() - (li + e + lt) / 2
        if (icone != null) { val im = p.arte.img("icones/ic_$icone"); val h = li * im.height / im.width; p.imagem(c, im, x0, m - h / 2, li, h, alfa) }
        if (lt > 0) p.texto(c, texto, x0 + li + e, m + tam * .3f, tam, tinta, 0f, Paint.Align.LEFT)
    }
}
