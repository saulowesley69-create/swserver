package com.swgames.astrostack

import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// Este arquivo é Kotlin puro (sem Android), pra poder ser testado no computador.

/** Uma foto convertida em cores (0..255) + brilho (lum). */
class Frame(
    val w: Int,
    val h: Int,
    val r: FloatArray,
    val g: FloatArray,
    val b: FloatArray,
    val lum: FloatArray,
) {
    /** Fundo do céu (mediana) e ruído (sigma) estimados por amostragem. */
    fun bgStats(): Pair<Float, Float> {
        val step = max(1, (w * h) / 60000)
        val n = (w * h) / step
        val s = FloatArray(n)
        for (k in 0 until n) s[k] = lum[k * step]
        s.sort()
        val med = s[n / 2]
        for (k in 0 until n) s[k] = abs(s[k] - med)
        s.sort()
        val sigma = max(1.4826f * s[n / 2], 0.5f)
        return Pair(med, sigma)
    }

    /** Pixels quentes: pontinhos isolados muito mais fortes que os 4 vizinhos. */
    fun removeHotPixels(sigma: Float) {
        val thr = 4f * sigma + 15f
        for (y in 3 until h - 3) {
            val row = y * w
            for (x in 3 until w - 3) {
                val i = row + x
                val v = lum[i]
                val m = max(max(lum[i - 1], lum[i + 1]), max(lum[i - w], lum[i + w]))
                if (v <= m + thr) continue
                // estrela nítida sempre espalha um pouco de luz pros vizinhos; pixel quente não
                val sky = (lum[i - 3] + lum[i + 3] + lum[i - 3 * w] + lum[i + 3 * w]) * 0.25f
                if (v - sky > 6f * max(0f, m - sky) + thr) {
                    lum[i] = (lum[i - 1] + lum[i + 1] + lum[i - w] + lum[i + w]) * 0.25f
                    r[i] = (r[i - 1] + r[i + 1] + r[i - w] + r[i + w]) * 0.25f
                    g[i] = (g[i - 1] + g[i + 1] + g[i - w] + g[i + w]) * 0.25f
                    b[i] = (b[i - 1] + b[i + 1] + b[i - w] + b[i + w]) * 0.25f
                }
            }
        }
    }
}

data class Star(val x: Float, val y: Float, val flux: Float)

/** Transformação (rotação + deslocamento) que leva a foto nova até a foto de referência. */
data class Transform(val c: Float, val s: Float, val tx: Float, val ty: Float) {
    fun mapX(x: Float, y: Float) = c * x - s * y + tx
    fun mapY(x: Float, y: Float) = s * x + c * y + ty
    fun invX(x: Float, y: Float) = c * (x - tx) + s * (y - ty)
    fun invY(x: Float, y: Float) = -s * (x - tx) + c * (y - ty)

    companion object {
        val IDENTITY = Transform(1f, 0f, 0f, 0f)
    }
}

/** Transform + correção curva da lente. Diz de onde, na foto nova, vem cada ponto da pilha. */
class Warp(val t: Transform, val px: FloatArray, val py: FloatArray, w: Int, h: Int) {
    private val hw = w / 2f
    private val hh = h / 2f
    private val k = 1f / hw
    fun u(x: Float) = (x - hw) * k
    fun v(y: Float) = (y - hh) * k
    private fun poly(p: FloatArray, a: Float, b: Float) =
        (p[0] + p[1] * a + p[2] * b + p[3] * a * a + p[4] * a * b + p[5] * b * b).coerceIn(-25f, 25f)
    fun srcX(x: Float, y: Float) = t.invX(x, y) + poly(px, u(x), v(y))
    fun srcY(x: Float, y: Float) = t.invY(x, y) + poly(py, u(x), v(y))
}

object StarDetector {
    /** Acha estrelas olhando o quanto cada ponto passa do céu EM VOLTA dele (cidade clareia um lado só). */
    fun detect(f: Frame, maxStars: Int): List<Star> {
        val w = f.w
        val h = f.h
        val big = boxBlur(boxBlur(f.lum, w, h, 12), w, h, 12)
        val l = boxBlur(f.lum, w, h, 1)
        for (i in l.indices) l[i] -= big[i]
        val step = max(1, l.size / 60000)
        val smp = FloatArray(l.size / step) { l[it * step] }
        smp.sort()
        val med = smp[smp.size / 2]
        for (i in smp.indices) smp[i] = abs(smp[i] - med)
        smp.sort()
        val sig = max(1.4826f * smp[smp.size / 2], 0.1f)
        val thr = med + max(6f * sig, 0.8f)
        val border = 10
        val found = ArrayList<Star>()
        for (y in border until h - border) {
            val row = y * w
            for (x in border until w - border) {
                val i = row + x
                val v = l[i]
                if (v <= thr) continue
                var isMax = true
                for (dy in -3..3) for (dx in -3..3) {
                    if (dx == 0 && dy == 0) continue
                    val u = l[i + dy * w + dx]
                    if (u > v || (u == v && (dy < 0 || (dy == 0 && dx < 0)))) isMax = false
                }
                if (!isMax) continue
                // estrela é um ponto isolado: folha, fio e telhado têm brilho (ou sombra) em volta
                var ring = 0f
                for (d in -7..7) {
                    ring = max(ring, abs(l[i - 7 * w + d] - med)); ring = max(ring, abs(l[i + 7 * w + d] - med))
                    ring = max(ring, abs(l[i + d * w - 7] - med)); ring = max(ring, abs(l[i + d * w + 7] - med))
                }
                if (ring > max(0.4f * (v - med), 5f * sig)) continue
                var sx = 0f
                var sy = 0f
                var sw = 0f
                for (dy in -3..3) for (dx in -3..3) {
                    val wt = l[i + dy * w + dx] - med
                    if (wt > 0f) { sx += wt * dx; sy += wt * dy; sw += wt }
                }
                if (sw > 0f) found.add(Star(x + sx / sw, y + sy / sw, sw))
            }
        }
        found.sortByDescending { it.flux }
        return if (found.size > maxStars) found.subList(0, maxStars).toList() else found
    }
}

object Aligner {
    /** Retorna a transformação cur -> ref, ou null se não deu pra alinhar. */
    fun align(ref: List<Star>, cur: List<Star>, prior: Transform, width: Int): Transform? {
        if (ref.size < 5 || cur.size < 5) return null
        val r = ref.take(50)
        val cAll = cur.take(80)
        val c = cAll.take(50)

        // 1) Votação: qual deslocamento junta mais pares de estrelas?
        val bin = 3f
        val maxShift = width * 0.25f
        val votes = HashMap<Long, Int>()
        val px = FloatArray(c.size) { prior.mapX(c[it].x, c[it].y) }
        val py = FloatArray(c.size) { prior.mapY(c[it].x, c[it].y) }
        for (rs in r) {
            for (j in c.indices) {
                val dx = rs.x - px[j]
                val dy = rs.y - py[j]
                if (abs(dx) > maxShift || abs(dy) > maxShift) continue
                val key = key((dx / bin).roundToInt(), (dy / bin).roundToInt())
                votes[key] = (votes[key] ?: 0) + 1
            }
        }
        if (votes.isEmpty()) return null
        var bestKey = 0L
        var bestScore = -1
        for (k in votes.keys) {
            val kx = (k shr 32).toInt()
            val ky = k.toInt()
            var score = 0
            for (a in -1..1) for (b in -1..1) score += votes[key(kx + a, ky + b)] ?: 0
            if (score > bestScore) {
                bestScore = score
                bestKey = k
            }
        }
        val offX = (bestKey shr 32).toInt() * bin
        val offY = bestKey.toInt() * bin

        // 2) Pares perto do deslocamento vencedor
        val coarse = Transform(prior.c, prior.s, prior.tx + offX, prior.ty + offY)
        var t = fit(match(r, c, coarse, bin * 2f)) ?: return null

        // 3) Refinamento com mais estrelas e tolerância menor
        val fine = match(ref.take(80), cAll, t, 2.5f)
        t = fit(fine) ?: t

        // Só vale se boa parte das estrelas casou. Com poucas, seria um encaixe no chute, que borra a pilha.
        if (match(ref.take(80), cAll, t, 5f).size < max(6, min(r.size, c.size) / 4)) return null
        // Sanidade: rotação pequena entre fotos
        if (abs(t.s) > 0.2f) return null
        return t
    }

    /**
     * Lente grande-angular entorta as bordas, então só girar e deslocar não basta.
     * Aqui as estrelas dizem quanto cada canto precisa ser puxado (curva de 2º grau).
     */
    fun warp(ref: List<Star>, cur: List<Star>, t: Transform, w: Int, h: Int): Warp {
        var out = Warp(t, FloatArray(6), FloatArray(6), w, h)
        for (tol in floatArrayOf(7f, 4f, 2.5f, 2f)) {
            val cand = ArrayList<FloatArray>() // u, v, erroX, erroY
            for (rs in ref) {
                val sx = out.srcX(rs.x, rs.y)
                val sy = out.srcY(rs.x, rs.y)
                var best: Star? = null
                var bd = tol * tol
                var near = 0
                for (cs in cur) {
                    val d = (cs.x - sx) * (cs.x - sx) + (cs.y - sy) * (cs.y - sy)
                    if (d < tol * tol) near++
                    if (d < bd) { bd = d; best = cs }
                }
                val q = best ?: continue
                if (near > 1) continue // dúvida entre duas estrelas: não usa
                cand.add(floatArrayOf(out.u(rs.x), out.v(rs.y), q.x - t.invX(rs.x, rs.y), q.y - t.invY(rs.x, rs.y), sqrt(bd)))
            }
            if (cand.size < 8) return out
            val med = cand.map { it[4] }.sorted()[cand.size / 2]
            val use = cand.filter { it[4] <= 3f * med + 0.5f }
            val quad = use.size >= 14
            out = Warp(t, solve(use, 2, quad), solve(use, 3, quad), w, h)
        }
        return out
    }

    /** Mínimos quadrados com freio nos termos curvos, pra não inventar onde não tem estrela. */
    private fun solve(p: List<FloatArray>, col: Int, quad: Boolean): FloatArray {
        val n = if (quad) 6 else 3
        val m = Array(n) { DoubleArray(n + 1) }
        for (q in p) {
            val u = q[0].toDouble()
            val v = q[1].toDouble()
            val f = doubleArrayOf(1.0, u, v, u * u, u * v, v * v)
            for (i in 0 until n) {
                for (j in 0 until n) m[i][j] += f[i] * f[j]
                m[i][n] += f[i] * q[col]
            }
        }
        for (i in 1 until n) m[i][i] += if (i < 3) 0.05 else 0.2
        for (i in 0 until n) {
            var pv = i
            for (k in i + 1 until n) if (abs(m[k][i]) > abs(m[pv][i])) pv = k
            val tmp = m[i]; m[i] = m[pv]; m[pv] = tmp
            if (abs(m[i][i]) < 1e-9) return FloatArray(6)
            for (k in 0 until n) if (k != i) {
                val z = m[k][i] / m[i][i]
                for (j in i..n) m[k][j] -= z * m[i][j]
            }
        }
        return FloatArray(6) { if (it < n) (m[it][n] / m[it][it]).toFloat() else 0f }
    }

    private fun key(x: Int, y: Int): Long = (x.toLong() shl 32) or (y.toLong() and 0xffffffffL)

    private fun match(ref: List<Star>, cur: List<Star>, t: Transform, tol: Float): List<Pair<Star, Star>> {
        val pairs = ArrayList<Pair<Star, Star>>()
        val tol2 = tol * tol
        for (cs in cur) {
            val mx = t.mapX(cs.x, cs.y)
            val my = t.mapY(cs.x, cs.y)
            var best: Star? = null
            var bestD = tol2
            for (rs in ref) {
                val dx = rs.x - mx
                val dy = rs.y - my
                val d = dx * dx + dy * dy
                if (d < bestD) {
                    bestD = d
                    best = rs
                }
            }
            if (best != null) pairs.add(Pair(cs, best))
        }
        return pairs
    }

    /** Ajuste por mínimos quadrados (Kabsch 2D): rotação + deslocamento. */
    private fun fit(pairs: List<Pair<Star, Star>>): Transform? {
        if (pairs.size < 4) return null
        var ax = 0.0
        var ay = 0.0
        var bx = 0.0
        var by = 0.0
        for ((a, b) in pairs) {
            ax += a.x; ay += a.y; bx += b.x; by += b.y
        }
        val n = pairs.size.toDouble()
        ax /= n; ay /= n; bx /= n; by /= n
        var sxx = 0.0
        var sxy = 0.0
        for ((a, b) in pairs) {
            val x1 = a.x - ax
            val y1 = a.y - ay
            val x2 = b.x - bx
            val y2 = b.y - by
            sxx += x1 * x2 + y1 * y2
            sxy += x1 * y2 - y1 * x2
        }
        val th = atan2(sxy, sxx)
        val c = cos(th)
        val s = sin(th)
        val tx = bx - (c * ax - s * ay)
        val ty = by - (s * ax + c * ay)
        return Transform(c.toFloat(), s.toFloat(), tx.toFloat(), ty.toFloat())
    }
}

/** Master dark: média de fotos com a lente tampada (mesma exposição e ISO). */
class MasterDark(val w: Int, val h: Int, val r: FloatArray, val g: FloatArray, val b: FloatArray,
                 val exposureNs: Long, val iso: Int, val frames: Int)

class DarkBuilder(val w: Int, val h: Int, val exposureNs: Long, val iso: Int) {
    private val sr = FloatArray(w * h)
    private val sg = FloatArray(w * h)
    private val sb = FloatArray(w * h)
    var count = 0
        private set

    fun add(f: Frame) {
        if (f.w != w || f.h != h) return
        for (i in 0 until w * h) {
            sr[i] += f.r[i]; sg[i] += f.g[i]; sb[i] += f.b[i]
        }
        count++
    }

    fun build(): MasterDark? {
        if (count == 0) return null
        val inv = 1f / count
        for (i in 0 until w * h) {
            sr[i] *= inv; sg[i] *= inv; sb[i] *= inv
        }
        // Guarda só o PADRÃO do dark (sem o nível de preto), pra não jogar o céu abaixo de zero
        for (a in listOf(sr, sg, sb)) {
            val step = max(1, a.size / 50000)
            val smp = FloatArray(a.size / step) { a[it * step] }
            smp.sort()
            val med = smp[smp.size / 2]
            for (i in a.indices) a[i] -= med
        }
        return MasterDark(w, h, sr, sg, sb, exposureNs, iso, count)
    }
}

/**
 * A pilha. Guarda média e variância de cada pixel ao vivo (Welford),
 * e a partir da 3ª foto rejeita o que foge mais de 3σ (avião, satélite, pixel quente).
 */
class Stacker(val w: Int, val h: Int, private val dark: MasterDark?, private val gallery: Boolean = false) {
    private val mr = FloatArray(w * h)
    private val mg = FloatArray(w * h)
    private val mb = FloatArray(w * h)
    private val vr = FloatArray(w * h)
    private val vg = FloatArray(w * h)
    private val vb = FloatArray(w * h)
    private val cnt = ShortArray(w * h)
    /** Quantas fotos passaram por aqui, mesmo as recusadas: diz se é borda da imagem ou não. */
    private val cov = ShortArray(w * h)
    private var skyR = 0f
    private var skyG = 0f
    private var skyB = 0f
    private var refStars: List<Star>? = null
    private var prior = Transform.IDENTITY
    private var misses = 0
    var stacked = 0
        private set
    var lastStarCount = 0
        private set
    /** % de pixels rejeitados na última foto */
    var lastRejectedPct = 0f
        private set
    val usesDark get() = dark != null

    // Sem dark frame: estima o padrão fixo do sensor pela média SEM alinhar.
    private val ur: FloatArray? = if (dark == null && !gallery) FloatArray(w * h) else null
    private val ug: FloatArray? = if (dark == null && !gallery) FloatArray(w * h) else null
    private val ub: FloatArray? = if (dark == null && !gallery) FloatArray(w * h) else null
    private var rawFrames = 0

    /** Adiciona uma foto. Retorna false se ela foi rejeitada (não alinhou). */
    fun add(f: Frame): Boolean {
        if (f.w != w || f.h != h) return false
        val d = dark
        if (d != null && d.w == w && d.h == h) {
            for (i in 0 until w * h) {
                f.r[i] -= d.r[i]; f.g[i] -= d.g[i]; f.b[i] -= d.b[i]
                f.lum[i] = 0.299f * f.r[i] + 0.587f * f.g[i] + 0.114f * f.b[i]
            }
        }
        val (_, sigma) = f.bgStats()
        if (!gallery) f.removeHotPixels(sigma) // a câmera do celular já faz isso nas fotos dela
        val a = ur
        val bg = ug
        val c = ub
        if (a != null && bg != null && c != null) {
            for (i in 0 until w * h) {
                a[i] += f.r[i]; bg[i] += f.g[i]; c[i] += f.b[i]
            }
            rawFrames++
            // só depois que o céu já andou no sensor: antes disso estrela e defeito são iguais
            val moved = max(abs(prior.tx), abs(prior.ty))
            if (rawFrames >= 4 && moved > 8f) removeFixedPattern(f, sigma, a, bg, c)
        }
        val stars = StarDetector.detect(f, 200)
        lastStarCount = stars.size
        val ref = refStars
        val t: Transform
        if (ref == null) {
            if (stars.size < 6) return false
            refStars = stars
            t = Transform.IDENTITY
        } else {
            t = Aligner.align(ref, stars, prior, w) ?: Aligner.align(ref, stars, Transform.IDENTITY, w) ?: run {
                // a 1ª foto saiu tremida e nada casa com ela: recomeça usando esta como base
                if (stacked == 1 && ++misses >= 3 && stars.size >= 6) {
                    for (z in listOf(mr, mg, mb, vr, vg, vb)) z.fill(0f)
                    cnt.fill(0); cov.fill(0)
                    refStars = null; prior = Transform.IDENTITY; stacked = 0; misses = 0
                }
                return false
            }
            prior = t
        }
        skyR = channelMedian(f.r); skyG = channelMedian(f.g); skyB = channelMedian(f.b)
        val q = if (ref == null) Warp(t, FloatArray(6), FloatArray(6), w, h) else Aligner.warp(ref, stars, t, w, h)
        accumulate(f, q)
        stacked++
        return true
    }

    /**
     * Pixel morno: na média SEM alinhar ele fica sempre no mesmo lugar e sozinho.
     * Estrela deixa um rastro (vários vizinhos acesos), então não entra aqui.
     */
    private fun removeFixedPattern(f: Frame, sigma: Float, ur: FloatArray, ug: FloatArray, ub: FloatArray) {
        val inv = 1f / rawFrames
        val min = 2.5f * sigma / sqrt(rawFrames.toFloat())
        val nb = FloatArray(8)
        for ((u, target) in listOf(Pair(ur, f.r), Pair(ug, f.g), Pair(ub, f.b))) {
            for (y in 1 until h - 1) for (x in 1 until w - 1) {
                val i = y * w + x
                val v = u[i]
                var hi1 = -1e30f; var hi2 = -1e30f; var hi3 = -1e30f
                nb[0] = u[i - 1]; nb[1] = u[i + 1]; nb[2] = u[i - w]; nb[3] = u[i + w]
                nb[4] = u[i - w - 1]; nb[5] = u[i - w + 1]; nb[6] = u[i + w - 1]; nb[7] = u[i + w + 1]
                for (q in nb) {
                    if (q > hi1) { hi3 = hi2; hi2 = hi1; hi1 = q } else if (q > hi2) { hi3 = hi2; hi2 = q } else if (q > hi3) hi3 = q
                }
                val d = (v - hi3) * inv
                if (d > min) target[i] -= d
            }
        }
        for (i in 0 until w * h) f.lum[i] = 0.299f * f.r[i] + 0.587f * f.g[i] + 0.114f * f.b[i]
    }

    private fun channelMedian(a: FloatArray): Float {
        val step = max(1, a.size / 20000)
        val v = FloatArray(a.size / step) { a[it * step] }
        v.sort()
        return v[v.size / 2]
    }

    private fun accumulate(f: Frame, t: Warp) {
        val maxX = (w - 1).toFloat()
        val maxY = (h - 1).toFloat()
        val kappa = 3f
        var rejected = 0L
        var tested = 0L
        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val xs = t.srcX(x.toFloat(), y.toFloat())
                val ys = t.srcY(x.toFloat(), y.toFloat())
                if (xs >= 0f && ys >= 0f && xs < maxX && ys < maxY) {
                    val x0 = xs.toInt()
                    val y0 = ys.toInt()
                    val fx = xs - x0
                    val fy = ys - y0
                    val w00 = (1f - fx) * (1f - fy)
                    val w10 = fx * (1f - fy)
                    val w01 = (1f - fx) * fy
                    val w11 = fx * fy
                    val i = y0 * w + x0
                    val o = row + x
                    val pr = f.r[i] * w00 + f.r[i + 1] * w10 + f.r[i + w] * w01 + f.r[i + w + 1] * w11
                    val pg = f.g[i] * w00 + f.g[i + 1] * w10 + f.g[i + w] * w01 + f.g[i + w + 1] * w11
                    val pb = f.b[i] * w00 + f.b[i + 1] * w10 + f.b[i + w] * w01 + f.b[i + w + 1] * w11
                    val n = cnt[o].toInt()
                    cov[o]++
                    var accept = true
                    if (n >= 3) {
                        tested++
                        val inv = 1f / (n - 1)
                        // piso no sigma: estrela pisca muito, então quanto mais acima do céu, mais folga
                        val sr = max(sqrt(vr[o] * inv), 2f + 0.05f * abs(mr[o]) + 0.35f * max(0f, mr[o] - skyR))
                        val sg = max(sqrt(vg[o] * inv), 2f + 0.05f * abs(mg[o]) + 0.35f * max(0f, mg[o] - skyG))
                        val sb = max(sqrt(vb[o] * inv), 2f + 0.05f * abs(mb[o]) + 0.35f * max(0f, mb[o] - skyB))
                        if (abs(pr - mr[o]) > kappa * sr || abs(pg - mg[o]) > kappa * sg || abs(pb - mb[o]) > kappa * sb) {
                            accept = false
                            rejected++
                        }
                    }
                    if (accept) {
                        val n1 = n + 1
                        val inv1 = 1f / n1
                        var d = pr - mr[o]; mr[o] += d * inv1; vr[o] += d * (pr - mr[o])
                        d = pg - mg[o]; mg[o] += d * inv1; vg[o] += d * (pg - mg[o])
                        d = pb - mb[o]; mb[o] += d * inv1; vb[o] += d * (pb - mb[o])
                        cnt[o] = n1.toShort()
                    }
                }
            }
        }
        lastRejectedPct = if (tested > 0) 100f * rejected / tested else 0f
    }

    /**
     * Gera a imagem final esticada (cores ARGB).
     * @param scale 1 = resolução cheia, 2 = metade (pra mostrar na tela)
     * @param strength 0..100, força do realce
     * @param removeGradient tira o brilho da poluição luminosa
     * @param redNebula realça o vermelho do hidrogênio (H-alfa) fraco e espalhado
     */
    fun render(scale: Int, strength: Float, removeGradient: Boolean, redNebula: Boolean = false, boostNebula: Boolean = false): RenderedImage? {
        if (stacked == 0) return null
        val dw = w / scale
        val dh = h / scale
        val n = dw * dh
        val rr = FloatArray(n)
        val gg = FloatArray(n)
        val bb = FloatArray(n)
        val good = BooleanArray(n)
        val minCount = max(1, (stacked * 0.6f).toInt())
        for (y in 0 until dh) {
            for (x in 0 until dw) {
                var r = 0f
                var g = 0f
                var b = 0f
                var k = 0
                for (yy in 0 until scale) {
                    val row = (y * scale + yy) * w
                    for (xx in 0 until scale) {
                        val i = row + x * scale + xx
                        val c = cnt[i].toInt()
                        if (c > 0) {
                            r += mr[i]; g += mg[i]; b += mb[i]; k++
                        }
                    }
                }
                val o = y * dw + x
                if (k > 0) {
                    rr[o] = r / k; gg[o] = g / k; bb[o] = b / k
                }
                good[o] = cov[(y * scale) * w + x * scale] >= minCount
            }
        }
        // Bordas com poucas fotos: preenche com o fundo médio (depois vira preto)
        for (a in listOf(rr, gg, bb)) {
            val vals = ArrayList<Float>()
            var i = 0
            while (i < n) { if (good[i]) vals.add(a[i]); i += 7 }
            vals.sort()
            val fill = if (vals.isEmpty()) 0f else vals[vals.size / 2]
            for (j in 0 until n) if (!good[j]) a[j] = fill
        }
        val area0 = findSky(gg, dw, dh)
        if (removeGradient) {
            subtractGradient(rr, dw, dh, area0)
            subtractGradient(gg, dw, dh, area0)
            subtractGradient(bb, dw, dh, area0)
        }
        // Cada canal com o fundo na mesma altura ANTES de mexer na cor (senão o céu inteiro parece colorido)
        run {
            val a = median(rr, good); val b = median(gg, good); val c = median(bb, good); val m = (a + b + c) / 3f
            for (i in 0 until n) { rr[i] += m - a; gg[i] += m - b; bb[i] += m - c }
        }
        val sky = BooleanArray(n) { area0.at((it % dw + 0.5f) / dw, (it / dw + 0.5f) / dh) }
        val neb = if (boostNebula) starless(rr, gg, bb, sky, good, dw, dh, scale) else null
        val ha = if (redNebula) hydrogen(rr, gg, bb, good, sky, dw, dh, scale) else null
        // Só guarda cor onde existe sinal de verdade (estrela ou nebulosa). No céu vazio a "cor" é só ruído,
        // e borrar esse ruído virava aquelas manchas roxas e azuis.
        val lum = FloatArray(n) { (rr[it] + gg[it] + bb[it]) / 3f }
        val fine = boxBlur(lum, dw, dh, 1)
        val wide = boxBlur(boxBlur(lum, dw, dh, max(3, 12 / scale)), dw, dh, max(3, 12 / scale))
        val far = boxBlur(boxBlur(lum, dw, dh, max(20, 160 / scale)), dw, dh, max(20, 160 / scale))
        val sf = robustSigma(fine, far, good)
        val sw = robustSigma(wide, far, good)
        // Cantos claros têm mais ruído que o resto: ali a exigência sobe junto
        val grain = FloatArray(n) { min(abs(lum[it] - fine[it]), 6f * sf) }
        val gr = max(8, 40 / scale)
        val local = boxBlur(boxBlur(grain, dw, dh, gr), dw, dh, gr)
        val gm = max(median(local, good), 0.01f)
        for (i in 0 until n) local[i] = (local[i] / gm).coerceIn(1f, 5f)
        val star = FloatArray(n) { val q = sf * local[it]; ((fine[it] - far[it] - 2.5f * q) / (2.5f * q)).coerceIn(0f, 1f) }
        val sr = max(1, 6 / scale)
        val starWide = boxBlur(star, dw, dh, sr)
        val area = ((2 * sr + 1) * (2 * sr + 1)).toFloat()
        val mask0 = FloatArray(n) {
            val nearStar = (starWide[it] * area / 6f).coerceIn(0f, 1f)
            val nebula = ((wide[it] - far[it] - 4f * sw * local[it]) / (10f * sw * local[it])).coerceIn(0f, 1f) * (if (sky[it]) 1f else 0f)
            max(star[it], max(nearStar, nebula))
        }
        val mask = boxBlur(boxBlur(mask0, dw, dh, max(1, 3 / scale)), dw, dh, max(1, 3 / scale))
        // onde tem estrela (miolo e halo): ali o realce tem que guardar a cor
        val starColor = FloatArray(n) { max(star[it], (starWide[it] * area / 6f).coerceIn(0f, 1f)) }
        // A cor vem da PROPORÇÃO entre os canais numa vizinhança, só do que está acima do céu.
        // Assim cada estrela tem uma cor só, e ela some junto com o brilho em vez de virar pontinho.
        val lumBg = median(lum, good)
        val sig = FloatArray(n) { min(max(0f, fine[it] - far[it] - 2f * sf * local[it]), 12f * sf) }
        val cr = max(2, 5 / scale)
        fun soft(a: FloatArray) = boxBlur(boxBlur(a, dw, dh, cr), dw, dh, cr)
        fun tint(a: FloatArray): FloatArray {
            val f1 = boxBlur(a, dw, dh, 1)
            val fa = boxBlur(boxBlur(a, dw, dh, max(20, 160 / scale)), dw, dh, max(20, 160 / scale))
            val num = soft(FloatArray(n) { (f1[it] - fa[it]) * sig[it] })
            val base = soft(FloatArray(n) { (fine[it] - far[it]) * sig[it] })
            val floor = 0.05f * sf * sf
            return FloatArray(n) { ((num[it] - base[it]) / (base[it] + floor)).coerceIn(-0.4f, 0.55f) }
        }
        val dr = tint(rr)
        val dg = tint(gg)
        val db = tint(bb)
        // brilho: nítido nas estrelas, mais liso no céu vazio
        val lumSoft = FloatArray(n) { min(lum[it], wide[it] + 4f * sf * local[it]) }.let { boxBlur(boxBlur(it, dw, dh, 2), dw, dh, 2) }
        for (i in 0 until n) {
            val m = mask[i]
            val k = star[i] // só o miolo da estrela fica 100% nítido; halo e nebulosa ficam lisos
            val l = k * (0.7f * lum[i] + 0.3f * fine[i]) + (1f - k) * (0.3f * fine[i] + 0.7f * lumSoft[i])
            val up = m * min(max(0f, l - lumBg), 160f)
            rr[i] = l + dr[i] * up; gg[i] = l + dg[i] * up; bb[i] = l + db[i] * up
        }

        // Fundo neutro: iguala a mediana dos 3 canais (tira o tom verde/roxo do céu)
        val medR = median(rr, good)
        val medG = median(gg, good)
        val medB = median(bb, good)
        val medAll = (medR + medG + medB) / 3f
        for (i in 0 until n) {
            rr[i] += medAll - medR; gg[i] += medAll - medG; bb[i] += medAll - medB
            // SCNR (média neutra), no dado linear: verde não passa da média de vermelho e azul
            gg[i] = min(gg[i], (rr[i] + bb[i]) * 0.5f)
        }

        // Realce estilo Siril: o fundo do céu vai pra um cinza escuro fixo.
        // O MESMO ajuste vale pros 3 canais, senão o ruído vira pontinho colorido.
        val target = 0.02f + strength / 100f * 0.16f
        val lumAll = FloatArray(n) { (rr[it] + gg[it] + bb[it]) / 3f }
        val lv = Levels.of(lumAll, target)
        val px = IntArray(n)
        for (i in 0 until n) {
            if (!good[i]) { px[i] = 0xFF000000.toInt(); continue }
            val h = if (ha != null) ha[i] else 0f
            val cr0 = rr[i] + h
            val cg0 = gg[i] + 0.08f * h
            val cb0 = bb[i] + 0.25f * h
            var r = lv.apply(cr0)
            var g = lv.apply(cg0)
            var b = lv.apply(cb0)
            // Realçar cada cor separada deixa toda estrela branca. Nas estrelas o realce é feito no brilho
            // e a proporção entre as cores é mantida.
            val q = starColor[i]
            if (q > 0f) {
                val l = (cr0 + cg0 + cb0) / 3f
                val above = l - lv.black
                if (above > 1f) {
                    val y = lv.apply(l).toFloat()
                    val k = y / above
                    var nr = max(0f, (cr0 - lv.black) * k)
                    var ng = max(0f, (cg0 - lv.black) * k)
                    var nb = max(0f, (cb0 - lv.black) * k)
                    val top = max(nr, max(ng, nb))
                    if (top > 255f) { val f = 255f / top; nr *= f; ng *= f; nb *= f }
                    r = (r + (nr - r) * q).roundToInt()
                    g = (g + (ng - g) * q).roundToInt()
                    b = (b + (nb - b) * q).roundToInt()
                }
            }
            px[i] = (0xFF shl 24) or (r shl 16) or (g shl 8) or b
        }
        if (neb != null) liftNebula(px, neb, sky, lv, dw, dh)
        return RenderedImage(dw, dh, px)
    }

    /** Imagem sem estrelas numa grade pequena: só o sinal das nuvens, em luz linear. */
    private class Starless(val cell: Int, val gw: Int, val gh: Int, val rgb: Array<FloatArray>, val sig: Float)

    /**
     * O valor do MEIO de cada quadradinho ignora as estrelas (são poucos pixels) e já baixa o ruído.
     * Uma mediana 3x3 na grade tira o que sobrar de estrela grande. Depois sai o brilho largo da cidade.
     */
    private fun starless(r: FloatArray, g: FloatArray, b: FloatArray, sky: BooleanArray, good: BooleanArray, dw: Int, dh: Int, scale: Int): Starless {
        val cell = max(2, 8 / scale)
        val gw = (dw + cell - 1) / cell
        val gh = (dh + cell - 1) / cell
        val gn = gw * gh
        val buf = FloatArray(cell * cell)
        val wideR = max(8, gw / 4)
        val rgb = Array(3) { c ->
            val src = if (c == 0) r else if (c == 1) g else b
            val grid = FloatArray(gn) { Float.NaN }
            for (gy in 0 until gh) for (gx in 0 until gw) {
                var k = 0
                for (y in gy * cell until min(dh, (gy + 1) * cell)) for (x in gx * cell until min(dw, (gx + 1) * cell)) {
                    val i = y * dw + x
                    if (sky[i] && good[i]) buf[k++] = src[i]
                }
                if (k >= cell) { buf.sort(0, k); grid[gy * gw + gx] = buf[k / 2] }
            }
            val known = grid.filter { !it.isNaN() }.sorted()
            val mid = if (known.isEmpty()) 0f else known[known.size / 2]
            for (i in 0 until gn) if (grid[i].isNaN()) grid[i] = mid
            val near = FloatArray(9)
            val med = FloatArray(gn) {
                var k = 0
                for (dy in -1..1) for (dx in -1..1) near[k++] = grid[(it / gw + dy).coerceIn(0, gh - 1) * gw + (it % gw + dx).coerceIn(0, gw - 1)]
                near.sort(); near[4]
            }
            val soft = boxBlur(boxBlur(med, gw, gh, 1), gw, gh, 1)
            val wide = boxBlur(boxBlur(soft, gw, gh, wideR), gw, gh, wideR)
            FloatArray(gn) { soft[it] - wide[it] }
        }
        val dev = FloatArray(gn) { abs((rgb[0][it] + rgb[1][it] + rgb[2][it]) / 3f) }
        dev.sort()
        return Starless(cell, gw, gh, rgb, max(1.4826f * dev[gn / 2], 0.15f))
    }

    /**
     * Estica forte só a camada sem estrelas e soma na foto no modo "tela" (1-(1-A)(1-B)),
     * então estrela não incha nem estoura.
     */
    private fun liftNebula(px: IntArray, n: Starless, sky: BooleanArray, lv: Levels, dw: Int, dh: Int) {
        val gn = n.gw * n.gh
        val bg = lv.black + 2.8f * 2f
        val add = Array(3) { FloatArray(gn) }
        for (i in 0 until gn) {
            val l = (n.rgb[0][i] + n.rgb[1][i] + n.rgb[2][i]) / 3f
            // só entra o que passa do ruído, aos poucos
            val gate = ((l - 1.5f * n.sig) / (2f * n.sig)).coerceIn(0f, 1f)
            if (gate <= 0f) continue
            val lift = min(90f, 1.2f * (lv.apply(bg + l) - lv.apply(bg)).toFloat()) * gate
            // cor da nuvem pela proporção verdadeira entre os canais
            for (c in 0..2) add[c][i] = lift * (n.rgb[c][i] / l).coerceIn(0.25f, 2f)
        }
        fun sample(a: FloatArray, x: Int, y: Int): Float {
            val fx = ((x + 0.5f) / n.cell - 0.5f).coerceIn(0f, n.gw - 1f)
            val fy = ((y + 0.5f) / n.cell - 0.5f).coerceIn(0f, n.gh - 1f)
            val x0 = fx.toInt(); val y0 = fy.toInt(); val x1 = min(x0 + 1, n.gw - 1); val y1 = min(y0 + 1, n.gh - 1)
            val tx = fx - x0; val ty = fy - y0
            return (a[y0 * n.gw + x0] * (1 - tx) + a[y0 * n.gw + x1] * tx) * (1 - ty) + (a[y1 * n.gw + x0] * (1 - tx) + a[y1 * n.gw + x1] * tx) * ty
        }
        for (y in 0 until dh) for (x in 0 until dw) {
            val i = y * dw + x
            if (!sky[i] || px[i] == 0xFF000000.toInt()) continue
            var out = 0xFF000000.toInt()
            for (c in 0..2) {
                val shift = 16 - 8 * c
                val v = px[i] shr shift and 255
                out = out or ((255 - (255 - v) * (255 - sample(add[c], x, y)) / 255f).roundToInt().coerceIn(0, 255) shl shift)
            }
            px[i] = out
        }
    }

    /** Quadradinhos da foto que são céu. */
    private class Sky(val gx: Int, val gy: Int, val ok: BooleanArray) {
        fun at(u: Float, v: Float) = ok[(v * gy).toInt().coerceIn(0, gy - 1) * gx + (u * gx).toInt().coerceIn(0, gx - 1)]
    }

    /**
     * Separa céu de telhado, muro e árvore. O céu muda de brilho devagarinho de um quadradinho pro outro;
     * telhado dá um salto. Fica com a maior região sem saltos.
     */
    private fun findSky(a: FloatArray, dw: Int, dh: Int): Sky {
        val gx = 28
        val gy = max(8, (gx * dh.toFloat() / dw).roundToInt())
        val v = FloatArray(gx * gy)
        val spread = FloatArray(gx * gy)
        for (cy in 0 until gy) for (cx in 0 until gx) {
            val vals = ArrayList<Float>()
            for (y in cy * dh / gy until (cy + 1) * dh / gy step 2) for (x in cx * dw / gx until (cx + 1) * dw / gx step 2) vals.add(a[y * dw + x])
            if (vals.isEmpty()) continue
            vals.sort()
            v[cy * gx + cx] = vals[vals.size / 2]
            spread[cy * gx + cx] = vals[vals.size * 8 / 10] - vals[vals.size * 2 / 10]
        }
        val calm = spread.sorted()[spread.size / 2] * 2.2f + 2f
        val seen = IntArray(gx * gy) { -1 }
        var best = -1
        var bestN = 0
        for (st in v.indices) {
            if (seen[st] >= 0 || spread[st] > calm) continue
            val q = ArrayList<Int>()
            q.add(st); seen[st] = st
            var k = 0
            while (k < q.size) {
                val c = q[k++]
                val x = c % gx
                val y = c / gx
                for ((ax, ay) in arrayOf(intArrayOf(x - 1, y), intArrayOf(x + 1, y), intArrayOf(x, y - 1), intArrayOf(x, y + 1))) {
                    if (ax < 0 || ay < 0 || ax >= gx || ay >= gy) continue
                    val o = ay * gx + ax
                    if (seen[o] < 0 && spread[o] <= calm && abs(v[o] - v[c]) < max(4f, 0.09f * max(v[o], v[c]))) { seen[o] = st; q.add(o) }
                }
            }
            if (q.size > bestN) { bestN = q.size; best = st }
        }
        if (bestN < gx * gy / 6) return Sky(gx, gy, BooleanArray(gx * gy) { true })
        val ok = BooleanArray(gx * gy) { seen[it] == best }
        // buraquinho cercado de céu (estrela forte, nebulosa) também é céu; quadradinho encostado no telhado não
        val fill = ok.copyOf()
        val out = IntArray(gx * gy)
        for (i in ok.indices) if (!ok[i] && out[i] == 0) {
            val q = arrayListOf(i); out[i] = 1; var k = 0; var edge = false
            while (k < q.size) {
                val x = q[k] % gx; val y = q[k] / gx; k++
                if (x == 0 || y == 0 || x == gx - 1 || y == gy - 1) edge = true
                for (dy in -1..1) for (dx in -1..1) {
                    val ax = x + dx; val ay = y + dy
                    if (ax < 0 || ay < 0 || ax >= gx || ay >= gy) continue
                    val o = ay * gx + ax
                    if (!ok[o] && out[o] == 0) { out[o] = 1; q.add(o) }
                }
            }
            if (!edge && q.size <= 12) for (c in q) fill[c] = true
        }
        return Sky(gx, gy, BooleanArray(gx * gy) { i ->
            var all = fill[i]
            for (dy in -1..1) for (dx in -1..1) {
                val ax = i % gx + dx; val ay = i / gx + dy
                if (ax in 0 until gx && ay in 0 until gy && !fill[ay * gx + ax]) all = false
            }
            all
        })
    }

    /**
     * Mapa do hidrogênio: vermelho que sobra depois de descontar o verde, sem as estrelas e bem alisado.
     * O ganho é fixo e só entra o que passa de 3x a 5x o ruído: se não tem nebulosa, não aparece nada.
     */
    private fun hydrogen(r: FloatArray, g: FloatArray, b: FloatArray, good: BooleanArray, sky: BooleanArray, dw: Int, dh: Int, scale: Int): FloatArray {
        val n = r.size
        val fine = boxBlur(FloatArray(n) { (r[it] + g[it] + b[it]) / 3f }, dw, dh, 1)
        val rad = max(3, 12 / scale)
        val near = boxBlur(boxBlur(fine, dw, dh, rad), dw, dh, rad)
        val sPix = robustSigma(fine, near, good)
        // onde tem estrela o peso é zero, e o buraco é preenchido com a vizinhança
        val star = FloatArray(n) { if (fine[it] - near[it] > 4f * sPix) 1f else 0f }
        val grow = boxBlur(star, dw, dh, max(1, 5 / scale))
        val ok = BooleanArray(n) { good[it] && sky[it] }
        val med = median(r, ok) - 0.5f * median(g, ok)
        val wt = FloatArray(n) { if (grow[it] > 0.001f || !ok[it]) 0f else 1f }
        val ex = FloatArray(n) { (r[it] - 0.5f * g[it] - med) * wt[it] }
        val sr = max(2, 8 / scale)
        val num = boxBlur(boxBlur(ex, dw, dh, sr), dw, dh, sr)
        val den = boxBlur(boxBlur(wt, dw, dh, sr), dw, dh, sr)
        val map = FloatArray(n) { if (den[it] > 0.05f) num[it] / den[it] else 0f }
        // tira o avermelhado largo da luz de cidade: nebulosa é bem menor que isso
        val lr = max(24, 130 / scale)
        val okW = FloatArray(n) { if (den[it] > 0.35f && ok[it]) 1f else 0f }
        fun wideOf(cap: Float): FloatArray {
            val a = boxBlur(boxBlur(FloatArray(n) { min(map[it], cap) * okW[it] }, dw, dh, lr), dw, dh, lr)
            val b = boxBlur(boxBlur(okW, dw, dh, lr), dw, dh, lr)
            return FloatArray(n) { if (b[it] > 0.02f) a[it] / b[it] else 0f }
        }
        val cap = median(map, ok) + 2f * robustSigma(map, FloatArray(n), ok)
        val glow = wideOf(cap)
        for (i in 0 until n) map[i] = if (okW[i] > 0f) map[i] - glow[i] else 0f
        val base = median(map, ok)
        val s = robustSigma(map, FloatArray(n), ok)
        // perto do horizonte a cor treme mais: lá a exigência sobe junto
        val shake = boxBlur(FloatArray(n) { abs(ex[it]).coerceAtMost(8f * sPix) }, dw, dh, lr / 2)
        val cover = boxBlur(wt, dw, dh, lr / 2)
        for (i in 0 until n) shake[i] = shake[i] / max(cover[i], 0.02f)
        val calm = max(median(shake, ok), 0.01f)
        val knee = 25f * sPix
        return FloatArray(n) {
            // entra aos poucos entre 3x e 5x o ruído, sem borda recortada
            val z = (map[it] - base) / (s * (shake[it] / calm).coerceIn(1f, 6f))
            val t = ((z - 3f) / 2f).coerceIn(0f, 1f)
            val h = max(0f, map[it] - base) * t * t * (3f - 2f * t)
            if (ok[it]) 5f * h / (1f + h / knee) else 0f
        }
    }

    /** Copia a pilha sem nenhum realce (pra salvar em TIFF de 16 bits). */
    fun writeTiff(out: java.io.OutputStream) = Tiff.write(out, w, h, mr, mg, mb, 40f, 60f)

    private fun robustSigma(a: FloatArray, base: FloatArray, good: BooleanArray): Float {
        val step = max(1, a.size / 50000)
        val vals = ArrayList<Float>()
        var i = 0
        while (i < a.size) { if (good[i]) vals.add(a[i] - base[i]); i += step }
        if (vals.isEmpty()) return 1f
        vals.sort()
        val med = vals[vals.size / 2]
        val dev = FloatArray(vals.size) { abs(vals[it] - med) }
        dev.sort()
        return max(1.4826f * dev[dev.size / 2], 0.02f)
    }

    private fun median(a: FloatArray, good: BooleanArray): Float {
        val vals = ArrayList<Float>()
        val step = max(1, a.size / 50000)
        var i = 0
        while (i < a.size) { if (good[i]) vals.add(a[i]); i += step }
        if (vals.isEmpty()) return 0f
        vals.sort()
        return vals[vals.size / 2]
    }

    /** Ponto preto + curva de meios-tons (MTF). */
    private class Levels(val black: Float, val range: Float, val m: Float) {
        fun apply(v: Float): Int {
            val x = ((v - black) / range).coerceIn(0f, 1f)
            val y = if (x <= 0f) 0f else ((m - 1f) * x) / ((2f * m - 1f) * x - m)
            return (y.coerceIn(0f, 1f) * 255f).toInt()
        }

        companion object {
            fun of(a: FloatArray, target: Float): Levels {
                val step = max(1, a.size / 50000)
                val n = a.size / step
                val s = FloatArray(n) { a[it * step] }
                s.sort()
                val med = s[n / 2]
                for (k in 0 until n) s[k] = abs(s[k] - med)
                s.sort()
                val sigma = max(1.4826f * s[n / 2], 0.08f)
                val black = med - 2.8f * sigma
                val range = max(255f - black, 1f)
                val bn = ((med - black) / range).coerceIn(1e-4f, 0.99f)
                // m que leva o fundo (bn) até o alvo
                val m = (bn * (target - 1f) / (2f * target * bn - target - bn)).coerceIn(1e-4f, 0.9999f)
                return Levels(black, range, m)
            }
        }
    }

    /** Estima o fundo numa grade (percentil baixo, ignora estrelas) e subtrai. */
    private fun subtractGradient(a: FloatArray, dw: Int, dh: Int, sky: Sky) {
        val gx = 16
        val gy = max(4, (gx * dh.toFloat() / dw).roundToInt())
        val cw = dw.toFloat() / gx
        val ch = dh.toFloat() / gy
        val grid = FloatArray(gx * gy)
        for (cy in 0 until gy) {
            for (cx in 0 until gx) {
                val x0 = (cx * cw).toInt()
                val x1 = min(dw, ((cx + 1) * cw).toInt())
                val y0 = (cy * ch).toInt()
                val y1 = min(dh, ((cy + 1) * ch).toInt())
                val vals = ArrayList<Float>()
                var y = y0
                while (y < y1) {
                    var x = x0
                    while (x < x1) {
                        vals.add(a[y * dw + x]); x += 3
                    }
                    y += 3
                }
                vals.sort()
                grid[cy * gx + cx] = if (vals.isEmpty()) 0f else vals[(vals.size * 0.3f).toInt()]
            }
        }
        // Luz de cidade é uma rampa suave pela foto toda. Nuvem de Magalhães, nebulosa e telhado são um calombo
        // num pedaço só: ficam fora do ajuste e por isso continuam na imagem.
        val np = 15
        fun terms(u: Double, v: Double) = doubleArrayOf(1.0, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v,
            u * u * u * u, u * u * u * v, u * u * v * v, u * v * v * v, v * v * v * v)
        val rows = Array(gx * gy) { terms((it % gx + 0.5) / gx * 2 - 1, (it / gx + 0.5) / gy * 2 - 1) }
        val use = BooleanArray(gx * gy) { sky.at((it % gx + 0.5f) / gx, (it / gx + 0.5f) / gy) }
        val wt = DoubleArray(gx * gy) { if (use[it]) 1.0 else 0.0 }
        var p = DoubleArray(np)
        for (pass in 0 until 12) {
            val m = Array(np) { DoubleArray(np + 1) }
            for (k in rows.indices) for (i in 0 until np) {
                for (j in 0 until np) m[i][j] += wt[k] * rows[k][i] * rows[k][j]
                m[i][np] += wt[k] * rows[k][i] * grid[k]
            }
            for (i in 0 until np) m[i][i] += 1e-3
            for (i in 0 until np) {
                var pv = i
                for (k in i + 1 until np) if (abs(m[k][i]) > abs(m[pv][i])) pv = k
                val t = m[i]; m[i] = m[pv]; m[pv] = t
                for (k in 0 until np) if (k != i) {
                    val z = m[k][i] / m[i][i]
                    for (j in i..np) m[k][j] -= z * m[i][j]
                }
            }
            p = DoubleArray(np) { m[it][np] / m[it][it] }
            val res = DoubleArray(rows.size) { k -> grid[k] - rows[k].indices.sumOf { rows[k][it] * p[it] } }
            val sg = max(1.48 * res.indices.filter { use[it] }.map { abs(res[it]) }.sorted().let { if (it.isEmpty()) 0.0 else it[it.size / 2] }, 0.01)
            for (k in wt.indices) wt[k] = if (!use[k]) 0.0 else if (res[k] > 0) 1.0 / (1.0 + (res[k] / (1.2 * sg)).let { it * it * it * it }) else 1.0 / (1.0 + (res[k] / (3 * sg)).let { it * it })
        }
        for (y in 0 until dh) {
            val v = (y + 0.5) / dh * 2 - 1
            for (x in 0 until dw) {
                val u = (x + 0.5) / dw * 2 - 1
                val f = p[0] + u * (p[1] + u * (p[3] + u * p[6])) + v * (p[2] + v * (p[5] + v * p[9])) + u * v * (p[4] + u * p[7] + v * p[8]) +
                    u * u * (u * u * p[10] + u * v * p[11] + v * v * p[12]) + v * v * v * (u * p[13] + v * p[14])
                a[y * dw + x] -= (f - p[0]).toFloat()
            }
        }
    }
}

class RenderedImage(val w: Int, val h: Int, val pixels: IntArray)

/** Desfoque de caixa separável (rápido), borda repetida. */
fun boxBlur(src: FloatArray, w: Int, h: Int, r: Int): FloatArray {
    val tmp = FloatArray(w * h)
    val out = FloatArray(w * h)
    val div = 1f / (2 * r + 1)
    for (y in 0 until h) {
        val row = y * w
        var sum = 0f
        for (k in -r..r) sum += src[row + k.coerceIn(0, w - 1)]
        for (x in 0 until w) {
            tmp[row + x] = sum * div
            sum += src[row + (x + r + 1).coerceAtMost(w - 1)] - src[row + (x - r).coerceAtLeast(0)]
        }
    }
    for (x in 0 until w) {
        var sum = 0f
        for (k in -r..r) sum += tmp[k.coerceIn(0, h - 1) * w + x]
        for (y in 0 until h) {
            out[y * w + x] = sum * div
            sum += tmp[(y + r + 1).coerceAtMost(h - 1) * w + x] - tmp[(y - r).coerceAtLeast(0) * w + x]
        }
    }
    return out
}
