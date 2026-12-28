package com.swgames.lumo.nativo.telas

import android.graphics.*
import com.swgames.lumo.nativo.motor.*
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

// Desenha a fase num quadro pequeno (32 pontos por casa) e amplia sem borrar: é isso que dá a cara de pixel art.
class Tabuleiro(val f: Fase, val mundo: Int, private val arte: Arte) {
    private val PX = 32f
    private val quadro = Bitmap.createBitmap(f.w * 32, f.h * 32, Bitmap.Config.ARGB_8888); private val c = Canvas(quadro)
    private val p = Paint().apply { isFilterBitmap = false; isAntiAlias = false }
    private val soma = Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.ADD) }
    private val dst = RectF(); private val COR1 = 0x35E6FF; private val COR2 = 0x7AF0FF
    val m = f.inicio(); val masc = f.mascara(); var res = Luz.simula(f, m); val anima = AnimaRaio(); val treme = LongArray(f.w * f.h)
    private class Ponto(var x: Float, var y: Float, val vx: Float, val vy: Float, var vida: Float, val anel: Boolean)
    private val pontos = ArrayList<Ponto>(); private val acendeEm = LongArray(f.w * f.h); private var ultimo = 0L
    var venceuEm = 0L; var dica: Peca? = null

    fun resolve(agora: Long, doZero: Boolean = false): Long { res = Luz.simula(f, m); val ms = anima.planeja(res, agora, doZero); for (y in 0 until f.h) for (x in 0 until f.w) { val k = y * f.w + x; acendeEm[k] = if (res.aceso[k]) agora + anima.chegaEm(x + .5f, y + .5f) else 0 }; return ms }
    fun acende(k: Int) = acendeEm[k]
    fun estouro(x: Float, y: Float) { for (i in 0 until 14) { val a = Math.random() * 2 * PI; val v = .8 + Math.random() * 2.2; pontos.add(Ponto(x, y, (cos(a) * v).toFloat(), (sin(a) * v).toFloat(), (.5 + Math.random() * .5).toFloat(), false)) } }
    fun anel(x: Float, y: Float) { pontos.add(Ponto(x, y, 0f, 0f, .35f, true)) }

    private fun ret(x: Float, y: Float, w: Float, h: Float, cor: Int) { p.color = cor; c.drawRect(x, y, x + w, y + h, p) }
    private fun img(i: Bitmap, x: Float, y: Float, k: Float = 1f, gira: Float = 0f, vira: Boolean = false, alfa: Float = 1f, add: Boolean = false) {
        c.save(); c.translate((x + .5f) * PX, (y + .5f) * PX); if (gira != 0f) c.rotate(gira); if (vira) c.scale(-1f, 1f); val s = PX * k / 2; dst.set(-s, -s, s, s); val q = if (add) soma else p; q.alpha = (alfa * 255).toInt(); c.drawBitmap(i, null, dst, q); q.alpha = 255; c.restore()
    }
    private fun espelho(t: Int, tipo: Int, x: Float, y: Float, alfa: Float) {
        if (t >= 3) { img(arte.peca("ai_splitter"), x, y, vira = t == 4, alfa = alfa); if (alfa == 1f) { val a = x * PX; val b = y * PX; val z = 0xFF7AF0FF.toInt(); ret(a, b, 8f, 2f, z); ret(a, b, 2f, 8f, z); ret(a + 24, b + 30, 8f, 2f, z); ret(a + 30, b + 24, 2f, 8f, z) }; return }
        img(arte.peca(if (tipo == 1) "mirror_fixed" else if (tipo == 2) "mirror_rot" else if (t == 1) "mirror_a" else "mirror_b"), x, y, vira = tipo != 0 && t == 2, alfa = alfa)
    }
    private fun especial(ch: Char, x: Float, y: Float, k: Int, agora: Long) {
        when (ch) {
            'S', 'Z' -> return img(arte.peca("ai_splitter"), x, y, vira = ch == 'Z')
            'b' -> return img(if (res.botao) arte.botaoOn else arte.peca("ai_button"), x, y)
            'D' -> return img(arte.peca("ai_door"), x, y, alfa = if (res.portaAberta) .22f else 1f)
            'T' -> return img(arte.peca("ai_lever"), x, y, vira = res.trocada)
            'E' -> return img(arte.peca("ai_gate_g"), x, y, alfa = if (res.trocada) 1f else .22f)
            'F' -> return img(arte.peca("ai_gate_p"), x, y, alfa = if (res.trocada) .22f else 1f)
            else -> {}
        }
        c.save(); c.translate(x * PX, y * PX); c.scale(2f, 2f) // peças desenhadas numa grade de 16 x 16
        fun R(a: Int, b: Int, w: Int, h: Int, cor: Long) = ret(a.toFloat(), b.toFloat(), w.toFloat(), h.toFloat(), cor.toInt())
        val mu = Luz.maoUnica(ch)
        if (mu >= 0) {
            R(1, 1, 14, 14, 0xFF16304A); R(1, 1, 14, 1, 0xFF2C5A80); R(1, 14, 14, 1, 0xFF0B1A2A); c.rotate(mu * 90f, 8f, 8f); val o = ((agora / 160) % 4).toInt()
            for (bx in intArrayOf(2, 8)) for (i in 0..3) { R(bx + o - 1 + i, 4 + i, 2, 1, 0xFF59E3FF); R(bx + o - 1 + i, 11 - i, 2, 1, 0xFF59E3FF) }
        } else if (ch == 'R') {
            R(1, 1, 14, 14, 0xFF1E3A2A); R(1, 1, 14, 1, 0xFF3E7A52); R(1, 14, 14, 1, 0xFF0E1E14); val g = 0xFF7DFFB0
            R(4, 4, 6, 2, g); R(10, 4, 2, 2, g); R(10, 6, 2, 5, g); R(8, 9, 6, 1, g); R(9, 10, 4, 1, g); R(10, 11, 2, 1, g); R(4, 6, 2, 1, 0xFF2FAE66); R(12, 6, 1, 4, 0xFF2FAE66)
        } else if (ch == 'P' || ch == 'Q') {
            val a = if (ch == 'P') longArrayOf(0xFF2FD6FF, 0xFF9AF0FF, 0xFF0D4A66) else longArrayOf(0xFFFF9A2F, 0xFFFFD29A, 0xFF663A0D); val q = ((agora / 120) % 4).toInt(); val sx = intArrayOf(6, 9, 9, 6); val sy = intArrayOf(6, 6, 9, 9)
            R(3, 2, 10, 12, a[2]); R(2, 3, 12, 10, a[2]); R(4, 3, 8, 1, a[0]); R(4, 12, 8, 1, a[0]); R(3, 4, 1, 8, a[0]); R(12, 4, 1, 8, a[0]); R(5, 5, 6, 6, 0xFF05080F); R(sx[q], sy[q], 1, 1, a[1]); R(sx[(q + 2) % 4], sy[(q + 2) % 4], 1, 1, a[0]); R(7, 7, 2, 2, a[1])
        } else if (ch == 'G') {
            val on = res.receptor; val pisca = (agora / 200) % 2 == 0L
            R(1, 1, 14, 14, 0xFF141A2E); R(1, 1, 14, 1, 0xFF3A4468); R(1, 14, 14, 1, 0xFF0A0E1A); R(1, 1, 1, 14, 0xFF3A4468); R(14, 1, 1, 14, 0xFF0A0E1A)
            R(4, 4, 8, 8, if (on) 0xFF7DFFB0 else 0xFF2A3352); R(5, 5, 6, 6, if (on) 0xFFE8FFF0 else 0xFF141A2E); R(6, 6, 4, 4, if (on) (if (pisca) 0xFFC6FFD9 else 0xFF7DFFB0) else 0xFF3A4468)
            for (qx in intArrayOf(2, 12)) for (qy in intArrayOf(2, 12)) R(qx, qy, 2, 2, if (on) 0xFF7DFFB0 else 0xFF59E3FF)
        } else if (ch == 'X') {
            R(2, 2, 12, 12, 0x0FFFFFFF); R(2, 2, 12, 1, 0xFFFFD84A); R(2, 13, 12, 1, 0xFFFFD84A); R(2, 2, 1, 12, 0xFFFFD84A); R(13, 2, 1, 12, 0xFFFFD84A)
        }
        c.restore()
        if (ch == 'X') { val n = res.duplo[k]; img(arte.peca(if (n >= 1) "crystal_on" else "crystal_off"), x - .16f, y, .55f); img(arte.peca(if (n >= 2) "crystal_on" else "crystal_off"), x + .16f, y, .55f) }
    }
    private fun trecho(ax: Float, ay: Float, bx: Float, by: Float, larg: Float, cor: Int, alfa: Float) {
        val h = larg / 2; soma.color = cor or 0xFF000000.toInt(); soma.alpha = (alfa * 255).toInt()
        c.drawRect((min(ax, bx) * PX - h).roundToInt().toFloat(), (min(ay, by) * PX - h).roundToInt().toFloat(), (max(ax, bx) * PX + h).roundToInt().toFloat(), (max(ay, by) * PX + h).roundToInt().toFloat(), soma)
    }
    private fun raio(r: Raio, andou: Float, agora: Long) {
        val vis = r.visivel(andou); if (vis <= 0f) return; val q = r.c; val xs = FloatArray(q.n); val ys = FloatArray(q.n); xs[0] = q.x[0]; ys[0] = q.y[0]; var n = 1
        for (k in 1 until q.n) { if (r.soma[k] <= vis) { xs[n] = q.x[k]; ys[n++] = q.y[k]; continue }; val t = (vis - r.soma[k - 1]) / max(1e-4f, r.soma[k] - r.soma[k - 1]); xs[n] = q.x[k - 1] + (q.x[k] - q.x[k - 1]) * t; ys[n++] = q.y[k - 1] + (q.y[k] - q.y[k - 1]) * t; break }
        if (n < 2) return; val onda = if (venceuEm > 0) (if (sin((agora - venceuEm) / 120.0) > 0) 6f else 2f) else 0f
        for (k in 1 until n) trecho(xs[k - 1], ys[k - 1], xs[k], ys[k], 12 + onda, COR1, .22f); for (k in 1 until n) trecho(xs[k - 1], ys[k - 1], xs[k], ys[k], 8f, COR1, .45f)
        for (k in 1 until n) trecho(xs[k - 1], ys[k - 1], xs[k], ys[k], 4f, COR2, .95f); for (k in 1 until n) trecho(xs[k - 1], ys[k - 1], xs[k], ys[k], 2f, 0xFFFFFF, 1f)
        if (vis < r.total) { val z = 6 + 2 * sin(agora / 40.0).toFloat(); val tx = xs[n - 1] * PX; val ty = ys[n - 1] * PX; soma.color = 0xFFFFFFFF.toInt(); c.drawRect(tx - z / 2, ty - z / 2, tx + z / 2, ty + z / 2, soma); soma.color = 0x5935E6FF; c.drawRect(tx - z, ty - z, tx + z, ty + z, soma) }
        // pontinhos correndo pela luz
        var d = (agora / 1000f * 2.6f) % .8f
        while (d < vis) { var k = 1; while (k < q.n - 1 && r.soma[k] < d) k++; val t = (d - r.soma[k - 1]) / max(1e-4f, r.soma[k] - r.soma[k - 1]); val px = (q.x[k - 1] + (q.x[k] - q.x[k - 1]) * t) * PX; val py = (q.y[k - 1] + (q.y[k] - q.y[k - 1]) * t) * PX; ret(px.roundToInt() - 1f, py.roundToInt() - 1f, 2f, 2f, -1); d += .8f }
    }
    fun desenha(tela: Canvas, ox: Float, oy: Float, casa: Float, agora: Long) {
        val dt = if (ultimo == 0L) 0f else min(.05f, (agora - ultimo) / 1000f); ultimo = agora; quadro.eraseColor(0); val piso = arte.doMundo("tile", mundo); val muro = arte.doMundo("wall", mundo); val t = agora / 1000f
        for (y in 0 until f.h) for (x in 0 until f.w) img(piso, x.toFloat(), y.toFloat(), alfa = .6f)
        for (y in 0 until f.h) for (x in 0 until f.w) {
            val k = y * f.w + x; val tr = agora - treme[k]; val sx = if (tr in 0..299) (sin(tr / 18.0) * .06 * (1 - tr / 300.0)).toFloat() else 0f; val px = x + sx; val py = y.toFloat()
            when (val ch = f.cel[y][x]) {
                ' ' -> {}
                '#' -> img(muro, px, py)
                'o' -> { if (res.bateuOrbe) img(arte.brilhoRuim, px, py, 1.8f, add = true); img(arte.peca("orb"), px, py, 1 + .04f * (.5f + .5f * sin(t * 3 + x + y)) + if (res.bateuOrbe) .08f else 0f) }
                'c' -> if (res.aceso[k] && agora >= acendeEm[k]) { val v = .5f + .5f * sin(t * 4 + x * 2); img(arte.brilho, px, py, 1.5f + .2f * v, add = true); img(arte.peca("crystal_on"), px, py, 1 + .05f * v) } else img(arte.peca("crystal_off"), px, py)
                else -> especial(ch, px, py, k, agora)
            }
        }
        for (y in 0 until f.h) for (x in 0 until f.w) if (m[y][x] != 0) { val tr = agora - treme[y * f.w + x]; espelho(m[y][x], masc[y][x], x + if (tr in 0..299) (sin(tr / 18.0) * .06).toFloat() else 0f, y.toFloat(), 1f) }
        val an = anima.andou(agora); for (r in anima.raios) raio(r, an, agora)
        for (y in 0 until f.h) for (x in 0 until f.w) if (m[y][x] != 0) espelho(m[y][x], masc[y][x], x.toFloat(), y.toFloat(), .62f) // vidro por cima da luz
        img(arte.peca("emitter"), f.sx.toFloat(), f.sy.toFloat(), gira = f.sd * 90f)
        c.save(); c.translate((f.sx + .5f) * PX, (f.sy + .5f) * PX); c.rotate(f.sd * 90f)
        for (volta in 0..1) for (i in 0..7) { val a = (7 - i) / 2 + if (volta == 0) 1 else 0; ret(9f + i - (1 - volta), -a.toFloat(), if (volta == 0) 3f else 1f, 2f * a + 1, if (volta == 0) 0xFF0A1230.toInt() else 0xFF7AF0FF.toInt()) }; c.restore()
        dica?.let { d -> if (m[d.y][d.x] != d.t) { val v = .5f + .5f * sin(t * 5); val a = ((.5f + .5f * v) * 255).toInt(); val cor = (if (d.t == 0) 0xFF5A6A else 0xFFD36A) or (a shl 24); val x0 = d.x * PX; val y0 = d.y * PX
            ret(x0 + 1, y0 + 1, 30f, 2f, cor); ret(x0 + 1, y0 + 29, 30f, 2f, cor); ret(x0 + 1, y0 + 3, 2f, 26f, cor); ret(x0 + 29, y0 + 3, 2f, 26f, cor); if (d.t != 0) espelho(d.t, 0, d.x.toFloat(), d.y.toFloat(), .3f + .4f * v) else img(arte.img("icones/ic_apagar"), d.x.toFloat(), d.y.toFloat(), .56f, alfa = .7f + .3f * v) } }
        val it = pontos.iterator(); while (it.hasNext()) { val q = it.next(); q.vida -= dt; if (q.vida <= 0) { it.remove(); continue }; q.x += q.vx * dt; q.y += q.vy * dt; p.color = 0xFF7AF0FF.toInt(); p.alpha = (min(1f, q.vida * 1.6f) * 255).toInt()
            if (q.anel) { p.style = Paint.Style.STROKE; p.strokeWidth = 2f; c.drawCircle(q.x * PX, q.y * PX, (.35f - q.vida) * 1.6f * PX, p); p.style = Paint.Style.FILL } else c.drawRect(q.x * PX - 1.5f, q.y * PX - 1.5f, q.x * PX + 1.5f, q.y * PX + 1.5f, p) }
        p.alpha = 255; dst.set(ox, oy, ox + casa * f.w, oy + casa * f.h); tela.drawBitmap(quadro, null, dst, p)
    }
}
