package com.swgames.lumo.nativo

import com.swgames.lumo.nativo.motor.*
import org.junit.Assert.*
import org.junit.Test
import java.io.File

// Compara a luz nativa com a do Lumo atual, em 1.800 tabuleiros (12 por fase).
class LuzTeste {
    private val fases = File("src/main/assets/fases/mundo.fases").readLines().filter { it.isNotEmpty() }.mapIndexed { i, s -> Fase.ler(s, i) }
    @Test fun igualAoLumoAtual() {
        var n = 0; assertEquals(150, fases.size)
        for (l in File("src/test/resources/esperado.txt").readLines()) { if (l.isEmpty()) continue; val c = l.split(';'); val f = fases[c[0].toInt()]; val m = Array(f.h) { y -> IntArray(f.w) { x -> c[1][y * f.w + x] - '0' } }; val r = Luz.simula(f, m); fun b(v: Boolean) = if (v) "1" else "0"
            val caminhos = r.raios.joinToString("|") { p -> (0 until p.n).joinToString(" ") { "${Math.round(p.x[it] * 2)},${Math.round(p.y[it] * 2)}" } }
            assertEquals("fase ${c[0]} tabuleiro $n", c.subList(2, 10).joinToString(";"), listOf(b(r.venceu), b(r.bateuOrbe), b(r.botao), b(r.chave), b(r.receptor), "${r.total}", "${r.acesos}", caminhos).joinToString(";")); n++ }
        assertEquals(1800, n)
    }
    @Test fun todasTemSolucao() { for ((i, f) in fases.withIndex()) { assertTrue("fase $i", Luz.simula(f, f.resposta()).venceu); assertFalse(Luz.simula(f, f.inicio()).venceu); if (i >= 5) assertTrue(f.jogadas3(i) < f.jogadas2(i) && f.jogadas2(i) < f.limiteJogadas(i)) } }
}
