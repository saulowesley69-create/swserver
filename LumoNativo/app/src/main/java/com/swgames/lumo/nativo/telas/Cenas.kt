package com.swgames.lumo.nativo.telas

import android.graphics.*
import com.swgames.lumo.nativo.Jogo
import com.swgames.lumo.nativo.motor.*
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

// Uma cena é uma tela do jogo. w e h são o tamanho em unidades; topo é o espaço da câmera do celular.
abstract class Cena(val j: Jogo) {
    val botoes = ArrayList<Botao>(); var w = 360f; var h = 680f; private var dedo: Botao? = null
    abstract fun monta(); abstract fun desenha(c: Canvas, agora: Long); open fun toque(x: Float, y: Float) {}; open fun arrasta(dy: Float) {}; open fun solta() {}; open fun volta(): Boolean = false; open fun saiu() {}
    protected fun bot(b: Botao): Botao { botoes.add(b); return b }
    open fun ativos(): List<Botao> = botoes
    fun aperta(x: Float, y: Float) { dedo = ativos().lastOrNull { it.dentro(x, y) }; dedo?.apertado = true; if (dedo == null) toque(x, y) }
    fun move(x: Float, y: Float) { dedo?.let { it.apertado = it.dentro(x, y) } }
    fun larga(ok: Boolean) { val d = dedo; dedo = null; solta(); if (d != null) { val a = d.apertado; d.apertado = false; if (a && ok && !d.apagado) { j.som.toca("clique"); d.aoTocar() } } }
    val segurando get() = dedo != null
}

class Menu(j: Jogo) : Cena(j) {
    override fun monta() { botoes.clear(); val m = w / 2
        bot(Botao(if (j.zeradas() > 0) "Continuar" else "Jogar", "azul", tam = 30f) { j.vai(Partida(j, j.proxima())) }.em(m - 135, h * .55f, 270f, 54f)); bot(Botao("Fases", "claro", tam = 27f) { j.vai(Lista(j)) }.em(m - 135, h * .55f + 74, 270f, 54f))
        lateinit var s: Botao; s = bot(Botao(if (j.som.ligado) "Som ligado" else "Som desligado", "escuro", "som", 22f) { j.som.ligado = !j.som.ligado; s.texto = if (j.som.ligado) "Som ligado" else "Som desligado" }.em(m - 100, h * .55f + 150, 200f, 46f)) }
    override fun desenha(c: Canvas, agora: Long) { val p = j.pincel; val m = w / 2; val b = 4 * kotlin.math.sin(agora / 600.0).toFloat(); val i = j.arte.peca("crystal_on"); p.imagem(c, j.arte.brilho, m - 80, h * .2f - 80 + b, 160f, 160f, 150); p.imagem(c, i, m - 48, h * .2f - 48 + b, 96f, 96f)
        p.textoCores(c, "LUMO", m, h * .36f, 92f, intArrayOf(0xFF35E6FF.toInt(), 0xFFB49CFF.toInt(), 0xFFFF5AD0.toInt()), 5f); p.texto(c, "Guie a luz. Acenda os cristais.", m, h * .36f + 34, 21f, 0xFFB9C2E8.toInt()); p.painel(c, m - 118, h * .36f + 52, 236f, 40f, "ouro"); p.texto(c, "AMOSTRA NATIVA", m, h * .36f + 79, 22f, 0xFFFFD84A.toInt())
        for (q in botoes) q.desenha(c, p); p.texto(c, "Engine própria SW Games Studios", m, h - 34, 17f, 0xFF7D88B8.toInt()); p.texto(c, "${j.fps} quadros por segundo", m, h - 14, 17f, 0xFF7D88B8.toInt()) }
}

class Lista(j: Jogo) : Cena(j) {
    private var y0 = 0f; private var vel = 0f; private var andou = 0f; private var tx = 0f; private var ty = 0f; private var tocando = false; private val N = 5
    private val passo get() = min(76f, (w - 20) / N); private val linha get() = passo + 26; private val topo get() = j.topo + 64; private val alt get() = ceil(j.fases.size / N.toFloat()) * linha + 90
    override fun monta() { botoes.clear(); bot(Botao("", "escuro", "voltar", 24f) { j.vai(Menu(j)) }.em(12f, j.topo + 9, 46f, 42f)); y0 = -max(0f, (j.proxima() / N - 2) * linha); limita() }
    private fun limita() { y0 = max(min(0f, h - topo - alt), min(0f, y0)) }
    override fun toque(x: Float, y: Float) { tocando = true; andou = 0f; tx = x; ty = y; vel = 0f }
    override fun arrasta(dy: Float) { if (tocando) { y0 += dy; andou += abs(dy); vel = dy; limita() } }
    override fun solta() { if (tocando && andou < 8 && ty > topo) { val col = floor((tx - (w - passo * N) / 2) / passo).toInt(); val lin = floor((ty - topo - y0) / linha).toInt(); val i = lin * N + col; if (col in 0 until N && i in j.fases.indices) { j.som.toca("clique"); j.vai(Partida(j, i)) } }; tocando = false }
    override fun volta(): Boolean { j.vai(Menu(j)); return true }
    override fun desenha(c: Canvas, agora: Long) { val p = j.pincel; if (!tocando && abs(vel) > .1f) { y0 += vel; vel *= .95f; limita() }; val x0 = (w - passo * N) / 2; c.save(); c.clipRect(0f, topo, w, h)
        for (i in j.fases.indices) { val x = x0 + (i % N) * passo; val y = topo + y0 + (i / N) * linha + 8; if (y > h || y < topo - linha) continue; val s = passo - 16; p.moldura(c, j.arte.img("mundos/placa_${i / 15}"), x + 8, y, s, s + 4, 12, 16); p.texto(c, "${i + 1}", x + passo / 2, y + s * .66f, 28f, -1, 2f)
            val e = j.estrelas(i); for (k in 0..2) p.imagem(c, j.arte.peca(if (k < e) "star_on" else "star_off"), x + passo / 2 - 24 + k * 16, y + s + 3, 16f, 16f) }
        c.restore(); for (b in botoes) b.desenha(c, p); p.texto(c, "Fases", w / 2, j.topo + 40, 34f, -1, 3f) }
}

class Partida(j: Jogo, val n: Int) : Cena(j) {
    private val f = j.fases[n]; private var t = Tabuleiro(f, n / 15, j.arte); private var casa = 32f; private var ox = 0f; private var oy = 0f
    private var usadas = 0; private val lim = f.limiteJogadas(n); private val tempoMax = f.limiteTempo(n) * 1000L; private var tempo = tempoMax; private var antes = 0L; private var dicas = 0
    private var popup = ""; private val bp = ArrayList<Botao>(); private val passado = ArrayList<IntArray>(); private var ganhas = 0; private var abriu = 0L; private var agora = 0L; private val agenda = ArrayList<Pair<Long, () -> Unit>>(); private var tocou = 0
    init { t.resolve(j.relogio(), true) }
    private fun depois(ms: Long, f: () -> Unit) { agenda.add(Pair(j.relogio() + ms, f)) }
    private fun postos(duplo: Boolean = false): Int { var k = 0; for (y in 0 until f.h) for (x in 0 until f.w) if (t.m[y][x] != 0 && t.masc[y][x] == 0 && (t.m[y][x] >= 3) == duplo) k++; return k }
    private fun estrelas(): Int { val p = postos(); val a = if (p <= f.ideal) 3 else if (p <= f.ideal + 1) 2 else 1; val b = if (dicas > 1) 1 else if (dicas == 1) 2 else 3; val c = if (lim == 0 || usadas <= f.jogadas3(n)) 3 else if (usadas <= f.jogadas2(n)) 2 else 1; return min(a, min(b, c)) }
    override fun monta() {
        botoes.clear(); val l = (w - 24 - 20) / 3; val y = h - 66; bot(Botao("", "escuro", "menu", 24f) { abre("pausa") }.em(12f, j.topo + 10, 50f, 48f)); bot(Botao("Desfazer", "escuro", "desfazer", 20f) { desfaz() }.em(12f, y, l, 48f)); bot(Botao("Reiniciar", "escuro", "reiniciar", 20f) { reinicia() }.em(22 + l, y, l, 48f)); bot(Botao("Dica", "escuro", "dica", 20f) { pedeDica() }.em(32 + 2 * l, y, l, 48f))
        val a = j.topo + 84; val b = y - 14; casa = floor(min((w - 28) / f.w, (b - a) / f.h)); ox = floor((w - casa * f.w) / 2); oy = floor(a + (b - a - casa * f.h) / 2); if (popup != "") abre(popup)
    }
    override fun ativos(): List<Botao> = if (popup != "") bp else botoes
    private fun abre(q: String) { if (popup == "" && t.venceuEm > 0 && q == "pausa") return; popup = q; bp.clear(); if (abriu == 0L || q != "ganhou") abriu = j.relogio(); val x = w / 2 - 130; val y = h / 2
        fun b(k: Int, s: String, cor: String, g: () -> Unit) = bp.add(Botao(s, cor, tam = 26f, aoTocar = g).em(x, y - 30 + k * 66, 260f, 48f))
        when (q) { "pausa" -> { b(0, "Continuar", "azul") { popup = "" }; b(1, "Fases", "claro") { j.vai(Lista(j)) }; b(2, "Menu", "claro") { j.vai(Menu(j)) } }
            "ganhou" -> { if (n + 1 < j.fases.size) b(0, "Próxima", "azul") { j.vai(Partida(j, n + 1)) }; b(1, "Jogar de novo", "claro") { j.vai(Partida(j, n)) }; b(2, "Fases", "claro") { j.vai(Lista(j)) } }
            else -> { b(0, "Tentar de novo", "azul") { j.vai(Partida(j, n)) }; b(1, "Fases", "claro") { j.vai(Lista(j)) } } } }
    override fun volta(): Boolean { if (popup == "") abre("pausa") else if (popup == "pausa") popup = "" else j.vai(Lista(j)); return true }
    override fun saiu() { if (popup == "") abre("pausa") }
    private fun desfaz() { if (passado.isEmpty() || t.venceuEm > 0) return; val u = passado.removeAt(passado.size - 1); t.m[u[1]][u[0]] = u[2]; t.resolve(j.relogio()) }
    private fun reinicia() { if (t.venceuEm > 0) return; t = Tabuleiro(f, n / 15, j.arte); usadas = 0; tempo = tempoMax; passado.clear(); t.resolve(j.relogio(), true) }
    private fun pedeDica() { if (t.venceuEm > 0) return; t.dica?.let { if (t.m[it.y][it.x] != it.t) return }; val s = f.resposta(); var e: Peca? = null
        for (y in 0 until f.h) for (x in 0 until f.w) if (e == null && t.masc[y][x] == 0 && t.m[y][x] != 0 && t.m[y][x] != s[y][x]) e = Peca(x, y, s[y][x]); if (e == null) f.giraSol.find { t.m[it.y][it.x] != it.t }?.let { e = it }; if (e == null) f.sol.find { t.m[it.y][it.x] != it.t }?.let { e = it }
        if (e != null) { dicas++; t.dica = e; j.avisa(if (e!!.t == 0) "Tire o espelho marcado de vermelho" else if (t.m[e!!.y][e!!.x] != 0) "Vire o espelho marcado" else "Coloque um espelho na casa marcada") } }
    override fun toque(x: Float, y: Float) { val cx = floor((x - ox) / casa).toInt(); val cy = floor((y - oy) / casa).toInt(); joga(cx, cy) }
    fun joga(x: Int, y: Int) {
        if (popup != "" || t.venceuEm > 0 || x < 0 || y < 0 || x >= f.w || y >= f.h || (lim > 0 && usadas >= lim)) return; val ag = j.relogio()
        fun nao(s: String? = null) { t.treme[y * f.w + x] = ag; j.som.toca("erro"); j.vibra(25); if (s != null) j.avisa(s) }
        if (f.cel[y][x] != ' ' || (x == f.sx && y == f.sy)) return nao(); val mk = t.masc[y][x]; val v = t.m[y][x]; if (mk == 1) return nao("Esse espelho é fixo")
        if (mk == 2) { t.m[y][x] = 3 - v; j.som.toca("gira") } else {
            val podeN = postos() < f.maxEspelhos || v == 1 || v == 2; val podeS = f.duplos > 0 && (postos(true) < f.duplos || v >= 3); var nx = 0
            for (k in 1..4) { val q = (v + k) % 5; if (q == 0) break; if ((q <= 2 && podeN) || (q >= 3 && podeS)) { nx = q; break } }
            if (v == 0 && nx == 0) return nao("Você já usou todos os espelhos"); t.m[y][x] = nx; j.som.toca(if (nx != 0) "poe" else "tira") }
        passado.add(intArrayOf(x, y, v)); usadas++; tocou++; t.anel(x + .5f, y + .5f); val velho = t.res; val ms = t.resolve(ag); var c = velho.acesos
        for (k in t.res.aceso.indices) if (t.res.aceso[k] && !velho.aceso[k]) { val q = min(6, c++); depois(t.acende(k) - ag) { t.estouro(k % f.w + .5f, k / f.w + .5f); j.som.toca("cristal$q"); j.vibra(12) } }
        if (t.res.bateuOrbe && !velho.bateuOrbe) { j.som.toca("erro"); j.vibra(60); j.avisa("O orbe apagou a luz!") }
        if (t.res.venceu) { t.venceuEm = ag + ms; val tb = t; depois(ms + 900) { if (tb === t) ganhou() } } else if (lim > 0 && usadas >= lim) { val tb = t; depois(650) { if (tb === t && usadas >= lim && !t.res.venceu) perdeu("jogadas") } }
    }
    private fun ganhou() { ganhas = estrelas(); j.salva(n, ganhas); abre("ganhou"); j.som.toca("venceu"); j.vibra(40); for (k in 0 until ganhas) depois(300L + k * 380) { j.som.toca("estrela$k"); j.vibra(18) }; android.util.Log.i("LUMOTESTE", "fase ${n + 1} venceu estrelas $ganhas jogadas $usadas") }
    private fun perdeu(q: String) { abre(q); j.som.toca("perdeu"); j.vibra(80) }
    // usado pelo teste automático: toca a solução casa por casa, como um dedo
    fun resolveSozinho() { val s = f.resposta(); for (y in 0 until f.h) for (x in 0 until f.w) if (t.masc[y][x] != 1 && t.m[y][x] != s[y][x]) { joga(x, y); depois(60) { resolveSozinho() }; return } }
    override fun desenha(c: Canvas, agora: Long) {
        this.agora = agora; val p = j.pincel; val m = w / 2; val dt = if (antes == 0L) 0L else min(100L, agora - antes); antes = agora
        val it = agenda.toList(); for (q in it) if (agora >= q.first) { agenda.remove(q); q.second() }
        if (tempoMax > 0 && popup == "" && t.venceuEm == 0L) { tempo -= dt; if (tempo <= 0) { tempo = 0; perdeu("tempo") } }
        botoes[1].apagado = passado.isEmpty(); for (b in botoes) b.desenha(c, p); val tp = j.topo
        p.texto(c, "Fase ${n + 1}", m, tp + 27, 28f, -1, 2f); val e = estrelas(); for (k in 0..2) p.imagem(c, j.arte.peca(if (k < e) "star_on" else "star_off"), m - 33 + k * 22, tp + 32, 21f, 21f)
        val fal = lim - usadas; p.texto(c, if (lim > 0) "$fal jogadas" else "Mundo ${n / 15 + 1}", m, tp + 68, 18f, if (lim > 0 && fal <= 3) 0xFFFF7A86.toInt() else 0xFFAEB8E0.toInt())
        val s = "Espelhos ${postos()}/${f.maxEspelhos}"; val lt = p.largura(s, 18f) + 24; p.painel(c, w - 12 - lt, tp + 10, lt, 36f); p.texto(c, s, w - 12 - lt / 2, tp + 34, 18f, -1); if (f.duplos > 0) p.texto(c, "Duplos ${postos(true)}/${f.duplos}", w - 12 - lt / 2, tp + 62, 17f, 0xFFFF9BEA.toInt())
        if (tempoMax > 0) { val sg = ceil(tempo / 1000f).toInt(); p.imagem(c, j.arte.peca("clock"), 14f, tp + 64, 18f, 18f); p.texto(c, "${sg / 60}:${(sg % 60).toString().padStart(2, '0')}", 36f, tp + 79, 19f, if (sg <= 10) 0xFFFF7A86.toInt() else -1, 0f, Paint.Align.LEFT) }
        t.desenha(c, ox, oy, casa, agora)
        if (popup != "") { val k = min(1f, (agora - abriu) / 160f); c.drawColor(((k * 180).toInt() shl 24) or 0x04060F); c.save(); val z = .9f + .1f * k; c.scale(z, z, m, h / 2); val base = bp.last().r.bottom + 26; val y = h / 2 - 176; p.painel(c, m - 156, y, 312f, base - y)
            p.texto(c, when (popup) { "pausa" -> "Pausa"; "ganhou" -> "Fase completa!"; "tempo" -> "O tempo acabou!"; else -> "Acabaram as jogadas!" }, m, y + 54, 34f, -1, 3f)
            if (popup == "ganhou") for (q in 0..2) { val a = (agora - abriu - 300 - q * 380) / 260f; val on = q < ganhas && a > 0; val g = if (on) 1 + max(0f, 1 - a) * .7f else 1f; val l = 62 * g; p.imagem(c, j.arte.peca(if (on) "star_on" else "star_off"), m - 76 + q * 76 - l / 2, y + 98 - l / 2, l, l) }
            else p.texto(c, when (popup) { "pausa" -> "Fase ${n + 1}"; else -> "Quase! Tente de novo." }, m, y + 96, 21f, 0xFFB9C2E8.toInt())
            for (b in bp) b.desenha(c, p); c.restore() }
    }
}
