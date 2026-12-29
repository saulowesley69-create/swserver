package com.swgames.astrostack

import org.junit.Assert.*
import org.junit.Test
import java.util.Random
import kotlin.math.exp

class SomaTeste {
    @Test fun corETamanhoBatem() {
        val s = Soma(4, 2)
        repeat(3) { s.add(ByteArray(12) { 100 }, 6, 1, ByteArray(6) { 128.toByte() }, 6, 2, ByteArray(6) { (128 + 10 * it).toByte() }, 6, 1) }
        val f = s.toFrame()
        assertEquals(100f, f.r[0], .01f); assertEquals(114.02f, f.r[2], .01f); assertEquals(100f, f.b[7], .01f)
    }

    /** Estrela que nem aparece numa foto de 0,5 s tem que aparecer depois de somar e empilhar. */
    @Test fun estrelaEscondidaAparece() {
        val w = 400; val h = 300; val rnd = Random(1); val pos = Random(4)
        val st = List(40) { floatArrayOf(30 + pos.nextFloat() * 330, 30 + pos.nextFloat() * 240, if (it < 20) 40f else 2f) }
        val uv = ByteArray(200 * 150) { 128.toByte() }
        val k = Stacker(w, h, null)
        for (g in 0 until 12) {
            val s = Soma(w, h)
            for (n in 0 until 12) {
                val a = FloatArray(w * h) { 8f }
                val dx = (g * 12 + n) * .075f
                for (q in st) for (y in q[1].toInt() - 5..q[1].toInt() + 5) for (x in (q[0] + dx).toInt() - 5..(q[0] + dx).toInt() + 5) {
                    val ex = x - q[0] - dx; val ey = y - q[1]
                    a[y * w + x] += q[2] * exp(-(ex * ex + ey * ey) / 3f)
                }
                s.add(ByteArray(w * h) { Math.round(a[it] + rnd.nextGaussian() * 4).toInt().coerceIn(0, 255).toByte() }, w, 1, uv, 200, 1, uv, 200, 1)
            }
            k.add(s.toFrame())
        }
        assertTrue("alinhou só ${k.stacked}", k.stacked >= 11)
        val im = k.render(1, 40f, false)!!
        val sorted = im.pixels.map { it and 255 }.sorted()
        val bg = sorted[sorted.size / 2]
        var seen = 0
        for (q in st.drop(20)) {
            var m = 0
            for (y in -2..2) for (x in -2..2) m = maxOf(m, im.pixels[(q[1].toInt() + y) * w + q[0].toInt() + x] and 255)
            if (m > bg + 25) seen++
        }
        println("escala 0 soma: $seen de 20 estrelas escondidas apareceram, fundo $bg")
        assertTrue("só $seen", seen >= 15)
    }
}
