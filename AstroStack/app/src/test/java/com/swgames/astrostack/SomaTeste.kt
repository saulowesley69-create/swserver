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

    /** "Tirar poluição" tem que tirar a luz da cidade e DEIXAR uma nuvem grande e fraca. */
    @Test fun poluicaoSaiNuvemFica() {
        val w = 480; val h = 800; val rnd = Random(2); val pos = Random(6)
        val st = List(60) { floatArrayOf(20 + pos.nextFloat() * 440, 20 + pos.nextFloat() * 760) }
        val k = Stacker(w, h, null, true)
        repeat(8) {
            val a = FloatArray(w * h) { i ->
                val x = i % w; val y = i / w
                val city = 45f * (y / 800f) * (y / 800f) + 12f * x / w
                val c = 7f * exp(-((x - 300f) * (x - 300f) + (y - 560f) * (y - 560f)) / (2 * 38f * 38f))
                (20 + city + c + rnd.nextGaussian() * 4).toFloat()
            }
            for (q in st) for (y in -4..4) for (x in -4..4) a[(q[1].toInt() + y) * w + q[0].toInt() + x] += 120 * exp(-(x * x + y * y) / 3f)
            k.add(Frame(w, h, a.copyOf(), a.copyOf(), a.copyOf(), a.copyOf()))
        }
        val im = k.render(1, 40f, true)!!
        fun med(cx: Int, cy: Int): Int { val v = ArrayList<Int>(); for (y in cy - 14..cy + 14) for (x in cx - 14..cx + 14) v.add(im.pixels[y * w + x] and 255); v.sort(); return v[v.size / 2] }
        val cloud = med(300, 560); val sides = listOf(med(60, 60), med(420, 60), med(60, 740), med(420, 740), med(90, 560), med(240, 300))
        println("escala 0 poluicao nova: nuvem $cloud ceu $sides")
        assertTrue("apagou a nuvem", cloud > sides.max() + 15)
        assertTrue("sobrou luz de cidade $sides", sides.max() - sides.min() < 30)
    }

    /** O realce não pode deixar as estrelas brancas. */
    @Test fun estrelaGuardaACor() {
        val w = 200; val h = 200; val rnd = Random(1)
        val k = Stacker(w, h, null)
        val tint = floatArrayOf(1.25f, .95f, .6f)
        val st = List(25) { intArrayOf(30 + (it % 5) * 34, 30 + (it / 5) * 34) }
        repeat(12) {
            val c = Array(3) { FloatArray(w * h) { (25 + rnd.nextGaussian() * 4).toFloat() } }
            for (q in st) for (y in q[1] - 5..q[1] + 5) for (x in q[0] - 5..q[0] + 5) {
                val e = 150f * exp(-((x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1])) / 3f)
                for (j in 0..2) c[j][y * w + x] = (c[j][y * w + x] + e * tint[j]).coerceIn(0f, 255f)
            }
            k.add(Frame(w, h, c[0], c[1], c[2], FloatArray(w * h) { (c[0][it] + c[1][it] + c[2][it]) / 3f }))
        }
        val im = k.render(1, 40f, false)!!
        val p = im.pixels[st[12][1] * w + st[12][0]]
        val red = p shr 16 and 255; val blue = p and 255
        assertTrue("laranja virou $red x $blue", red > blue * 1.5f)
    }

    /** Separar as estrelas tem que clarear e avermelhar uma nuvem fraca sem mexer no céu vazio. */
    @Test fun separarEstrelasRealcaNuvem() {
        val w = 480; val h = 800; val rnd = Random(2)
        val k = Stacker(w, h, null)
        // sem estrelas o empilhador não tem como alinhar; ficam longe das áreas medidas
        val pos = Random(7)
        val estrelas = List(60) { floatArrayOf(20f + pos.nextInt(w - 40), 20f + pos.nextInt(300)) }
        val luz = FloatArray(w * h)
        for ((sx, sy) in estrelas) for (y in -4..4) for (x in -4..4) {
            luz[(sy.toInt() + y) * w + sx.toInt() + x] += 180f * exp(-(x * x + y * y) / 4f)
        }
        repeat(10) {
            val c = Array(3) { j -> FloatArray(w * h) { i ->
                val x = i % w; val y = i / w
                val n = floatArrayOf(6f, 2f, 3f)[j] * exp(-((x - 250f) * (x - 250f) + (y - 400f) * (y - 400f)) / (2 * 35f * 35f))
                (20 + 35f * (y / 800f) + n + luz[i] + rnd.nextGaussian() * 4).toFloat() } }
            k.add(Frame(w, h, c[0], c[1], c[2], FloatArray(w * h) { (c[0][it] + c[1][it] + c[2][it]) / 3f }))
        }
        val a = k.render(1, 40f, true, false)!!; val b = k.render(1, 40f, true, false, true)!!
        fun mean(p: IntArray, cx: Int, sh: Int): Float { var s = 0f; for (y in 390..410) for (x in cx - 10..cx + 10) s += p[y * w + x] shr sh and 255; return s / 441 }
        assertTrue("nuvem não clareou", mean(b.pixels, 250, 16) > mean(a.pixels, 250, 16) + 12)
        assertTrue("nuvem sem cor", mean(b.pixels, 250, 16) > mean(b.pixels, 250, 8) + 10)
        assertEquals(mean(a.pixels, 80, 16), mean(b.pixels, 80, 16), 3f)
    }
}
