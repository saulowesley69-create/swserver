package com.swgames.astrostack

import android.content.Context
import android.graphics.Bitmap
import android.view.View
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.viewinterop.AndroidView

// Vermelho = não ofusca a visão noturna (padrão dos apps de astronomia)
val Red = Color(0xFFFF4D4D)
val RedSoft = Color(0xFFB83A3A)
val RedDim = Color(0xFF5A1A1A)
val Panel = Color(0xF00E0505)
val ChipBg = Color(0xFF220909)

enum class Mode { IDLE, COUNTDOWN, LIGHTS, DARKS, DITHER }

/** Tudo que a tela mostra. A câmera e o empilhador escrevem aqui. */
class AppState {
    var status by mutableStateOf("Abrindo a câmera…")
    var mode by mutableStateOf(Mode.IDLE)
    var countdown by mutableStateOf(0)
    var done by mutableStateOf(0)
    var total by mutableStateOf(0)
    var stacked by mutableStateOf(0)
    var stars by mutableStateOf(0)
    var rejectedPct by mutableStateOf(0f)
    var result by mutableStateOf<Bitmap?>(null)
    var showResult by mutableStateOf(false)

    var exposures by mutableStateOf(listOf(10.0))
    var expIdx by mutableStateOf(0)
    var isos by mutableStateOf(listOf(1600))
    var isoIdx by mutableStateOf(0)
    val frameOptions = listOf(5, 10, 20, 30, 50, 100, 200, 300)
    var framesIdx by mutableStateOf(2)

    var strength by mutableStateOf(40f)
    var rawOk by mutableStateOf(false)
    var raw by mutableStateOf(false)
    var removeGradient by mutableStateOf(true)
    var redNebula by mutableStateOf(false)
    var starless by mutableStateOf(false)
    var hideUi by mutableStateOf(false)
    var sheet by mutableStateOf(false)
    var hasFile by mutableStateOf(false)
    var modeName by mutableStateOf("")
    var reports by mutableStateOf<List<CamReport>?>(null)
    var expTest by mutableStateOf("")
    var dither by mutableStateOf(true)
    var darkInfo by mutableStateOf<String?>(null)

    val busy get() = mode != Mode.IDLE
    val exposure get() = exposures[expIdx.coerceIn(0, exposures.size - 1)]
    val iso get() = isos[isoIdx.coerceIn(0, isos.size - 1)]
    val frames get() = frameOptions[framesIdx]

    fun expLabel(): String {
        val e = exposure
        return if (e < 1.0) "1/${(1 / e).toInt()} s" else "${e.toInt()} s"
    }
}

/** O que o aparelho diz sobre uma das câmeras dele. */
class CamReport(val id: String, val title: String, val lines: List<String>, val canUse: Boolean, val inUse: Boolean)

interface Actions {
    fun start()
    fun stop()
    fun takeDarks()
    fun clearDarks()
    fun save()
    fun rerender()
    fun toggleRaw()
    fun investigate()
    fun useCamera(id: String)
    fun copyReport()
    fun fromGallery()
    fun findBest()
    fun share(tiff: Boolean)
    fun unlockTime()
    fun phoneCamera()
}

@Composable
fun AstroApp(s: AppState, a: Actions, preview: (Context) -> View) {
    MaterialTheme(colorScheme = darkColorScheme(primary = Red, background = Color.Black, surface = Panel)) {
        Box(Modifier.fillMaxSize().background(Color.Black)) {
            AndroidView(factory = preview, modifier = Modifier.fillMaxSize())

            val bmp = s.result
            if (s.showResult && bmp != null) {
                PhotoView(bmp, s)
            }
            // Um toque na foto pronta esconde tudo; outro traz de volta
            val clean = s.hideUi && s.showResult && bmp != null
            if (clean) androidx.activity.compose.BackHandler { s.hideUi = false }

            if (!clean) {
                Column(Modifier.fillMaxWidth().align(Alignment.TopCenter).statusBarsPadding()) {
                    TopBar(s)
                    AnimatedVisibility(
                        visible = s.busy,
                        enter = fadeIn(),
                        exit = fadeOut(),
                        modifier = Modifier.align(Alignment.CenterHorizontally),
                    ) {
                        ProgressRing(s)
                    }
                }
                if (s.sheet) Sheet(s, a, Modifier.align(Alignment.BottomCenter))
                else Dock(s, a, Modifier.align(Alignment.BottomCenter))
            }

            s.reports?.let { InvestigateScreen(s, it, a) }
        }
    }
}

/** Foto pronta: um toque esconde ou mostra os botões, pinça dá zoom, dois toques voltam ao normal. */
@Composable
private fun PhotoView(bmp: Bitmap, s: AppState) {
    var zoom by androidx.compose.runtime.remember { mutableStateOf(1f) }
    var pan by androidx.compose.runtime.remember { mutableStateOf(androidx.compose.ui.geometry.Offset.Zero) }
    Image(
        bitmap = bmp.asImageBitmap(),
        contentDescription = "Resultado empilhado",
        contentScale = ContentScale.Fit,
        modifier = Modifier.fillMaxSize().background(Color.Black)
            .pointerInput(Unit) {
                detectTapGestures(
                    onDoubleTap = { zoom = 1f; pan = androidx.compose.ui.geometry.Offset.Zero },
                    onTap = { if (s.sheet) s.sheet = false else s.hideUi = !s.hideUi },
                )
            }
            .pointerInput(Unit) {
                detectTransformGestures { _, move, z, _ ->
                    zoom = (zoom * z).coerceIn(1f, 8f)
                    val mx = size.width * (zoom - 1f) / 2f
                    val my = size.height * (zoom - 1f) / 2f
                    pan = androidx.compose.ui.geometry.Offset((pan.x + move.x).coerceIn(-mx, mx), (pan.y + move.y).coerceIn(-my, my))
                }
            }
            .graphicsLayer(scaleX = zoom, scaleY = zoom, translationX = pan.x, translationY = pan.y),
    )
}

@Composable
private fun InvestigateScreen(s: AppState, list: List<CamReport>, a: Actions) {
    androidx.activity.compose.BackHandler { s.reports = null }
    Column(
        Modifier.fillMaxSize().background(Color.Black).clickable(enabled = false) {}
            .statusBarsPadding().navigationBarsPadding().padding(16.dp),
    ) {
        Text("Investigar câmera", color = Red, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(10.dp))
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            ToggleChip("Achar o melhor modo (aponte pro céu, uns 3 min)", true, Modifier.fillMaxWidth()) { a.findBest() }
            Spacer(Modifier.height(8.dp))
            ToggleChip("Destravar o tempo (uns 2 min)", true, Modifier.fillMaxWidth()) { a.unlockTime() }
            Spacer(Modifier.height(12.dp))
            if (s.expTest.isNotEmpty()) {
                Text(s.expTest, color = Red, fontSize = 14.sp, lineHeight = 20.sp)
                Spacer(Modifier.height(12.dp))
            }
            for (r in list) {
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Panel).padding(14.dp)) {
                    Text(r.title, color = Red, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    for (l in r.lines) Text(l, color = RedSoft, fontSize = 13.sp, lineHeight = 19.sp)
                    if (r.canUse) {
                        Spacer(Modifier.height(8.dp))
                        ToggleChip(if (r.inUse) "Em uso" else "Usar esta", r.inUse, Modifier.width(140.dp)) {
                            if (!r.inUse) a.useCamera(r.id)
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
            }
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            ToggleChip("Copiar tudo", false, Modifier.weight(1f)) { a.copyReport() }
            ToggleChip("Fechar", false, Modifier.weight(1f)) { s.reports = null }
        }
    }
}

@Composable
private fun TopBar(s: AppState) {
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (s.stacked > 0) SmallButton("${s.stacked} fotos · ${s.stars} estrelas", false) {}
        Spacer(Modifier.weight(1f))
        if (s.stacked > 0) SmallButton(if (s.showResult) "Ver câmera" else "Ver foto", true) { s.showResult = !s.showResult }
    }
}

@Composable
private fun ProgressRing(s: AppState) {
    val frac = if (s.total > 0) s.done.toFloat() / s.total else 0f
    val anim by animateFloatAsState(frac, label = "progresso")
    Box(
        Modifier.padding(top = 8.dp).size(132.dp).clip(CircleShape).background(Color(0xB3000000)),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(Modifier.fillMaxSize().padding(8.dp)) {
            val stroke = Stroke(width = 8.dp.toPx(), cap = StrokeCap.Round)
            drawArc(RedDim, -90f, 360f, false, style = stroke)
            drawArc(Red, -90f, 360f * anim, false, style = stroke)
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            val big = when (s.mode) {
                Mode.COUNTDOWN -> "${s.countdown}"
                Mode.DITHER -> "↔"
                else -> "${s.done}/${s.total}"
            }
            Text(big, color = Red, fontSize = 30.sp, fontWeight = FontWeight.Bold)
            val small = when (s.mode) {
                Mode.COUNTDOWN -> "não encoste"
                Mode.LIGHTS -> "fotografando"
                Mode.DARKS -> "darks"
                Mode.DITHER -> "mexa de leve"
                Mode.IDLE -> ""
            }
            Text(small, color = RedSoft, fontSize = 12.sp)
        }
    }
}

/** Rodapé baixo: uma linha de aviso e três botões. O resto fica dentro de "Ajustes". */
@Composable
private fun Dock(s: AppState, a: Actions, modifier: Modifier) {
    Column(
        modifier.fillMaxWidth()
            .background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xE6000000))))
            .navigationBarsPadding()
            .padding(start = 20.dp, end = 20.dp, top = 28.dp, bottom = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(s.status, color = RedSoft, fontSize = 12.sp, lineHeight = 16.sp, maxLines = 3, textAlign = TextAlign.Center)
        Spacer(Modifier.height(4.dp))
        Text("${s.expLabel()}  ·  ISO ${s.iso}  ·  ${s.frames} fotos", color = Red, fontSize = 14.sp, fontWeight = FontWeight.Medium)
        Spacer(Modifier.height(12.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                SmallButton("Ajustes", true) { s.sheet = true }
            }
            Shutter(s.busy) { if (s.busy) a.stop() else a.start() }
            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterEnd) {
                SmallButton("Salvar", s.stacked > 0) { if (s.stacked > 0) a.save() }
            }
        }
    }
}

/** Todos os controles, separados por assunto. Ocupa no máximo 60% da tela, então dá pra ver a foto mudando. */
@Composable
private fun Sheet(s: AppState, a: Actions, modifier: Modifier) {
    androidx.activity.compose.BackHandler { s.sheet = false }
    val maxH = (LocalConfiguration.current.screenHeightDp * 0.6f).dp
    Column(
        modifier.fillMaxWidth().heightIn(max = maxH)
            .clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
            .background(Panel)
            .navigationBarsPadding()
            .padding(horizontal = 18.dp, vertical = 12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Ajustes", color = Red, fontSize = 17.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.weight(1f))
            SmallButton("Fechar", true) { s.sheet = false }
        }
        Column(Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState())) {
            Section("Captura")
            Stepper("Exposição", s.expLabel(), !s.busy, { s.expIdx = (s.expIdx - 1).coerceAtLeast(0) }) {
                s.expIdx = (s.expIdx + 1).coerceAtMost(s.exposures.size - 1)
            }
            Stepper("ISO", "${s.iso}", !s.busy, { s.isoIdx = (s.isoIdx - 1).coerceAtLeast(0) }) {
                s.isoIdx = (s.isoIdx + 1).coerceAtMost(s.isos.size - 1)
            }
            Stepper("Fotos", "${s.frames}", !s.busy, { s.framesIdx = (s.framesIdx - 1).coerceAtLeast(0) }) {
                s.framesIdx = (s.framesIdx + 1).coerceAtMost(s.frameOptions.size - 1)
            }
            Option(if (s.rawOk) "Fotografar em RAW" else "RAW (este modo não tem)", s.raw) { if (!s.busy) a.toggleRaw() }
            Option("Lembrar de mexer o celular", s.dither) { s.dither = !s.dither }
            Line(s.darkInfo ?: "Darks: fotos com a lente tampada, tiram ruído") {
                SmallButton("Fazer", !s.busy) { if (!s.busy) a.takeDarks() }
                if (s.darkInfo != null) {
                    Spacer(Modifier.width(6.dp))
                    SmallButton("Apagar", !s.busy) { if (!s.busy) a.clearDarks() }
                }
            }

            Section("Foto")
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Realce", color = Red, fontSize = 14.sp, modifier = Modifier.width(64.dp))
                Slider(
                    value = s.strength,
                    onValueChange = { s.strength = it },
                    onValueChangeFinished = { a.rerender() },
                    valueRange = 0f..100f,
                    colors = SliderDefaults.colors(thumbColor = Red, activeTrackColor = Red, inactiveTrackColor = RedDim),
                    modifier = Modifier.weight(1f),
                )
            }
            Option("Tirar poluição luminosa", s.removeGradient) { s.removeGradient = !s.removeGradient; a.rerender() }
            Option("Realçar nuvens", s.starless) { s.starless = !s.starless; a.rerender() }
            Option("Nebulosa vermelha", s.redNebula) { s.redNebula = !s.redNebula; a.rerender() }
            if (s.hasFile) {
                Line("Enviar a foto salva") {
                    SmallButton("JPG", true) { a.share(false) }
                    Spacer(Modifier.width(6.dp))
                    SmallButton("TIFF", true) { a.share(true) }
                }
            }

            Section("Mais")
            Line("Usar a câmera do celular") { SmallButton("Abrir", !s.busy) { if (!s.busy) { s.sheet = false; a.phoneCamera() } } }
            Line("Empilhar fotos da galeria") { SmallButton("Escolher", !s.busy) { if (!s.busy) { s.sheet = false; a.fromGallery() } } }
            Line("Investigar câmera") { SmallButton("Abrir", !s.busy) { if (!s.busy) { s.sheet = false; a.investigate() } } }
            if (s.modeName.isNotEmpty()) Text(s.modeName, color = RedSoft, fontSize = 11.sp)
        }
    }
}

@Composable
private fun Section(title: String) {
    Text(title.uppercase(), color = RedSoft, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 16.dp, bottom = 4.dp))
}

@Composable
private fun Line(label: String, end: @Composable RowScope.() -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 48.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(label, color = Red, fontSize = 14.sp, lineHeight = 18.sp, modifier = Modifier.weight(1f).padding(end = 10.dp))
        end()
    }
}

@Composable
private fun Stepper(label: String, value: String, enabled: Boolean, less: () -> Unit, more: () -> Unit) {
    Line(label) {
        SmallButton("  −  ", enabled) { if (enabled) less() }
        Text(value, color = Red, fontSize = 16.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center, modifier = Modifier.width(72.dp))
        SmallButton("  +  ", enabled) { if (enabled) more() }
    }
}

@Composable
private fun Option(label: String, on: Boolean, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable(onClick = onClick), verticalAlignment = Alignment.CenterVertically) {
        Text(label, color = Red, fontSize = 14.sp, modifier = Modifier.weight(1f))
        Switch(
            checked = on,
            onCheckedChange = { onClick() },
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color.Black, checkedTrackColor = Red,
                uncheckedThumbColor = RedSoft, uncheckedTrackColor = ChipBg, uncheckedBorderColor = RedDim,
            ),
        )
    }
}

@Composable
private fun SmallButton(label: String, enabled: Boolean, onClick: () -> Unit) {
    Box(
        Modifier.clip(RoundedCornerShape(50)).background(ChipBg).clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 9.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = if (enabled) Red else RedSoft, fontSize = 13.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun ToggleChip(label: String, on: Boolean, modifier: Modifier, onClick: () -> Unit) {
    Box(
        modifier.clip(RoundedCornerShape(50)).background(if (on) RedDim else ChipBg)
            .clickable(onClick = onClick).padding(vertical = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = Red, fontSize = 13.sp)
    }
}

@Composable
private fun Shutter(running: Boolean, onClick: () -> Unit) {
    Box(
        Modifier.size(80.dp).clip(CircleShape).border(4.dp, Red, CircleShape).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        if (running) {
            Box(Modifier.size(28.dp).clip(RoundedCornerShape(6.dp)).background(Red))
        } else {
            Box(Modifier.size(62.dp).clip(CircleShape).background(Red))
        }
    }
}
