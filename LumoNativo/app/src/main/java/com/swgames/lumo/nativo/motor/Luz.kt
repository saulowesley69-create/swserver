package com.swgames.lumo.nativo.motor

// Motor de luz: segue o raio pelo tabuleiro. Não depende do Android, então dá pra testar sozinho.
class Peca(val x: Int, val y: Int, val t: Int)

val DX = intArrayOf(1, 0, -1, 0)
val DY = intArrayOf(0, 1, 0, -1) // 0 direita, 1 baixo, 2 esquerda, 3 cima

class Fase(val w: Int, val h: Int, val sx: Int, val sy: Int, val sd: Int, val cel: List<String>, val fixos: List<Peca>, val gira: List<Peca>, val giraSol: List<Peca>, val sol: List<Peca>, folga: Int) {
    val duplos = sol.count { it.t >= 3 }
    val ideal = sol.size - duplos
    val maxEspelhos = ideal + folga
    private fun tem(c: Char) = cel.any { it.indexOf(c) >= 0 }
    val temPorta = tem('D')
    val temBarreira = tem('E') || tem('F')
    val temReceptor = tem('G')

    fun vazio() = Array(h) { IntArray(w) }
    fun inicio(): Array<IntArray> { val m = vazio(); for (f in fixos) m[f.y][f.x] = f.t; for (r in gira) m[r.y][r.x] = r.t; return m }
    fun resposta(): Array<IntArray> { val m = vazio(); for (f in fixos) m[f.y][f.x] = f.t; for (r in giraSol) m[r.y][r.x] = r.t; for (s in sol) m[s.y][s.x] = s.t; return m }
    // 0 = livre, 1 = fixo, 2 = giratório
    fun mascara(): Array<IntArray> { val m = vazio(); for (f in fixos) m[f.y][f.x] = 1; for (r in gira) m[r.y][r.x] = 2; return m }

    fun minimo(): Int { var n = sol.sumOf { it.t }; for (r in gira) if (giraSol.any { it.x == r.x && it.y == r.y && it.t != r.t }) n++; return maxOf(1, n) }
    private val otimo get() = giraSol.size + sol.sumOf { it.t }
    fun limiteJogadas(i: Int) = if (i < 5) 0 else maxOf(8, Math.ceil(otimo * 1.8).toInt() + 5)
    fun limiteTempo(i: Int) = if (i >= 15 && i % 5 == 4) maxOf(60, Math.ceil((40 + minimo() * 6) / 5.0).toInt() * 5) else 0
    fun jogadas3(i: Int) = minOf(limiteJogadas(i) - 2, Math.ceil(otimo * 1.35).toInt() + 3)
    fun jogadas2(i: Int) = maxOf(jogadas3(i) + 1, minOf(limiteJogadas(i) - 1, Math.ceil(otimo * 1.6).toInt() + 4))

    companion object {
        private fun pecas(s: String) = if (s.isEmpty()) emptyList() else s.split('/').map { p -> val v = p.split(','); Peca(v[0].toInt(), v[1].toInt(), v[2].toInt()) }
        fun ler(linha: String, i: Int): Fase {
            val c = linha.split(';'); val s = c[2].split(',').map { it.toInt() }
            return Fase(c[0].toInt(), c[1].toInt(), s[0], s[1], s[2], c[3].split('|'), pecas(c[4]), pecas(c[5]), pecas(c[6]), pecas(c[7]), if (i < 3) 1 else 0)
        }
    }
}

// Um caminho de luz: pontos x,y em casas (o centro da casa é .5)
class Caminho { val x = ArrayList<Float>(); val y = ArrayList<Float>(); fun mais(a: Float, b: Float) { x.add(a); y.add(b) }; val n get() = x.size }

class Resultado(val raios: List<Caminho>, val aceso: BooleanArray, val duplo: IntArray, val bateuOrbe: Boolean, val botao: Boolean, val chave: Boolean, val receptor: Boolean) {
    var portaAberta = false; var trocada = false; var total = 0; var acesos = 0; var venceu = false
}

object Luz {
    // espelho 1 = "/", espelho 2 = "\"
    fun reflete(t: Int, d: Int): Int { val nx = if (t == 1) -DY[d] else DY[d]; val ny = if (t == 1) -DX[d] else DX[d]; for (k in 0..3) if (DX[k] == nx && DY[k] == ny) return k; return d }
    fun maoUnica(c: Char) = when (c) { '>' -> 0; 'v' -> 1; '<' -> 2; '^' -> 3; else -> -1 }

    private fun passada(f: Fase, m: Array<IntArray>, aberta: Boolean, trocada: Boolean): Resultado {
        val raios = ArrayList<Caminho>(); val aceso = BooleanArray(f.w * f.h); val dir = IntArray(f.w * f.h)
        val visto = BooleanArray(f.w * f.h * 4); val vistoS = BooleanArray(f.w * f.h * 4)
        var orbe = false; var bot = false; var cha = false; var rec = false; var passos = 0
        val fila = ArrayDeque<IntArray>(); fila.addLast(intArrayOf(f.sx, f.sy, f.sd))
        while (fila.isNotEmpty() && raios.size < 60) {
            val q = fila.removeFirst(); var x = q[0]; var y = q[1]; var d = q[2]
            val p = Caminho(); p.mais(x + .5f, y + .5f); raios.add(p); var n = 0
            while (n < 400 && passos < 6000) {
                n++; passos++
                val nx = x + DX[d]; val ny = y + DY[d]
                val fora = nx < 0 || ny < 0 || nx >= f.w || ny >= f.h
                val c = if (fora) '#' else f.cel[ny][nx]; val mu = maoUnica(c)
                if (c == '#' || (c == 'D' && !aberta) || (c == 'E' && trocada) || (c == 'F' && !trocada) || (mu >= 0 && mu != d)) { p.mais(nx + .5f - DX[d] * .5f, ny + .5f - DY[d] * .5f); break }
                x = nx; y = ny; val k = y * f.w + x
                if (c == 'o') { orbe = true; p.mais(x + .5f, y + .5f); break }
                if (c == 'G') { rec = true; p.mais(x + .5f, y + .5f); break }
                if (c == 'c') aceso[k] = true
                if (c == 'X') dir[k] = dir[k] or (1 shl d)
                if (c == 'b') bot = true
                if (c == 'T') cha = true
                if (visto[k * 4 + d]) { p.mais(x + .5f, y + .5f); break }
                visto[k * 4 + d] = true
                if (c == 'P' || c == 'Q') {
                    val par = outro(f, c, x, y)
                    if (par != null) { p.mais(x + .5f, y + .5f); val k3 = (par[1] * f.w + par[0]) * 4 + d; if (!visto[k3]) { visto[k3] = true; fila.addFirst(intArrayOf(par[0], par[1], d)) }; break }
                }
                val t = m[y][x]
                if (c == 'S' || c == 'Z' || t == 3 || t == 4) { val nd = reflete(if (c == 'S' || t == 3) 1 else 2, d); if (!vistoS[k * 4 + nd]) { vistoS[k * 4 + nd] = true; fila.addLast(intArrayOf(x, y, nd)) }; continue }
                if (c == 'R') { p.mais(x + .5f, y + .5f); d = (d + 1) % 4; continue }
                if (t != 0) { p.mais(x + .5f, y + .5f); d = reflete(t, d) }
            }
        }
        return Resultado(raios, aceso, IntArray(dir.size) { Integer.bitCount(dir[it]) }, orbe, bot, cha, rec)
    }
    // o outro portal da mesma cor (só vale quando existem exatamente dois)
    private fun outro(f: Fase, c: Char, x: Int, y: Int): IntArray? {
        var r: IntArray? = null; var n = 0
        for (yy in 0 until f.h) for (xx in 0 until f.w) if (f.cel[yy][xx] == c) { n++; if (xx != x || yy != y) r = intArrayOf(xx, yy) }
        return if (n == 2) r else null
    }
    fun simula(f: Fase, m: Array<IntArray>): Resultado {
        var r = passada(f, m, false, false); var ab = false; var tr = false
        if ((r.botao && f.temPorta) || (r.chave && f.temBarreira)) { ab = r.botao; tr = r.chave; r = passada(f, m, ab, tr) }
        for (y in 0 until f.h) for (x in 0 until f.w) { val k = y * f.w + x; when (f.cel[y][x]) { 'c' -> { r.total++; if (r.aceso[k]) r.acesos++ }; 'X' -> { r.total++; if (r.duplo[k] >= 2) { r.acesos++; r.aceso[k] = true } }; else -> {} } }
        r.portaAberta = ab; r.trocada = tr
        r.venceu = r.total > 0 && r.acesos == r.total && !r.bateuOrbe && (!f.temReceptor || r.receptor)
        return r
    }
}
