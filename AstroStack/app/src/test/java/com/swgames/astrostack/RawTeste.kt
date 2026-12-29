package com.swgames.astrostack

import org.junit.Assert.*
import org.junit.Test
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.Random
import kotlin.math.abs
import kotlin.math.exp

class RawTeste {
    private val black = 64f
    private val white = 1023f
    private val pats = listOf(intArrayOf(0, 1, 1, 2), intArrayOf(1, 0, 2, 1), intArrayOf(1, 2, 0, 1), intArrayOf(2, 1, 1, 0))

    /** Céu de mentira: 60 estrelas coloridas, uma nebulosa vermelha, ruído, visto por um sensor de 10 bits. */
    private fun sensor(cfa: Int, w: Int, h: Int, rnd: Random, dx: Float, stride: Int): ByteBuffer {
        val pos = Random(7)
        val img = FloatArray(w * h) { 18f }
        val pat = pats[cfa]
        fun blob(cx: Float, cy: Float, s: Float, amp: Float, c: FloatArray) {
            val rr = (s * 4).toInt()
            for (y in (cy.toInt() - rr).coerceAtLeast(0)..(cy.toInt() + rr).coerceAtMost(h - 1)) for (x in (cx.toInt() - rr).coerceAtLeast(0)..(cx.toInt() + rr).coerceAtMost(w - 1)) {
                val d = (x - cx) * (x - cx) + (y - cy) * (y - cy)
                img[y * w + x] += amp * exp(-d / (2 * s * s)) * c[pat[((y and 1) shl 1) or (x and 1)]]
            }
        }
        for (k in 0 until 60) {
            val x = 40 + pos.nextFloat() * (w - 80)
            val y = 40 + pos.nextFloat() * (h - 80)
            val a = 150 + pos.nextFloat() * 500
            blob(x + dx, y, 2.4f, a, if (k % 2 == 0) floatArrayOf(1f, .8f, .4f) else floatArrayOf(.4f, .8f, 1f))
        }
        blob(w * .5f + dx, h * .5f, 40f, 14f, floatArrayOf(1.6f, .5f, .7f))
        val b = ByteBuffer.allocate(stride * h).order(ByteOrder.LITTLE_ENDIAN)
        for (y in 0 until h) for (x in 0 until w) b.putShort(y * stride + x * 2, (black + img[y * w + x] + rnd.nextGaussian() * 7).coerceIn(0.0, 1023.0).toInt().toShort())
        return b
    }

    @Test fun coresCertasNosQuatroPadroes() {
        for (cfa in 0..3) {
            val w = 8; val h = 4; val stride = 24
            val b = ByteBuffer.allocate(stride * h).order(ByteOrder.LITTLE_ENDIAN)
            val val3 = intArrayOf(300, 200, 100)
            for (y in 0 until h) for (x in 0 until w) b.putShort(y * stride + x * 2, (64 + val3[pats[cfa][((y and 1) shl 1) or (x and 1)]]).toShort())
            val f = RawConv.toFrame(b, w, h, stride, RawInfo(cfa, FloatArray(4) { 64f }, white), 1f, 1f)
            assertEquals(4, f.w); assertEquals(2, f.h)
            val k = RawConv.SCALE / (white - 64f)
            assertEquals(300 * k, f.r[3], .01f); assertEquals(200 * k, f.g[3], .01f); assertEquals(100 * k, f.b[3], .01f)
        }
        assertEquals(2, RawConv.binFor(4080)); assertEquals(4, RawConv.binFor(8160))
    }

    @Test fun empilhaEFundoFicaSemMancha() {
        val w = 960; val h = 720; val rnd = Random(1)
        var st: Stacker? = null
        for (i in 0 until 16) {
            val f = RawConv.toFrame(sensor(3, w, h, rnd, i * .7f, w * 2 + 32), w, h, w * 2 + 32, RawInfo(3, FloatArray(4) { black }, white), 1f, 1f)
            val s = st ?: Stacker(f.w, f.h, null).also { st = it }
            assertTrue("foto $i não alinhou", s.add(f))
        }
        val s = st!!
        for (grad in listOf(false, true)) for (scale in 1..2) {
            val im = s.render(scale, 40f, grad)!!
            fun px(x: Int, y: Int) = im.pixels[y * im.w + x]
            val cores = ArrayList<Int>()
            for (y in 12 until im.h / 5) for (x in 12 until im.w - 24) {
                val p = px(x, y); val r = p shr 16 and 255; val g = p shr 8 and 255; val b = p and 255
                cores.add(abs(r - g) + abs(b - g))
            }
            cores.sort()
            println("escala $scale poluicao $grad: cor do fundo mediana ${cores[cores.size / 2]} p70 ${cores[cores.size * 7 / 10]} p90 ${cores[cores.size * 9 / 10]}")
            assertTrue("fundo colorido", cores[cores.size * 7 / 10] <= 3)
            val ppm = ByteArray(im.w * im.h * 3)
            for (i in 0 until im.w * im.h) { val p = im.pixels[i]; ppm[i * 3] = (p shr 16).toByte(); ppm[i * 3 + 1] = (p shr 8).toByte(); ppm[i * 3 + 2] = p.toByte() }
            java.io.File("build/teste_${scale}_$grad.ppm").writeBytes("P6 ${im.w} ${im.h} 255\n".toByteArray() + ppm)
            val c = px(im.w / 2, im.h / 2)
            println("  nebulosa r ${c shr 16 and 255} g ${c shr 8 and 255} b ${c and 255}")
            assertTrue("nebulosa perdeu a cor", (c shr 16 and 255) > (c shr 8 and 255) + 12)
        }
    }

    @Test fun tiffAbre() {
        val o = ByteArrayOutputStream(); val a = FloatArray(6) { it * 100f }
        Tiff.write(o, 3, 2, a, a, a, 0f, 60f)
        val b = ByteBuffer.wrap(o.toByteArray()).order(ByteOrder.LITTLE_ENDIAN)
        assertEquals(152 + 36, o.size()); assertEquals(42, b.getShort(2).toInt()); assertEquals(6000, b.getShort(152 + 6).toInt() and 0xFFFF)
        assertEquals(16, b.getShort(146).toInt())
        java.io.File("build/teste.tif").writeBytes(o.toByteArray())
    }
}
