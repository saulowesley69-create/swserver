package com.swgames.lumo.nativo.motor

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

// O raio não aparece de uma vez: ele anda. E quando um espelho muda, só a parte nova cresce de novo.
class Raio(val c: Caminho) {
    val soma = FloatArray(c.n).also { for (k in 1 until c.n) it[k] = it[k - 1] + abs(c.x[k] - c.x[k - 1]) + abs(c.y[k] - c.y[k - 1]) }
    val total = soma.last(); var base = 0f; var atraso = 0f
    fun visivel(andou: Float) = min(total, base + max(0f, andou - atraso))
    // distância até um ponto do caminho, ou -1 se o ponto não está nele
    fun ate(px: Float, py: Float): Float {
        for (k in 1 until c.n) { val ax = c.x[k - 1]; val ay = c.y[k - 1]; val bx = c.x[k]; val by = c.y[k]; val e = 1e-4f
            val naV = abs(ax - bx) < e && abs(px - ax) < e && py >= min(ay, by) - e && py <= max(ay, by) + e
            val naH = abs(ay - by) < e && abs(py - ay) < e && px >= min(ax, bx) - e && px <= max(ax, bx) + e
            if (naV || naH) return soma[k - 1] + abs(px - ax) + abs(py - ay) }
        return -1f
    }
    fun comeco(o: Raio): Float { // quanto do começo é igual ao raio antigo
        val a = c; val b = o.c; if (a.x[0] != b.x[0] || a.y[0] != b.y[0]) return 0f; var s = 0f; var k = 1
        while (k < a.n && k < b.n && a.x[k] == b.x[k] && a.y[k] == b.y[k]) { s = soma[k]; k++ }
        if (k < a.n && k < b.n) { val ax = a.x[k] - a.x[k - 1]; val ay = a.y[k] - a.y[k - 1]; val bx = b.x[k] - b.x[k - 1]; val by = b.y[k] - b.y[k - 1]; if (sign(ax) == sign(bx) && sign(ay) == sign(by)) s += min(abs(ax) + abs(ay), abs(bx) + abs(by)) }
        return s
    }
}

class AnimaRaio {
    companion object { const val VEL = 15f } // casas por segundo
    var raios: List<Raio> = emptyList(); private var inicio = 0L
    fun andou(agora: Long) = (agora - inicio) * VEL / 1000f
    // devolve quantos ms leva até a luz terminar de andar
    fun planeja(r: Resultado, agora: Long, doZero: Boolean): Long {
        val a0 = andou(agora); val velhos = if (doZero) emptyList() else raios; val novos = ArrayList<Raio>()
        for ((i, c) in r.raios.withIndex()) {
            val e = Raio(c)
            val v = velhos.find { it.c.x[0] == c.x[0] && it.c.y[0] == c.y[0] && c.n > 1 && it.c.n > 1 && sign(it.c.x[1] - it.c.x[0]) == sign(c.x[1] - c.x[0]) && sign(it.c.y[1] - it.c.y[0]) == sign(c.y[1] - c.y[0]) }
            if (v != null) e.base = min(e.comeco(v), v.visivel(a0))
            if (i > 0) for (j in 0 until i) { val d = novos[j].ate(c.x[0], c.y[0]); if (d >= 0) { e.atraso = novos[j].atraso + max(0f, d - novos[j].base); break } }
            novos.add(e)
        }
        raios = novos; inicio = agora; return ((novos.maxOfOrNull { it.atraso + it.total - it.base } ?: 0f) * 1000 / VEL).toLong()
    }
    fun chegaEm(px: Float, py: Float): Long { // ms até a luz chegar num ponto
        var m = Float.MAX_VALUE; for (e in raios) { val d = e.ate(px, py); if (d >= 0) m = min(m, if (d <= e.base) 0f else e.atraso + d - e.base) }
        return if (m == Float.MAX_VALUE) 0 else (m * 1000 / VEL).toLong()
    }
}
