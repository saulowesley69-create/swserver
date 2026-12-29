package com.swgames.astrostack

import java.io.OutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.max

// Kotlin puro (sem Android), pra poder ser testado no computador.

/** O que é preciso saber do sensor pra abrir o RAW. cfa: 0 RGGB, 1 GRBG, 2 GBRG, 3 BGGR. */
class RawInfo(val cfa: Int, val black: FloatArray, val white: Float)

/**
 * RAW do sensor -> Frame. Junta cada bloco de Bayer num pixel só (sem inventar cor),
 * então a imagem sai com metade da largura e com menos ruído. Continua linear.
 */
object RawConv {
    /** Escala: o RAW inteiro vai de 0 a 1020, pra o céu escuro não ficar esmagado perto do zero. */
    const val SCALE = 1020f

    fun binFor(w: Int): Int {
        var f = 2
        while (w / f > 2400) f += 2
        return f
    }

    fun toFrame(buf: ByteBuffer, w: Int, h: Int, rowStride: Int, info: RawInfo, gainR: Float, gainB: Float): Frame {
        val f = binFor(w)
        val ow = w / f
        val oh = h / f
        val r = FloatArray(ow * oh)
        val g = FloatArray(ow * oh)
        val b = FloatArray(ow * oh)
        val lum = FloatArray(ow * oh)
        // cor de cada posição do bloco 2x2 (0 = vermelho, 1 = verde, 2 = azul)
        val pat = when (info.cfa) {
            0 -> intArrayOf(0, 1, 1, 2)
            1 -> intArrayOf(1, 0, 2, 1)
            2 -> intArrayOf(1, 2, 0, 1)
            else -> intArrayOf(2, 1, 1, 0)
        }
        val k = FloatArray(4) { SCALE / max(1f, info.white - info.black[it]) }
        val sb = buf.duplicate().order(ByteOrder.LITTLE_ENDIAN)
        val rows = Array(f) { ShortArray(w) }
        val pairs = (f / 2) * (f / 2)
        for (oy in 0 until oh) {
            for (j in 0 until f) {
                sb.position((oy * f + j) * rowStride)
                sb.asShortBuffer().get(rows[j], 0, w)
            }
            for (ox in 0 until ow) {
                var sr = 0f
                var sg = 0f
                var sbl = 0f
                for (j in 0 until f) {
                    val row = rows[j]
                    val base = ox * f
                    for (i in 0 until f) {
                        val c = ((j and 1) shl 1) or (i and 1)
                        val v = ((row[base + i].toInt() and 0xFFFF) - info.black[c]) * k[c]
                        when (pat[c]) { 0 -> sr += v; 1 -> sg += v; else -> sbl += v }
                    }
                }
                val o = oy * ow + ox
                r[o] = sr / pairs * gainR
                g[o] = sg / (2 * pairs)
                b[o] = sbl / pairs * gainB
                lum[o] = 0.299f * r[o] + 0.587f * g[o] + 0.114f * b[o]
            }
        }
        return Frame(ow, oh, r, g, b, lum)
    }
}

/** TIFF simples, RGB de 16 bits, sem compressão. */
object Tiff {
    fun write(out: OutputStream, w: Int, h: Int, r: FloatArray, g: FloatArray, b: FloatArray, add: Float, mul: Float) {
        val size = w * h * 6
        val head = ByteBuffer.allocate(8 + 2 + 11 * 12 + 4 + 6).order(ByteOrder.LITTLE_ENDIAN)
        val data = head.capacity()
        val bits = data - 6
        head.put('I'.code.toByte()).put('I'.code.toByte()).putShort(42).putInt(8)
        head.putShort(11)
        fun tag(id: Int, type: Int, n: Int, v: Int) {
            head.putShort(id.toShort()).putShort(type.toShort()).putInt(n)
            if (type == 3 && n == 1) head.putShort(v.toShort()).putShort(0) else head.putInt(v)
        }
        tag(256, 4, 1, w); tag(257, 4, 1, h); tag(258, 3, 3, bits); tag(259, 3, 1, 1); tag(262, 3, 1, 2)
        tag(273, 4, 1, data); tag(274, 3, 1, 1); tag(277, 3, 1, 3); tag(278, 4, 1, h); tag(279, 4, 1, size); tag(284, 3, 1, 1)
        head.putInt(0)
        head.putShort(16).putShort(16).putShort(16)
        out.write(head.array())
        val line = ByteBuffer.allocate(w * 6).order(ByteOrder.LITTLE_ENDIAN)
        for (y in 0 until h) {
            line.clear()
            for (x in 0 until w) {
                val i = y * w + x
                for (a in arrayOf(r, g, b)) line.putShort(((a[i] + add) * mul).coerceIn(0f, 65535f).toInt().toShort())
            }
            out.write(line.array())
        }
    }
}
