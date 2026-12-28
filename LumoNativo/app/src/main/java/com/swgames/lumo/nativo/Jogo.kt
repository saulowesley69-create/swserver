package com.swgames.lumo.nativo

import android.content.Context
import android.graphics.*
import android.os.Build
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.util.Log
import android.view.MotionEvent
import android.view.View
import com.swgames.lumo.nativo.motor.*
import com.swgames.lumo.nativo.telas.*
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

// O coração do jogo: guarda a cena atual, desenha a cada quadro da tela e repassa os toques.
class Jogo(ctx: Context, private val auto: Int, private val abrir: String) : View(ctx) {
    private val nasceu = SystemClock.uptimeMillis()
    val arte = Arte(ctx.assets); val pincel = Pincel(arte); val som = Som(ctx)
    val fases: List<Fase> = ctx.assets.open("fases/mundo.fases").bufferedReader().useLines { l -> l.filter { it.isNotEmpty() }.mapIndexed { i, s -> Fase.ler(s, i) }.toList() }
    private val pref = ctx.getSharedPreferences("lumo", Context.MODE_PRIVATE); private val ganhas = IntArray(fases.size) { pref.getInt("e$it", 0) }
    var topo = 0f; private var u = 1f; private var cena: Cena = Menu(this); private var pronta = false; private var aviso = ""; private var avisoAte = 0L; private var fundo: Paint = Paint(); private var ativo = true
    @Suppress("DEPRECATION") private val vib = ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    var fps = 60; private var qn = 0; private var qt = 0L; private var pior = 0L; private var ult = 0L; private var gasto = 0L; private val poeira = Array(26) { floatArrayOf(Math.random().toFloat(), Math.random().toFloat(), (.3 + Math.random()).toFloat()) }; private val pp = Paint()

    fun relogio() = SystemClock.uptimeMillis()
    fun estrelas(i: Int) = ganhas[i]
    fun zeradas() = ganhas.count { it > 0 }
    fun proxima(): Int { val i = ganhas.indexOfFirst { it == 0 }; return if (i < 0) fases.size - 1 else i }
    fun salva(i: Int, e: Int) { if (e > ganhas[i]) { ganhas[i] = e; pref.edit().putInt("e$i", e).apply() } }
    fun vai(c: Cena) { cena = c; prepara() }
    fun avisa(s: String) { aviso = s; avisoAte = relogio() + 2400 }
    fun vibra(ms: Long) { try { if (Build.VERSION.SDK_INT >= 26) vib?.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE)) else { @Suppress("DEPRECATION") vib?.vibrate(ms) } } catch (e: Exception) { } }
    fun volta() = cena.volta()
    fun pausa(p: Boolean) { ativo = !p; if (p) cena.saiu() else invalidate() }

    private fun prepara() { if (width == 0) return; cena.w = width / u; cena.h = height / u; cena.monta() }
    override fun onSizeChanged(w: Int, h: Int, a: Int, b: Int) {
        u = min(w / 360f, h / 680f); val ins = if (Build.VERSION.SDK_INT >= 28) rootWindowInsets?.displayCutout?.safeInsetTop ?: 0 else 0; topo = ins / u + 4
        fundo = Paint().apply { shader = RadialGradient(w / 2f, 0f, h * .8f, 0xFF1C2358.toInt(), 0xFF060916.toInt(), Shader.TileMode.CLAMP) }; prepara(); if (!pronta) { pronta = true; Log.i("LUMOTESTE", "pronto fases ${fases.size} em ${relogio() - nasceu}ms"); if (auto > 0) { val p = Partida(this, auto - 1); vai(p); postDelayed({ p.resolveSozinho() }, 1200) } else if (abrir == "fases") vai(Lista(this)) else if (abrir == "pausa") { vai(Partida(this, 29)); volta() } }
    }
    override fun onApplyWindowInsets(i: android.view.WindowInsets): android.view.WindowInsets { if (Build.VERSION.SDK_INT >= 28) { val t = (i.displayCutout?.safeInsetTop ?: 0) / u + 4; if (t != topo) { topo = t; prepara() } }; return i }
    override fun onDraw(c: Canvas) {
        val ini = System.nanoTime(); val ag = relogio(); c.drawRect(0f, 0f, width.toFloat(), height.toFloat(), fundo); c.save(); c.scale(u, u); val w = width / u; val h = height / u
        for (q in poeira) { q[1] -= .00035f * q[2]; if (q[1] < 0) { q[1] = 1f; q[0] = Math.random().toFloat() }; pp.color = 0xFF7AF0FF.toInt(); pp.alpha = (40 + 40 * sin(ag / 700.0 + q[0] * 20)).toInt(); val z = 1.5f + q[2] * 1.5f; c.drawRect(q[0] * w, q[1] * h, q[0] * w + z, q[1] * h + z, pp) }
        cena.desenha(c, ag)
        if (ag < avisoAte) { val l = pincel.linhas(aviso, 21f, min(w - 80, 300f)); val lw = l.maxOf { pincel.largura(it, 21f) } + 36; val ah = l.size * 24f + 22; val y = h - 96 - ah; pincel.painel(c, w / 2 - lw / 2, y, lw, ah); l.forEachIndexed { i, s -> pincel.texto(c, s, w / 2, y + 29 + i * 24, 21f, -1) } }
        c.restore(); val fim = System.nanoTime(); gasto += fim - ini; qn++; if (ult > 0) pior = max(pior, ini - ult); ult = ini
        if (ag - qt >= 1000) { if (qt > 0) { fps = Math.round(qn * 1000f / (ag - qt)); Log.i("LUMOFPS", "fps $fps desenho ${"%.2f".format(gasto / 1e6 / qn)}ms pior ${pior / 1000000}ms") }; qt = ag; qn = 0; pior = 0; gasto = 0 }
        if (ativo) postInvalidateOnAnimation()
    }
    private var yAnt = 0f
    override fun onTouchEvent(e: MotionEvent): Boolean {
        val x = e.x / u; val y = e.y / u
        when (e.actionMasked) { MotionEvent.ACTION_DOWN -> { yAnt = y; cena.aperta(x, y) }; MotionEvent.ACTION_MOVE -> { if (cena.segurando) cena.move(x, y) else cena.arrasta(y - yAnt); yAnt = y }; MotionEvent.ACTION_UP -> cena.larga(true); MotionEvent.ACTION_CANCEL -> cena.larga(false) }
        return true
    }
}
