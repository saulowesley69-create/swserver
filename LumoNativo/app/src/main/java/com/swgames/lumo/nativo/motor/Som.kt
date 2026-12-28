package com.swgames.lumo.nativo.motor

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.asin
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin

// Sons feitos por conta, na hora que o jogo abre pela primeira vez, e tocados pelo SoundPool (atraso mínimo no toque).
class Som(private val ctx: Context) {
    private val SR = 44100
    private val pool = SoundPool.Builder().setMaxStreams(10).setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build()
    private val ids = java.util.concurrent.ConcurrentHashMap<String, Int>()
    @Volatile var ligado = true

    private inner class Onda(seg: Double) {
        val d = FloatArray((seg * SR).toInt())
        fun tom(f: Double, dur: Double, tipo: Char, vol: Double, em: Double = 0.0, vai: Double = f): Onda {
            var fase = 0.0; val i0 = (em * SR).toInt(); val n = (dur * SR).toInt()
            for (i in 0 until n) { val t = i.toDouble() / SR; fase += f * (vai / f).pow(t / dur) / SR; val s = sin(2 * PI * fase)
                val o = when (tipo) { 't' -> asin(s) * 2 / PI; 'q' -> if (s >= 0) 1.0 else -1.0; else -> s }
                val e = if (t < .012) .0001 * (vol / .0001).pow(t / .012) else vol * (.0001 / vol).pow((t - .012) / max(.001, dur - .012))
                if (i0 + i < d.size) d[i0 + i] += (o * e).toFloat() }
            return this
        }
        fun sino(f: Double, dur: Double, vol: Double, em: Double = 0.0) = tom(f, dur, 's', vol, em).tom(f * 2.01, dur * .6, 's', vol * .35, em).tom(f * 3.02, dur * .3, 's', vol * .12, em)
    }
    private fun guarda(nome: String, o: Onda) {
        val arq = File(ctx.cacheDir, "som1_$nome.wav"); val b = ByteBuffer.allocate(44 + o.d.size * 2).order(ByteOrder.LITTLE_ENDIAN)
        b.put("RIFF".toByteArray()).putInt(36 + o.d.size * 2).put("WAVEfmt ".toByteArray()).putInt(16).putShort(1).putShort(1).putInt(SR).putInt(SR * 2).putShort(2).putShort(16).put("data".toByteArray()).putInt(o.d.size * 2)
        for (v in o.d) b.putShort((max(-1f, min(1f, v * 2.2f)) * 32000).toInt().toShort()); arq.writeBytes(b.array()); ids[nome] = pool.load(arq.path, 1)
    }
    init {
        Thread {
            try {
                val esc = doubleArrayOf(523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66)
                guarda("clique", Onda(.1).tom(560.0, .075, 's', .26, 0.0, 330.0).tom(1120.0, .03, 's', .07, 0.0, 760.0))
                guarda("poe", Onda(.12).tom(420.0, .09, 't', .14, 0.0, 640.0).tom(1260.0, .04, 's', .05, .01))
                guarda("tira", Onda(.12).tom(380.0, .09, 't', .12, 0.0, 220.0))
                guarda("gira", Onda(.1).tom(520.0, .07, 'q', .05, 0.0, 760.0).tom(1040.0, .04, 's', .04, .03))
                guarda("erro", Onda(.2).tom(130.0, .16, 'q', .08, 0.0, 90.0))
                for ((i, f) in esc.withIndex()) guarda("cristal$i", Onda(.65).sino(f, .6, .16))
                guarda("venceu", Onda(1.2).sino(esc[0], .7, .14).sino(esc[2], .7, .14, .12).sino(esc[4], .7, .14, .24).sino(esc[5] * 2, .7, .14, .36))
                for ((i, f) in doubleArrayOf(784.0, 988.0, 1319.0).withIndex()) guarda("estrela$i", Onda(.9).sino(f, .8, .16).tom(f * 2, .12, 's', .05, .06))
                guarda("perdeu", Onda(1.3).tom(440.0, .35, 't', .12, 0.0, 260.0).tom(330.0, .45, 't', .1, .22, 165.0).tom(220.0, .7, 's', .1, .5, 110.0))
            } catch (e: Exception) { android.util.Log.w("LUMO", "som: $e") }
        }.start()
    }
    fun toca(nome: String, vol: Float = 1f) { if (ligado) ids[nome]?.let { pool.play(it, vol, vol, 1, 0, 1f) } }
}
