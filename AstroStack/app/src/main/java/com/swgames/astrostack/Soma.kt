package com.swgames.astrostack

/**
 * Exposição longa feita de pedacinhos: soma várias fotos curtas (YUV) e devolve a média com casas decimais.
 * Serve pra celular que promete 32 s mas só obedece até meio segundo.
 */
class Soma(val w: Int, val h: Int) {
    private val cw = (w + 1) / 2
    private val ch = (h + 1) / 2
    private val y = IntArray(w * h)
    private val u = IntArray(cw * ch)
    private val v = IntArray(cw * ch)
    var n = 0
        private set

    fun clear() { y.fill(0); u.fill(0); v.fill(0); n = 0 }

    fun add(ya: ByteArray, yRow: Int, yPix: Int, ua: ByteArray, uRow: Int, uPix: Int, va: ByteArray, vRow: Int, vPix: Int) {
        for (j in 0 until h) {
            var s = j * yRow
            var o = j * w
            for (i in 0 until w) { y[o] += ya[s].toInt() and 0xFF; o++; s += yPix }
        }
        for (j in 0 until ch) {
            var a = j * uRow
            var b = j * vRow
            var o = j * cw
            for (i in 0 until cw) {
                u[o] += ua[a].toInt() and 0xFF
                v[o] += va[b].toInt() and 0xFF
                o++; a += uPix; b += vPix
            }
        }
        n++
    }

    fun toFrame(): Frame {
        val k = 1f / maxOf(1, n)
        val r = FloatArray(w * h)
        val g = FloatArray(w * h)
        val b = FloatArray(w * h)
        val lum = FloatArray(w * h)
        for (j in 0 until h) for (i in 0 until w) {
            val o = j * w + i
            val c = (j shr 1) * cw + (i shr 1)
            val yy = y[o] * k
            val uu = u[c] * k - 128f
            val vv = v[c] * k - 128f
            r[o] = yy + 1.402f * vv
            g[o] = yy - 0.344f * uu - 0.714f * vv
            b[o] = yy + 1.772f * uu
            lum[o] = yy
        }
        return Frame(w, h, r, g, b, lum)
    }
}
