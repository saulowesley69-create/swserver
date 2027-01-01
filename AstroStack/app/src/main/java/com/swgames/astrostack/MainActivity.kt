package com.swgames.astrostack

import android.Manifest
import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.ImageFormat
import android.graphics.Matrix
import android.graphics.SurfaceTexture
import android.hardware.camera2.CameraCaptureSession
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraDevice
import android.hardware.camera2.CameraManager
import android.hardware.camera2.CaptureRequest
import android.hardware.camera2.CaptureResult
import android.hardware.camera2.TotalCaptureResult
import android.media.AudioManager
import android.media.Image
import android.media.ImageReader
import android.media.ToneGenerator
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.HandlerThread
import android.os.Looper
import android.provider.MediaStore
import android.util.Size
import android.view.Surface
import android.view.TextureView
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors
import kotlin.math.abs

class MainActivity : ComponentActivity(), Actions {

    private val state = AppState()
    private lateinit var textureView: TextureView

    // ---------- Threads ----------
    private val camThread = HandlerThread("camera").apply { start() }
    private val camHandler = Handler(camThread.looper)
    private val worker = Executors.newSingleThreadExecutor()
    private val ui = Handler(Looper.getMainLooper())

    // ---------- Câmera ----------
    private var camera: CameraDevice? = null
    private var session: CameraCaptureSession? = null
    private var reader: ImageReader? = null
    private var previewSurface: Surface? = null
    private var yuvSize = Size(1920, 1440)
    private var previewSize = Size(1280, 960)
    private var sensorOrientation = 90
    private var maxExposureNs = 1_000_000_000L
    private var maxIso = 3200
    private var rawSize: Size? = null
    private var rawInfo: RawInfo? = null
    private var noNoiseReduction = false
    @Volatile private var useRaw = false
    /** Foto pronta (JPEG), com o mesmo tratamento da câmera do celular. É o padrão; RAW ganha dele quando ligado. */
    @Volatile private var useJpeg = true
    private var jpegSize = Size(1920, 1440)
    @Volatile private var testing = false
    private var warm = false
    private var shotAt = 0L

    /** Maior exposição (s) que a câmera faz DE VERDADE, medida no relógio. 0 = ainda não medida. */
    @Volatile private var realMax = 0.0
    private val summing get() = realMax > 0 && shotExpNs > realMax * 1.05e9
    private var subs = 1
    private var skip = 0
    private var skipUntil = 0L
    private var soma: Soma? = null
    private var somaLivre: Soma? = null
    private val stacking = java.util.concurrent.atomic.AtomicBoolean(false)
    private var forcedId: String? = null
    private var currentId: String? = null
    @Volatile private var gainR = 2.0f
    @Volatile private var gainB = 1.7f

    /** Guarda o equilíbrio de branco (luz do dia) que a própria câmera calculou pro sensor dela. */
    private val gainsCb = object : CameraCaptureSession.CaptureCallback() {
        override fun onCaptureCompleted(s: CameraCaptureSession, req: CaptureRequest, res: TotalCaptureResult) {
            val g = res.get(CaptureResult.COLOR_CORRECTION_GAINS) ?: return
            val green = (g.greenEven + g.greenOdd) / 2f
            if (running || green <= 0f) return // durante a sessão não muda, senão cada foto sai de uma cor
            val r = g.red / green
            val b = g.blue / green
            if (r in 0.5f..5f && b in 0.5f..5f) { gainR = r; gainB = b }
        }
    }

    private val allExposures = listOf(0.5, 1.0, 2.0, 4.0, 6.0, 8.0, 10.0, 15.0, 20.0, 25.0, 30.0)

    // ---------- Sessão (mexidos só na thread da câmera / worker) ----------
    @Volatile private var running = false
    @Volatile private var capMode = Mode.IDLE
    private var framesTaken = 0
    private var target = 0
    private var shotExpNs = 0L
    private var shotIso = 0
    private var dithered = false
    private var stacker: Stacker? = null
    private var darkBuilder: DarkBuilder? = null
    @Volatile private var masterDark: MasterDark? = null

    @Volatile private var galleryStack = false
    @Volatile private var galleryRun = false
    private val picker = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.OpenMultipleDocuments()) { stackGallery(it) }

    /** Quanto a câmera fez DE VERDADE (tem celular que ignora o tempo pedido). */
    private val shotCb = object : CameraCaptureSession.CaptureCallback() {
        override fun onCaptureCompleted(s: CameraCaptureSession, req: CaptureRequest, res: TotalCaptureResult) {
            val got = res.get(CaptureResult.SENSOR_EXPOSURE_TIME) ?: return
            val iso = res.get(CaptureResult.SENSOR_SENSITIVITY) ?: 0
            if (got < shotExpNs * 0.8) setStatus("Atenção: pedi ${"%.1f".format(shotExpNs / 1e9)} s e a câmera só fez ${"%.2f".format(got / 1e9)} s (ISO $iso).\nTire com a câmera do celular e use Juntar da galeria.")
        }
    }

    private val darkFrames = 10
    private val ditherEvery = 5

    private val tone by lazy {
        try { ToneGenerator(AudioManager.STREAM_NOTIFICATION, 80) } catch (_: Exception) { null }
    }

    // =====================================================================
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        textureView = TextureView(this)
        textureView.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
            override fun onSurfaceTextureAvailable(st: SurfaceTexture, w: Int, h: Int) = openCamera()
            override fun onSurfaceTextureSizeChanged(st: SurfaceTexture, w: Int, h: Int) {}
            override fun onSurfaceTextureDestroyed(st: SurfaceTexture) = true
            override fun onSurfaceTextureUpdated(st: SurfaceTexture) {}
        }

        getSharedPreferences("modo", MODE_PRIVATE).let { p ->
            forcedId = p.getString("id", null)
            useRaw = p.getBoolean("raw", false)
            useJpeg = p.getBoolean("jpeg", true)
            realMax = p.getFloat("real", 0f).toDouble()
            // no moto g14 o contador de tempo do sensor estoura em ~0,54 s
            if (realMax == 0.0 && android.os.Build.MODEL.contains("g14", true)) realMax = 0.5
            if (realMax > 0) { useJpeg = false; useRaw = false; forcedId = null }
        }
        setContent { AstroApp(state, this) { textureView } }

        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.CAMERA), 1)
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onRequestPermissionsResult(code: Int, perms: Array<String>, results: IntArray) {
        super.onRequestPermissionsResult(code, perms, results)
        if (results.isNotEmpty() && results[0] == PackageManager.PERMISSION_GRANTED) {
            if (textureView.isAvailable) openCamera()
        } else {
            setStatus("O app precisa da câmera pra funcionar.")
        }
    }

    override fun onResume() {
        super.onResume()
        if (textureView.isAvailable) openCamera()
        backFromPhoneCamera()
    }

    override fun onPause() {
        stopInternal(restartPreview = false)
        closeCamera()
        super.onPause()
    }

    override fun onDestroy() {
        worker.shutdown()
        camThread.quitSafely()
        try { tone?.release() } catch (_: Exception) {}
        super.onDestroy()
    }

    private fun setStatus(t: String) = ui.post { state.status = t }
    private fun onUi(block: () -> Unit) = ui.post(block)

    // =====================================================================
    // Câmera
    @SuppressLint("MissingPermission")
    private fun openCamera() {
        if (camera != null || testing) return
        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) return
        val mgr = getSystemService(CAMERA_SERVICE) as CameraManager

        var bestId: String? = null
        var bestScore = -1L
        var manualOk = false
        for (id in mgr.cameraIdList) {
            val c = mgr.getCameraCharacteristics(id)
            if (c.get(CameraCharacteristics.LENS_FACING) != CameraCharacteristics.LENS_FACING_BACK) continue
            val caps = c.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES) ?: intArrayOf()
            val manual = caps.contains(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR)
            val exp = c.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)?.upper ?: 0L
            val score = if (manual) exp else exp / 1000
            if (score > bestScore) {
                bestScore = score; bestId = id; manualOk = manual
            }
        }
        forcedId?.let { f ->
            bestId = f
            manualOk = mgr.getCameraCharacteristics(f).get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES)
                ?.contains(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR) == true
        }
        val id = bestId ?: run { setStatus("Não achei a câmera traseira."); return }
        currentId = id
        val ch = mgr.getCameraCharacteristics(id)

        sensorOrientation = ch.get(CameraCharacteristics.SENSOR_ORIENTATION) ?: 90
        maxExposureNs = ch.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)?.upper ?: 1_000_000_000L
        var minIso = 100
        ch.get(CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE)?.let { minIso = it.lower; maxIso = it.upper }

        val maxSec = maxExposureNs / 1e9
        val exps = allExposures.filter { it <= maxSec + 0.01 }.ifEmpty { listOf(maxSec) }
        val isoList = listOf(100, 200, 400, 800, 1600, 3200, 6400).filter { it in minIso..maxIso }.ifEmpty { listOf(maxIso) }
        onUi {
            state.exposures = exps
            state.expIdx = exps.indices.minByOrNull { abs(exps[it] - (if (realMax > 0) 6.0 else 10.0)) } ?: 0
            state.isos = isoList
            state.isoIdx = isoList.indices.minByOrNull { abs(isoList[it] - (if (realMax > 0) 6400 else 1600)) } ?: 0
        }

        val map = ch.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP) ?: return
        val yuvSizes = map.getOutputSizes(ImageFormat.YUV_420_888)
        yuvSize = yuvSizes.filter { maxOf(it.width, it.height) <= 2400 }.maxByOrNull { it.width * it.height }
            ?: yuvSizes.minByOrNull { it.width * it.height } ?: Size(1920, 1080)
        jpegSize = jpegSizeOf(map)
        // RAW: só se o aparelho disser que entrega o sensor puro, num padrão Bayer comum
        val caps = ch.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES) ?: intArrayOf()
        val rs = map.getOutputSizes(ImageFormat.RAW_SENSOR)?.maxByOrNull { it.width.toLong() * it.height }
        // (alguns aparelhos entregam RAW sem anunciar: se tem tamanho de RAW na lista, vale tentar)
        if (rs != null && rs.width <= 5000) {
            rawSize = rs
            rawInfo = rawInfoOf(ch)
        } else {
            rawSize = null; rawInfo = null; useRaw = false
        }
        noNoiseReduction = ch.get(CameraCharacteristics.NOISE_REDUCTION_AVAILABLE_NOISE_REDUCTION_MODES)
            ?.contains(CaptureRequest.NOISE_REDUCTION_MODE_OFF) == true
        val temRaw = rawInfo != null
        val rawOn = useRaw
        onUi { state.rawOk = temRaw; state.raw = rawOn }
        showMode()
        val aspect = yuvSize.width.toFloat() / yuvSize.height
        previewSize = map.getOutputSizes(SurfaceTexture::class.java)
            .filter { it.width <= 1920 && it.height <= 1080 && abs(it.width.toFloat() / it.height - aspect) < 0.05f }
            .maxByOrNull { it.width * it.height } ?: Size(1280, 720)

        setStatus(
            "Pronto. Exposição máxima do seu celular: ${"%.0f".format(maxSec)} s" +
                (if (!manualOk) "\nAviso: seu celular pode ignorar o modo manual." else "") +
                (if (temRaw) "\nEsse celular tem RAW! Ligue o RAW em Ajustes." else "\nNovo: em Ajustes > Investigar câmera, toque em Achar o melhor modo.") +
                "\nApoie o celular firme e aponte pro céu."
        )

        try {
            mgr.openCamera(id, object : CameraDevice.StateCallback() {
                override fun onOpened(cam: CameraDevice) {
                    camera = cam
                    createSession(cam)
                }
                override fun onDisconnected(cam: CameraDevice) {
                    cam.close(); camera = null
                }
                override fun onError(cam: CameraDevice, error: Int) {
                    cam.close(); camera = null
                    if (forcedId != null) {
                        chooseMode(null, raw = false, jpeg = true)
                        setStatus("Essa câmera deu erro ($error). Voltei pra normal.")
                        openCamera()
                    } else setStatus("Erro na câmera ($error)")
                }
            }, camHandler)
        } catch (e: Exception) {
            setStatus("Não deu pra abrir a câmera: ${e.message}")
        }
    }

    // =====================================================================
    // Investigar câmera: só LÊ o que o aparelho informa, não muda nada nele
    // =====================================================================
    override fun investigate() {
        if (state.busy) return
        state.expTest = ""
        state.reports = buildReports()
        testLongExposure()
    }

    private fun buildReports(): List<CamReport> {
        val mgr = getSystemService(CAMERA_SERVICE) as CameraManager
        val public = try { mgr.cameraIdList.toList() } catch (_: Exception) { emptyList() }
        val physical = LinkedHashSet<String>()
        for (id in public) try { physical.addAll(mgr.getCameraCharacteristics(id).physicalCameraIds) } catch (_: Exception) {}
        val out = ArrayList<CamReport>()
        for (id in LinkedHashSet(public + physical + (0..63).map { it.toString() })) {
            try {
                val c = mgr.getCameraCharacteristics(id)
                val back = c.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK
                val caps = c.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES) ?: intArrayOf()
                val map = c.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP)
                val exp = (c.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)?.upper ?: 0L) / 1e9
                val iso = c.get(CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE)
                val foc = c.get(CameraCharacteristics.LENS_INFO_AVAILABLE_FOCAL_LENGTHS)?.firstOrNull()
                val ap = c.get(CameraCharacteristics.LENS_INFO_AVAILABLE_APERTURES)?.firstOrNull()
                val px = c.get(CameraCharacteristics.SENSOR_INFO_PIXEL_ARRAY_SIZE)
                val manual = caps.contains(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR)
                val rawCap = caps.contains(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_RAW)
                val rawSizes = listOf("RAW16" to ImageFormat.RAW_SENSOR, "RAW10" to ImageFormat.RAW10, "RAW12" to ImageFormat.RAW12)
                    .mapNotNull { (n, f) -> try { map?.getOutputSizes(f)?.maxByOrNull { it.width.toLong() * it.height }?.let { "$n $it" } } catch (_: Exception) { null } }
                val nr = c.get(CameraCharacteristics.NOISE_REDUCTION_AVAILABLE_NOISE_REDUCTION_MODES)
                    ?.contains(CaptureRequest.NOISE_REDUCTION_MODE_OFF) == true
                val level = when (c.get(CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL)) {
                    0 -> "LIMITED"; 1 -> "FULL"; 2 -> "LEGACY"; 3 -> "LEVEL 3"; 4 -> "EXTERNAL"; else -> "?"
                }
                val raw = when {
                    rawCap -> "RAW: SIM " + rawSizes.joinToString()
                    rawSizes.isNotEmpty() -> "RAW: escondido, dá pra tentar (" + rawSizes.joinToString() + ")"
                    else -> "RAW: não"
                }
                out.add(CamReport(
                    id,
                    "Câmera $id " + (if (back) "traseira" else "frontal") + (if (id !in public) " (escondida)" else ""),
                    listOf(
                        raw,
                        "Exposição máxima: " + (if (exp > 0) "%.2f s".format(exp) else "não informa"),
                        "ISO: " + (iso?.let { "${it.lower} a ${it.upper}" } ?: "não informa") + " | manual: " + (if (manual) "sim" else "não"),
                        "Lente: ${foc ?: "?"} mm f/${ap ?: "?"} | sensor: ${px ?: "?"}",
                        "Desliga filtro de ruído: " + (if (nr) "sim" else "não") + " | nível: $level",
                    ),
                    canUse = back && map?.getOutputSizes(ImageFormat.YUV_420_888)?.isNotEmpty() == true,
                    inUse = id == currentId,
                ))
            } catch (_: Exception) { /* esse número não existe no aparelho */ }
        }
        return out
    }

    /** Pede uma foto maior que o limite anunciado e vê quanto a câmera realmente fez. */
    private fun testLongExposure() {
        if (realMax > 0) { state.expTest = "Tempo de verdade dessa câmera: até ${"%.1f".format(realMax)} s. O app soma várias pra fazer as longas."; return }
        val cam = camera ?: return
        val s = session ?: return
        val ps = previewSurface ?: return
        val ask = maxOf(4_000_000_000L, maxExposureNs * 2)
        state.expTest = "Testando ${ask / 1_000_000_000} s de exposição, espera um pouco…"
        camHandler.post {
            try {
                val b = cam.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW)
                b.addTarget(ps)
                applyManual(b, ask, 800)
                s.capture(b.build(), object : CameraCaptureSession.CaptureCallback() {
                    override fun onCaptureCompleted(x: CameraCaptureSession, req: CaptureRequest, res: TotalCaptureResult) {
                        val got = (res.get(CaptureResult.SENSOR_EXPOSURE_TIME) ?: 0L) / 1e9
                        val lim = maxExposureNs / 1e9
                        onUi {
                            state.expTest = "Teste de exposição: pedi ${ask / 1_000_000_000} s, a câmera respondeu ${"%.2f".format(got)} s. " +
                                (if (got > lim * 1.2) "Ela passa do limite anunciado!" else "O limite é de verdade.")
                        }
                    }
                    override fun onCaptureFailed(x: CameraCaptureSession, req: CaptureRequest, f: android.hardware.camera2.CaptureFailure) {
                        onUi { state.expTest = "Teste de exposição: a câmera recusou passar do limite." }
                    }
                }, camHandler)
            } catch (e: Exception) {
                onUi { state.expTest = "Teste de exposição não rodou: ${e.message}" }
            }
        }
    }

    private fun jpegSizeOf(map: android.hardware.camera2.params.StreamConfigurationMap): Size {
        val all = map.getOutputSizes(ImageFormat.JPEG)?.toList() ?: return Size(1920, 1080)
        return all.filter { it.width <= 4700 && abs(it.width.toFloat() / it.height - 4f / 3f) < 0.05f }
            .maxByOrNull { it.width.toLong() * it.height } ?: all.filter { it.width <= 4700 }.maxByOrNull { it.width.toLong() * it.height } ?: all.last()
    }

    /** As câmeras escondidas às vezes não dizem o nível de preto: aí vai o mais comum (10 bits). */
    private fun rawInfoOf(ch: CameraCharacteristics): RawInfo {
        val cfa = ch.get(CameraCharacteristics.SENSOR_INFO_COLOR_FILTER_ARRANGEMENT)?.takeIf { it in 0..3 } ?: 0
        val bl = ch.get(CameraCharacteristics.SENSOR_BLACK_LEVEL_PATTERN)
        val wl = ch.get(CameraCharacteristics.SENSOR_INFO_WHITE_LEVEL) ?: 1023
        return RawInfo(cfa, FloatArray(4) { bl?.getOffsetForIndex(it and 1, it shr 1)?.toFloat() ?: 64f }, wl.toFloat())
    }

    private fun showMode() {
        val t = "Modo: " + (if (realMax > 0) "soma de fotos de ${"%.1f".format(realMax)} s" else if (useRaw) "RAW" else if (useJpeg) "foto da câmera" else "rápido") + " • câmera ${currentId ?: "?"}"
        onUi { state.modeName = t }
    }

    private fun chooseMode(id: String?, raw: Boolean, jpeg: Boolean) {
        forcedId = id
        useRaw = raw
        useJpeg = jpeg
        getSharedPreferences("modo", MODE_PRIVATE).edit().putString("id", id).putBoolean("raw", raw).putBoolean("jpeg", jpeg).apply()
    }

    private class Probe(val id: String, val fmt: Int, val label: String) {
        var stars = -1
        var note = "não abriu"
    }

    /** Tira 2 fotos de 8 s em cada jeito possível, conta as estrelas e fica com o melhor. */
    // =====================================================================
    // A câmera do próprio celular fotografa; quando volta pro app, ele junta tudo sozinho
    // =====================================================================
    private val askPhotos = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) openPhoneCamera() else setStatus("Pra juntar sozinho, o app precisa ver as fotos. Escolha Permitir tudo.")
    }

    override fun phoneCamera() {
        if (state.busy) return
        val perm = if (android.os.Build.VERSION.SDK_INT >= 33) "android.permission.READ_MEDIA_IMAGES" else Manifest.permission.READ_EXTERNAL_STORAGE
        if (checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED) openPhoneCamera() else askPhotos.launch(perm)
    }

    private fun openPhoneCamera() {
        getSharedPreferences("modo", MODE_PRIVATE).edit().putLong("since", System.currentTimeMillis() / 1000).apply()
        setStatus("Tire as fotos e volte pro AstroStack: ele junta tudo sozinho.")
        closeCamera()
        try { startActivity(android.content.Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)) }
        catch (e: Exception) { setStatus("Não consegui abrir a câmera. Abra você mesmo, tire as fotos e volte aqui.") }
    }

    private fun backFromPhoneCamera() {
        val sp = getSharedPreferences("modo", MODE_PRIVATE)
        val since = sp.getLong("since", 0L)
        if (since == 0L || state.busy || testing) return
        if (System.currentTimeMillis() / 1000 - since < 4) return // ainda estava abrindo a câmera
        ui.postDelayed({ // um respiro pra última foto terminar de salvar
            if (state.busy) return@postDelayed
            val found = ArrayList<android.net.Uri>()
            try {
                contentResolver.query(
                    MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media._ID),
                    "${MediaStore.Images.Media.DATE_ADDED} >= ? AND ${MediaStore.Images.Media.RELATIVE_PATH} LIKE 'DCIM/%'",
                    arrayOf("$since"), "${MediaStore.Images.Media.DATE_ADDED} ASC",
                )?.use { c -> while (c.moveToNext()) found.add(android.content.ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c.getLong(0))) }
            } catch (e: Exception) { setStatus("Não consegui ver as fotos: ${e.message}") }
            if (found.size >= 2) {
                sp.edit().putLong("since", 0L).apply()
                stackGallery(found)
            } else setStatus("Achei ${found.size} foto nova. Tire pelo menos 2 e volte, ou use Juntar da galeria.")
        }, 2500)
    }

    // =====================================================================
    // Destravar o tempo: procura um ajuste em que a câmera exponha de verdade.
    // Mede no RELÓGIO de quanto em quanto tempo chega foto, porque o que ela informa não é confiável.
    // =====================================================================
    private class Way(val name: String, val template: Int, val ctrlOff: Boolean, val fps: Boolean, val vendor: String? = null, val value: Int = 0)

    override fun unlockTime() {
        if (state.busy || testing) return
        val mgr = getSystemService(CAMERA_SERVICE) as CameraManager
        val ch = mgr.getCameraCharacteristics("0")
        val vendor = ch.availableCaptureRequestKeys.map { it.name }.filter { !it.startsWith("android.") }
        val ways = ArrayList<Way>()
        ways.add(Way("normal", CameraDevice.TEMPLATE_STILL_CAPTURE, false, false))
        ways.add(Way("controle desligado", CameraDevice.TEMPLATE_STILL_CAPTURE, true, false))
        ways.add(Way("fps baixo", CameraDevice.TEMPLATE_STILL_CAPTURE, false, true))
        ways.add(Way("manual", CameraDevice.TEMPLATE_MANUAL, true, true))
        ways.add(Way("prévia", CameraDevice.TEMPLATE_PREVIEW, false, true))
        vendor.filter { it.contains("appmode", true) }.take(1).forEach { k ->
            for (v in 0..40) ways.add(Way("modo $v", CameraDevice.TEMPLATE_STILL_CAPTURE, false, false, k, v))
        }
        testing = true
        state.reports = null
        state.showResult = false
        state.mode = Mode.LIGHTS
        state.total = ways.size
        state.done = 0
        Thread {
            val gate = java.util.concurrent.CountDownLatch(1)
            camHandler.post { closeCamera(); gate.countDown() }
            gate.await(5, java.util.concurrent.TimeUnit.SECONDS)
            val res = ArrayList<String>()
            val good = ArrayList<String>()
            val limits = ArrayList<String>()
            var honest = 0.0
            try {
                withCamera(mgr) { cam, rd, imgs ->
                    for (sec in listOf(0.1, 0.25, 0.5, 1.0)) {
                        val t = measure(cam, rd, imgs, ways[0], (sec * 1e9).toLong())
                        if (t >= sec * 0.9) honest = maxOf(honest, sec)
                        limits.add("$sec s -> ${"%.2f".format(t)}")
                    }
                }
                for ((k, way) in ways.withIndex()) {
                    if (!testing) break
                    setStatus("Procurando o ajuste ${k + 1} de ${ways.size}…")
                    val t = try { var r = 0.0; withCamera(mgr) { c, rd, im -> r = measure(c, rd, im, way, 2_000_000_000L) }; r } catch (_: Throwable) { -1.0 }
                    res.add("${way.name}: " + if (t < 0) "erro" else "%.2f s".format(t))
                    if (t >= 1.6) {
                        val long = try { var r = 0.0; withCamera(mgr) { c, rd, im -> r = measure(c, rd, im, way, 8_000_000_000L) }; r } catch (_: Throwable) { -1.0 }
                        good.add("${way.name}: 2 s ok, 8 s -> ${"%.1f".format(long)} s")
                        if (good.size >= 3) break
                    }
                    onUi { state.done = k + 1 }
                }
            } catch (e: Throwable) { res.add("erro geral: ${e.message}") }
            testing = false
            if (honest in 0.09..0.6 && good.isEmpty()) {
                realMax = honest
                chooseMode(null, raw = false, jpeg = false)
                getSharedPreferences("modo", MODE_PRIVATE).edit().putFloat("real", honest.toFloat()).apply()
            }
            val txt = "DESTRAVAR O TEMPO\n" + (if (good.isEmpty()) "Nenhum ajuste destravou." else "DESTRAVOU: " + good.joinToString(" | ")) +
                "\nPedido -> real: " + limits.joinToString(", ") + "\nPedindo 2 s: " + res.joinToString("; ") +
                "\nChaves da marca: " + (if (vendor.isEmpty()) "nenhuma" else vendor.joinToString(", "))
            onUi { state.mode = Mode.IDLE; state.expTest = txt; state.reports = buildReports() }
            camHandler.post { try { openCamera() } catch (_: Exception) {} }
        }.start()
    }

    @SuppressLint("MissingPermission")
    private fun withCamera(mgr: CameraManager, use: (CameraDevice, ImageReader, java.util.concurrent.LinkedBlockingQueue<Long>) -> Unit) {
        val sec = java.util.concurrent.TimeUnit.SECONDS
        val rd = ImageReader.newInstance(yuvSize.width, yuvSize.height, ImageFormat.YUV_420_888, 3)
        val times = java.util.concurrent.LinkedBlockingQueue<Long>()
        rd.setOnImageAvailableListener({ r -> try { r.acquireNextImage()?.close(); times.add(System.nanoTime()) } catch (_: Exception) {} }, camHandler)
        val dev = java.util.concurrent.LinkedBlockingQueue<Any>()
        var cam: CameraDevice? = null
        try {
            mgr.openCamera("0", object : CameraDevice.StateCallback() {
                override fun onOpened(c: CameraDevice) { dev.add(c) }
                override fun onDisconnected(c: CameraDevice) { c.close(); dev.add("x") }
                override fun onError(c: CameraDevice, e: Int) { c.close(); dev.add("x") }
            }, camHandler)
            cam = dev.poll(8, sec) as? CameraDevice ?: throw IllegalStateException("não abriu")
            use(cam, rd, times)
        } finally {
            try { cam?.close() } catch (_: Exception) {}
            rd.close()
        }
    }

    /** Segundos de verdade entre uma foto e outra, já com o ajuste valendo. */
    private fun measure(cam: CameraDevice, rd: ImageReader, times: java.util.concurrent.LinkedBlockingQueue<Long>, way: Way, exp: Long): Double {
        val b = cam.createCaptureRequest(way.template)
        b.addTarget(rd.surface)
        applyManual(b, exp, 800)
        if (way.ctrlOff) b.set(CaptureRequest.CONTROL_MODE, CaptureRequest.CONTROL_MODE_OFF)
        if (way.fps) (getSystemService(CAMERA_SERVICE) as CameraManager).getCameraCharacteristics("0")
            .get(CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES)?.minByOrNull { it.lower * 1000 + it.upper }
            ?.let { b.set(CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE, it) }
        if (way.vendor != null) b.set(CaptureRequest.Key(way.vendor, Int::class.javaObjectType), way.value)
        val ses = java.util.concurrent.LinkedBlockingQueue<Any>()
        val cfg = android.hardware.camera2.params.SessionConfiguration(
            android.hardware.camera2.params.SessionConfiguration.SESSION_REGULAR,
            listOf(android.hardware.camera2.params.OutputConfiguration(rd.surface)),
            { r -> camHandler.post(r) },
            object : CameraCaptureSession.StateCallback() {
                override fun onConfigured(s: CameraCaptureSession) { ses.add(s) }
                override fun onConfigureFailed(s: CameraCaptureSession) { ses.add("x") }
            })
        if (way.vendor != null) cfg.sessionParameters = b.build()
        cam.createCaptureSession(cfg)
        val s = ses.poll(6, java.util.concurrent.TimeUnit.SECONDS) as? CameraCaptureSession ?: throw IllegalStateException("sessão")
        times.clear()
        s.setRepeatingRequest(b.build(), null, camHandler)
        val want = exp / 1e9
        val end = System.nanoTime() + ((want * 4 + 4) * 1e9).toLong()
        var prev = System.nanoTime()
        var gap = 0.0
        var n = 0
        while (System.nanoTime() < end && n < 14 && testing) {
            val t = times.poll((want * 2 + 3).toLong() + 1, java.util.concurrent.TimeUnit.SECONDS) ?: break
            if (n > 0) gap = (t - prev) / 1e9
            prev = t
            n++
            if (n >= 3 && gap >= want * 0.8 && want >= 1) break
        }
        try { s.stopRepeating(); s.close() } catch (_: Exception) {}
        return gap
    }

    override fun findBest() {
        if (realMax > 0) { state.expTest = "Já sei o melhor pra esse celular: somar fotos de ${"%.1f".format(realMax)} s. É só usar o botão grande."; return }
        if (state.busy || testing) return
        val mgr = getSystemService(CAMERA_SERVICE) as CameraManager
        val list = ArrayList<Probe>()
        val main = currentId ?: "0"
        val base = if (main in mgr.cameraIdList) main else "0"
        list.add(Probe(base, ImageFormat.JPEG, "Foto da câmera"))
        list.add(Probe(base, ImageFormat.YUV_420_888, "Modo rápido"))
        for (i in 0..63) try {
            val c = mgr.getCameraCharacteristics("$i")
            val sz = c.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP)?.getOutputSizes(ImageFormat.RAW_SENSOR)
            val exp = c.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)?.upper ?: 0L
            if (c.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK && exp >= 900_000_000L &&
                sz != null && sz.any { it.width <= 5000 }) list.add(Probe("$i", ImageFormat.RAW_SENSOR, "RAW câmera $i"))
        } catch (_: Exception) {}
        testing = true
        state.reports = null
        state.showResult = false
        state.mode = Mode.LIGHTS
        state.total = list.size
        state.done = 0
        Thread {
            val gate = java.util.concurrent.CountDownLatch(1)
            camHandler.post { closeCamera(); gate.countDown() }
            gate.await(5, java.util.concurrent.TimeUnit.SECONDS)
            for ((k, p) in list.withIndex()) {
                if (!testing) break
                setStatus("Testando ${k + 1} de ${list.size}: ${p.label}…\nCelular parado, apontado pras estrelas.")
                try { probe(mgr, p) } catch (e: Throwable) { p.note = "erro: ${e.message ?: e.javaClass.simpleName}" }
                onUi { state.done = k + 1 }
                Thread.sleep(700)
            }
            val done = testing
            testing = false
            val best = list.filter { it.stars >= 6 }.maxByOrNull { it.stars }
            if (done && best != null) chooseMode(if (best.id == "0") null else best.id, best.fmt == ImageFormat.RAW_SENSOR, best.fmt == ImageFormat.JPEG)
            masterDark = null
            val txt = "TESTE DE MODOS (8 s, ISO 1600)\n" + list.joinToString("\n") { "• ${it.label}: " + (if (it.stars >= 0) "${it.stars} estrelas, " else "") + it.note } +
                "\n" + (if (!done) "Teste interrompido." else if (best != null) "Escolhido: ${best.label}" else "Nenhum achou estrelas suficientes. Aponte pra um pedaço limpo do céu e repita.")
            onUi {
                state.mode = Mode.IDLE
                state.darkInfo = null
                state.expTest = txt
                if (done) state.reports = buildReports()
            }
            camHandler.post { try { openCamera() } catch (e: Exception) { setStatus("Erro ao voltar: ${e.message}") } }
        }.start()
    }

    @SuppressLint("MissingPermission")
    @Suppress("DEPRECATION")
    private fun probe(mgr: CameraManager, p: Probe) {
        val sec = java.util.concurrent.TimeUnit.SECONDS
        val ch = mgr.getCameraCharacteristics(p.id)
        val map = ch.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP) ?: return
        val size = when (p.fmt) {
            ImageFormat.JPEG -> jpegSizeOf(map)
            ImageFormat.RAW_SENSOR -> map.getOutputSizes(p.fmt).filter { it.width <= 5000 }.maxByOrNull { it.width.toLong() * it.height } ?: return
            else -> map.getOutputSizes(p.fmt).filter { maxOf(it.width, it.height) <= 2400 }.maxByOrNull { it.width * it.height } ?: return
        }
        val top = ch.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)?.upper ?: 1_000_000_000L
        val exp = minOf(8_000_000_000L, top)
        val rd = ImageReader.newInstance(size.width, size.height, p.fmt, 2)
        val imgs = java.util.concurrent.LinkedBlockingQueue<Image>()
        rd.setOnImageAvailableListener({ r -> try { r.acquireNextImage()?.let { imgs.add(it) } } catch (_: Exception) {} }, camHandler)
        val dev = java.util.concurrent.LinkedBlockingQueue<Any>()
        var cam: CameraDevice? = null
        try {
            mgr.openCamera(p.id, object : CameraDevice.StateCallback() {
                override fun onOpened(c: CameraDevice) { dev.add(c) }
                override fun onDisconnected(c: CameraDevice) { c.close(); dev.add("desconectou") }
                override fun onError(c: CameraDevice, e: Int) { c.close(); dev.add("erro $e") }
            }, camHandler)
            val got = dev.poll(8, sec)
            cam = got as? CameraDevice ?: run { p.note = "não abriu (${got ?: "sem resposta"})"; return }
            val ses = java.util.concurrent.LinkedBlockingQueue<Any>()
            cam.createCaptureSession(listOf(rd.surface), object : CameraCaptureSession.StateCallback() {
                override fun onConfigured(s: CameraCaptureSession) { ses.add(s) }
                override fun onConfigureFailed(s: CameraCaptureSession) { ses.add("recusou") }
            }, camHandler)
            val s = ses.poll(8, sec) as? CameraCaptureSession ?: run { p.note = "abriu, mas recusou esse formato"; return }
            var took = 0.0
            var real = 0.0
            var last: Image? = null
            for (n in 0 until 2) { // a 1ª é pra câmera pegar o ajuste
                if (!testing) break
                last?.close(); last = null
                val b = cam.createCaptureRequest(CameraDevice.TEMPLATE_STILL_CAPTURE)
                b.addTarget(rd.surface)
                applyManual(b, exp, 1600)
                if (p.fmt == ImageFormat.JPEG) b.set(CaptureRequest.JPEG_QUALITY, 100.toByte())
                val t0 = System.nanoTime()
                s.capture(b.build(), object : CameraCaptureSession.CaptureCallback() {
                    override fun onCaptureCompleted(x: CameraCaptureSession, r: CaptureRequest, res: TotalCaptureResult) {
                        real = (res.get(CaptureResult.SENSOR_EXPOSURE_TIME) ?: 0L) / 1e9
                    }
                }, camHandler)
                last = imgs.poll(30, sec)
                took = (System.nanoTime() - t0) / 1e9
                if (last == null) { p.note = "a foto não chegou em 30 s"; return }
            }
            val img = last ?: return
            val raw = if (p.fmt == ImageFormat.RAW_SENSOR) rawInfoOf(ch) else null
            val f = try {
                if (raw != null) { val q = img.planes[0]; RawConv.toFrame(q.buffer, img.width, img.height, q.rowStride, raw, gainR, gainB) } else toFrame(img)
            } finally { img.close() }
            val (bg, sg) = f.bgStats()
            f.removeHotPixels(sg)
            p.stars = StarDetector.detect(f, 5000).size
            p.note = "demorou %.1f s (diz que fez %.1f s), céu %.1f, ruído %.1f, %dx%d".format(took, real, bg, sg, size.width, size.height) +
                (if (raw != null) ", preto ${raw.black[0].toInt()} branco ${raw.white.toInt()} cor ${raw.cfa}" else "")
        } finally {
            while (true) (imgs.poll() ?: break).close()
            try { cam?.close() } catch (_: Exception) {}
            rd.close()
        }
    }

    override fun useCamera(id: String) {
        if (state.busy) return
        chooseMode(id, raw = false, jpeg = true)
        state.raw = false
        masterDark = null // cada câmera tem o seu dark
        state.darkInfo = null
        state.reports = null
        setStatus("Trocando de câmera…")
        camHandler.post {
            try { session?.close() } catch (_: Exception) {}
            session = null
            try { camera?.close() } catch (_: Exception) {}
            camera = null
            try { reader?.close() } catch (_: Exception) {}
            try { openCamera() } catch (e: Exception) {
                forcedId = null
                setStatus("Essa câmera não abriu (${e.message}). Fecha e abre o app pra voltar pra normal.")
            }
        }
    }

    override fun copyReport() {
        val txt = "${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL}, Android ${android.os.Build.VERSION.RELEASE}\n${state.expTest}\n\n" +
            (state.reports ?: emptyList()).joinToString("\n\n") { r -> r.title + "\n" + r.lines.joinToString("\n") }
        (getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager)
            .setPrimaryClip(android.content.ClipData.newPlainText("AstroStack", txt))
        android.widget.Toast.makeText(this, "Copiado!", android.widget.Toast.LENGTH_SHORT).show()
    }

    @Suppress("DEPRECATION")
    private fun createSession(cam: CameraDevice) {
        val st = textureView.surfaceTexture ?: return
        st.setDefaultBufferSize(previewSize.width, previewSize.height)
        val ps = Surface(st)
        previewSurface = ps
        val rs = rawSize
        val r = if (useRaw && rs != null) ImageReader.newInstance(rs.width, rs.height, ImageFormat.RAW_SENSOR, 2)
        else if (useJpeg) ImageReader.newInstance(jpegSize.width, jpegSize.height, ImageFormat.JPEG, 2)
        else ImageReader.newInstance(yuvSize.width, yuvSize.height, ImageFormat.YUV_420_888, 3)
        r.setOnImageAvailableListener({ rd -> onImage(rd) }, camHandler)
        reader = r
        try {
            cam.createCaptureSession(listOf(ps, r.surface), object : CameraCaptureSession.StateCallback() {
                override fun onConfigured(s: CameraCaptureSession) {
                    session = s
                    startPreview()
                }
                override fun onConfigureFailed(s: CameraCaptureSession) {
                    if (useRaw) {
                        useRaw = false
                        onUi { state.raw = false }
                        setStatus("A câmera não aceitou o RAW. Voltei pro modo normal.")
                        try { reader?.close() } catch (_: Exception) {}
                        createSession(cam)
                    } else if (useJpeg) {
                        useJpeg = false
                        showMode()
                        try { reader?.close() } catch (_: Exception) {}
                        createSession(cam)
                    } else setStatus("Falha ao configurar a câmera.")
                }
            }, camHandler)
        } catch (e: Exception) {
            setStatus("Erro: ${e.message}")
        }
    }

    private fun applyManual(b: CaptureRequest.Builder, expNs: Long, iso: Int) {
        b.set(CaptureRequest.CONTROL_MODE, CaptureRequest.CONTROL_MODE_AUTO)
        b.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_OFF)
        b.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_OFF)
        b.set(CaptureRequest.CONTROL_AWB_MODE, CaptureRequest.CONTROL_AWB_MODE_DAYLIGHT)
        b.set(CaptureRequest.LENS_FOCUS_DISTANCE, 0f) // 0 = infinito
        b.set(CaptureRequest.SENSOR_EXPOSURE_TIME, expNs)
        b.set(CaptureRequest.SENSOR_FRAME_DURATION, expNs)
        b.set(CaptureRequest.SENSOR_SENSITIVITY, iso)
    }

    private fun startPreview() {
        val s = session ?: return
        val cam = camera ?: return
        val ps = previewSurface ?: return
        try {
            val b = cam.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW)
            b.addTarget(ps)
            applyManual(b, minOf(250_000_000L, maxExposureNs), minOf(maxIso, 3200))
            s.setRepeatingRequest(b.build(), gainsCb, camHandler)
        } catch (e: Exception) {
            setStatus("Erro na prévia: ${e.message}")
        }
    }

    private fun closeCamera() {
        try { session?.close() } catch (_: Exception) {}
        try { camera?.close() } catch (_: Exception) {}
        try { reader?.close() } catch (_: Exception) {}
        session = null; camera = null; reader = null
    }

    // =====================================================================
    // Ações da tela
    override fun start() = begin(Mode.LIGHTS)

    override fun takeDarks() = begin(Mode.DARKS)

    override fun clearDarks() {
        masterDark = null
        state.darkInfo = null
        setStatus("Dark frames apagados.")
    }

    override fun stop() = stopInternal(restartPreview = true)

    override fun save() {
        worker.execute {
            val st = stacker
            if (st == null || st.stacked == 0) { setStatus("Ainda não tem nada pra salvar."); return@execute }
            val name = saveStack(st)
            if (name.isNotEmpty()) setStatus("Salvo em Imagens/AstroStack/$name")
        }
    }

    override fun toggleRaw() {
        if (rawInfo == null) { setStatus("Essa câmera não libera RAW. Em Investigar câmera tem o Achar o melhor modo, que testa as escondidas."); return }
        if (state.busy) return
        useRaw = !useRaw
        val on = useRaw
        state.raw = on
        masterDark = null // dark de um modo não serve pro outro
        state.darkInfo = null
        showMode()
        setStatus(if (on) "RAW ligado: direto do sensor, sem o filtro do celular. Demora um pouco mais por foto." else "RAW desligado.")
        camHandler.post {
            val cam = camera ?: return@post
            try { session?.close() } catch (_: Exception) {}
            session = null
            try { reader?.close() } catch (_: Exception) {}
            createSession(cam)
        }
    }

    override fun rerender() {
        val strength = state.strength
        val grad = state.removeGradient
        val red = state.redNebula
        worker.execute {
            val st = stacker ?: return@execute
            val out = st.render(2, strength, grad, red, state.starless) ?: return@execute
            val bmp = toBitmap(out)
            onUi { state.result = bmp }
        }
    }

    private fun begin(mode: Mode) {
        if (session == null) { setStatus("A câmera ainda não está pronta."); return }
        if (state.busy) return
        shotExpNs = (state.exposure * 1e9).toLong()
        shotIso = state.iso
        subs = maxOf(1, Math.round(state.exposure / maxOf(realMax, 0.01)).toInt())
        target = if (mode == Mode.DARKS) darkFrames else state.frames
        framesTaken = 0
        dithered = false
        warm = shotExpNs >= 1_000_000_000L
        running = true
        capMode = mode

        val dark = masterDark
        val darkOk = dark != null && dark.exposureNs == shotExpNs && dark.iso == shotIso
        worker.execute {
            if (mode == Mode.LIGHTS) { stacker = null; galleryStack = false }
            if (mode == Mode.DARKS) darkBuilder = null
        }

        val wait = if (mode == Mode.DARKS) 5 else 3
        state.total = target
        state.done = 0
        state.mode = Mode.COUNTDOWN
        state.countdown = wait
        if (mode == Mode.DARKS) {
            state.status = "Tampe a lente (dedo, fita ou tampa) e não deixe entrar luz."
        } else {
            state.stacked = 0
            state.stars = 0
            state.status = when {
                darkOk -> "Usando dark frames. Não encoste no celular!"
                dark != null -> "Os darks são de outra exposição/ISO e não vão ser usados. Não encoste no celular!"
                else -> "Não encoste no celular!"
            }
        }
        tick(wait, mode)
    }

    private fun tick(left: Int, mode: Mode) {
        if (!running) return
        if (left <= 0) {
            state.mode = mode
            camHandler.post {
                try { session?.stopRepeating() } catch (_: Exception) {}
                captureNext()
            }
            return
        }
        state.countdown = left
        ui.postDelayed({ tick(left - 1, mode) }, 1000)
    }

    private fun stopInternal(restartPreview: Boolean) {
        val was = running
        running = false
        galleryRun = false
        testing = false
        capMode = Mode.IDLE
        onUi {
            state.mode = Mode.IDLE
            if (was) state.status = "Parado. ${state.stacked} fotos empilhadas."
        }
        if (was && restartPreview) camHandler.post { startPreview() }
    }

    // =====================================================================
    // Sequência de fotos (thread da câmera)
    private fun captureNext() {
        if (!running) return
        if (summing) { startSumming(); return }
        if (framesTaken >= target) { finishSession(); return }

        // Dithering manual: a cada N fotos, pede pra mexer o celular de leve
        if (capMode == Mode.LIGHTS && state.dither && framesTaken > 0 &&
            framesTaken % ditherEvery == 0 && !dithered
        ) {
            dithered = true
            onUi {
                state.mode = Mode.DITHER
                state.status = "Dê um toquinho bem leve no celular (alguns milímetros)…"
            }
            try { tone?.startTone(ToneGenerator.TONE_PROP_BEEP, 200) } catch (_: Exception) {}
            camHandler.postDelayed({
                if (running) {
                    onUi { if (state.mode == Mode.DITHER) state.mode = Mode.LIGHTS }
                    captureNext()
                }
            }, 4000)
            return
        }
        dithered = false

        val cam = camera ?: return
        val s = session ?: return
        val r = reader ?: return
        try {
            val b = cam.createCaptureRequest(CameraDevice.TEMPLATE_STILL_CAPTURE)
            b.addTarget(r.surface)
            applyManual(b, shotExpNs, shotIso)
            // o empilhamento já tira o ruído; o filtro do celular apagaria estrela fraca
            if (useJpeg && !useRaw) b.set(CaptureRequest.JPEG_QUALITY, 100.toByte())
            else if (noNoiseReduction) b.set(CaptureRequest.NOISE_REDUCTION_MODE, CaptureRequest.NOISE_REDUCTION_MODE_OFF)
            shotAt = System.nanoTime()
            s.capture(b.build(), shotCb, camHandler)
            if (warm) { // a 1ª costuma sair com o tempo da prévia: serve só pra câmera ajustar
                setStatus("Preparando a câmera (${state.expLabel()})…")
                return
            }
            framesTaken++
            val n = framesTaken
            val kind = if (capMode == Mode.DARKS) "Dark" else "Foto"
            setStatus("$kind $n de $target (${state.expLabel()}, ISO $shotIso)…")
        } catch (e: Exception) {
            setStatus("Erro ao fotografar: ${e.message}")
            stopInternal(true)
        }
    }

    /** Câmera sem parar em exposições curtas; onImage vai somando. */
    private fun startSumming() {
        val cam = camera ?: return
        val s = session ?: return
        val r = reader ?: return
        try {
            val b = cam.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW)
            b.addTarget(r.surface)
            applyManual(b, (realMax * 1e9).toLong(), shotIso)
            if (noNoiseReduction) b.set(CaptureRequest.NOISE_REDUCTION_MODE, CaptureRequest.NOISE_REDUCTION_MODE_OFF)
            b.set(CaptureRequest.EDGE_MODE, CaptureRequest.EDGE_MODE_OFF)
            soma?.clear()
            skip = 8 // as primeiras ainda saem com o ajuste da prévia
            skipUntil = 0L
            stacking.set(false)
            s.setRepeatingRequest(b.build(), null, camHandler)
            setStatus("Começando… cada foto é a soma de $subs de ${"%.1f".format(realMax)} s.")
        } catch (e: Exception) {
            setStatus("Erro ao fotografar: ${e.message}")
            stopInternal(true)
        }
    }

    private fun sumImage(img: Image) {
        try {
            if (skip > 0) { skip--; return }
            if (System.nanoTime() < skipUntil || framesTaken >= target) return
            if (state.mode == Mode.DITHER) onUi { if (running) state.mode = capMode }
            val so = soma?.takeIf { it.w == img.width && it.h == img.height } ?: Soma(img.width, img.height).also { soma = it; somaLivre = null }
            if (so.n < subs * 2) { // se o empilhamento atrasar, segue somando mais um pouco
                val p = img.planes
                fun bytes(k: Int) = ByteArray(p[k].buffer.remaining()).also { p[k].buffer.get(it) }
                so.add(bytes(0), p[0].rowStride, p[0].pixelStride, bytes(1), p[1].rowStride, p[1].pixelStride, bytes(2), p[2].rowStride, p[2].pixelStride)
            }
            val kind = if (capMode == Mode.DARKS) "Dark" else "Foto"
            if (so.n % 2 == 0) setStatus("$kind ${framesTaken + 1} de $target: juntando luz ${"%.1f".format(so.n * realMax)} s de ${state.expLabel()} (ISO $shotIso)")
            if (so.n < subs || !stacking.compareAndSet(false, true)) return
        } finally { img.close() }
        // pedaço cheio: entrega pro empilhador e já começa outro
        val full = soma ?: return
        soma = somaLivre?.also { it.clear() } ?: Soma(full.w, full.h)
        somaLivre = null
        framesTaken++
        val k = framesTaken
        val mode = capMode
        if (mode == Mode.LIGHTS && state.dither && k % ditherEvery == 0 && k < target) {
            skipUntil = System.nanoTime() + 4_000_000_000L
            onUi { state.mode = Mode.DITHER; state.status = "Dê um toquinho bem leve no celular (alguns milímetros)…" }
            try { tone?.startTone(ToneGenerator.TONE_PROP_BEEP, 200) } catch (_: Exception) {}
        }
        worker.execute {
            try {
                val f = full.toFrame()
                camHandler.post { somaLivre = full }
                stackFrame(f, mode, k, k % 3 == 1 || k == target)
            } catch (e: Throwable) {
                setStatus("Erro no processamento: ${e.message}")
            }
            stacking.set(false)
            if (k >= target) camHandler.post { if (running) finishSession() }
        }
    }

    private fun stackFrame(frame: Frame, mode: Mode, k: Int, draw: Boolean) {
        if (mode == Mode.DARKS) {
            val db = darkBuilder ?: DarkBuilder(frame.w, frame.h, shotExpNs, shotIso).also { darkBuilder = it }
            db.add(frame)
            onUi { state.done = db.count }
            return
        }
        val st = stacker ?: run {
            val d = masterDark
            Stacker(frame.w, frame.h, if (d != null && d.exposureNs == shotExpNs && d.iso == shotIso) d else null).also { stacker = it }
        }
        val ok = st.add(frame)
        val bmp = if (draw) st.render(2, state.strength, state.removeGradient, state.redNebula, state.starless)?.let { toBitmap(it) } else null
        onUi {
            if (bmp != null) { state.result = bmp; if (k == 1) state.showResult = true }
            state.done = k
            state.stacked = st.stacked
            state.stars = st.lastStarCount
            state.rejectedPct = st.lastRejectedPct
            if (!ok) state.status = "Essa foto não alinhou e foi descartada (nuvem ou celular mexeu?)."
        }
    }

    private fun onImage(rd: ImageReader) {
        val img = try { rd.acquireNextImage() } catch (_: Exception) { null } ?: return
        if (!running) { img.close(); return }
        if (summing) { sumImage(img); return }
        if (warm) { warm = false; img.close(); captureNext(); return }
        val took = System.nanoTime() - shotAt
        val fake = shotExpNs >= 1_000_000_000L && took < shotExpNs * 0.7
        val mode = capMode
        val strength = state.strength
        val grad = state.removeGradient
        val red = state.redNebula
        worker.execute {
            try {
                val frame = try { toFrame(img) } finally { img.close() }
                if (mode == Mode.DARKS) {
                    val db = darkBuilder ?: DarkBuilder(frame.w, frame.h, shotExpNs, shotIso).also { darkBuilder = it }
                    db.add(frame)
                    val c = db.count
                    onUi { state.done = c }
                } else {
                    val st = stacker ?: run {
                        val d = masterDark
                        val use = if (d != null && d.exposureNs == shotExpNs && d.iso == shotIso) d else null
                        Stacker(frame.w, frame.h, use, gallery = useJpeg && !useRaw).also { stacker = it }
                    }
                    val ok = st.add(frame)
                    val bmp = st.render(2, strength, grad, red, state.starless)?.let { toBitmap(it) }
                    val stacked = st.stacked
                    val stars = st.lastStarCount
                    val rej = st.lastRejectedPct
                    onUi {
                        if (bmp != null) {
                            state.result = bmp
                            if (stacked == 1) state.showResult = true
                        }
                        state.done = framesTaken
                        state.stacked = stacked
                        state.stars = stars
                        state.rejectedPct = rej
                        if (fake) state.status = "Essa câmera mente: pedi ${"%.0f".format(shotExpNs / 1e9)} s e ela entregou em ${"%.1f".format(took / 1e9)} s.\nUse Fotografar com a câmera do celular."
                        else if (!ok) state.status = "Essa foto não alinhou e foi descartada (nuvem ou celular mexeu?)."
                    }
                }
            } catch (e: Throwable) {
                setStatus("Erro no processamento: ${e.message}")
            }
            camHandler.post { captureNext() }
        }
    }

    private fun finishSession() {
        val mode = capMode
        running = false
        capMode = Mode.IDLE
        startPreview()
        worker.execute {
            if (mode == Mode.DARKS) {
                val md = darkBuilder?.build()
                darkBuilder = null
                masterDark = md
                onUi {
                    state.mode = Mode.IDLE
                    if (md != null) {
                        state.darkInfo = "Darks: ${md.frames}x ${state.expLabel()} • ISO ${md.iso}"
                        state.status = "Dark frames prontos! Destampe a lente e toque no botão grande."
                    } else {
                        state.status = "Não consegui tirar os darks."
                    }
                }
            } else {
                val st = stacker
                if (st == null || st.stacked == 0) {
                    onUi {
                        state.mode = Mode.IDLE
                        state.status = "Nenhuma foto alinhou. Tente mais exposição ou ISO."
                    }
                    return@execute
                }
                val name = saveStack(st)
                val n = st.stacked
                val dk = if (st.usesDark) " com darks" else ""
                onUi {
                    state.mode = Mode.IDLE
                    state.status = "Pronto! $n fotos empilhadas$dk.\nSalvo em Imagens/AstroStack/$name"
                }
            }
        }
    }

    private fun saveStack(st: Stacker): String {
        val out = try { st.render(1, state.strength, state.removeGradient, state.redNebula, state.starless) }
            catch (_: OutOfMemoryError) { st.render(2, state.strength, state.removeGradient, state.redNebula, state.starless) } ?: return ""
        val bmp = toBitmap(out)
        val name = "AstroStack_" + SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date()) + ".jpg"
        return try {
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, name)
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AstroStack")
            }
            val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("sem acesso à galeria")
            contentResolver.openOutputStream(uri)?.use { bmp.compress(Bitmap.CompressFormat.JPEG, 95, it) }
            lastJpg = uri
            // guarda também a versão com o gás vermelho, pra comparar sem ter que juntar tudo de novo
            if (!state.redNebula) try {
                st.render(1, state.strength, state.removeGradient, true, state.starless)?.let { saveJpg(toBitmap(it), name.replace(".jpg", "_vermelho.jpg")) }
            } catch (_: Throwable) { /* a principal já foi salva */ }
            lastTif = null
            val note = saveTiff(st, name.replace(".jpg", ".tif"))
            onUi { state.hasFile = true }
            name + note
        } catch (e: Exception) {
            setStatus("Não deu pra salvar: ${e.message}")
            ""
        }
    }

    /** A pilha sem realce, em 16 bits, pra editar no computador (Siril, GIMP...). */
    private fun saveTiff(st: Stacker, name: String): String {
        return try {
            val v = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, name)
                put(MediaStore.Images.Media.MIME_TYPE, "image/tiff")
                put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AstroStack")
            }
            val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v) ?: throw IllegalStateException("sem acesso")
            contentResolver.openOutputStream(uri)?.use { o -> val b = java.io.BufferedOutputStream(o, 1 shl 16); st.writeTiff(b); b.flush() }
                ?: throw IllegalStateException("não abriu o arquivo")
            lastTif = uri
            " (e o .tif)"
        } catch (e: Throwable) { "\nO .tif não salvou: ${e.message ?: e.javaClass.simpleName}" }
    }

    private var lastJpg: android.net.Uri? = null
    private var lastTif: android.net.Uri? = null

    private fun saveJpg(bmp: Bitmap, name: String) {
        val v = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, name)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AstroStack")
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v) ?: return
        contentResolver.openOutputStream(uri)?.use { bmp.compress(Bitmap.CompressFormat.JPEG, 95, it) }
    }

    override fun share(tiff: Boolean) {
        val u = if (tiff) lastTif else lastJpg
        if (u == null) { android.widget.Toast.makeText(this, "Esse arquivo não foi salvo.", android.widget.Toast.LENGTH_SHORT).show(); return }
        // o TIFF vai como arquivo comum, senão alguns apps convertem em foto e estragam
        val i = android.content.Intent(android.content.Intent.ACTION_SEND).setType(if (tiff) "application/octet-stream" else "image/jpeg")
            .putExtra(android.content.Intent.EXTRA_STREAM, u).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
        try { startActivity(android.content.Intent.createChooser(i, "Enviar")) } catch (_: Exception) {}
    }

    // =====================================================================
    // Empilhar fotos tiradas pela câmera do próprio celular
    // =====================================================================
    override fun fromGallery() {
        if (state.busy) return
        setStatus("Escolha as fotos do MESMO pedaço do céu, tiradas em sequência (segure a primeira e marque as outras).")
        try { picker.launch(arrayOf("image/*")) } catch (e: Exception) { setStatus("Não abriu a galeria: ${e.message}") }
    }

    private fun nameOf(u: android.net.Uri): String = try {
        contentResolver.query(u, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
            if (c.moveToFirst()) c.getString(0) else null
        } ?: u.toString()
    } catch (_: Exception) { u.toString() }

    private fun stackGallery(uris: List<android.net.Uri>) {
        if (uris.isEmpty()) return
        if (uris.size < 2) { setStatus("Marque pelo menos 2 fotos."); return }
        galleryRun = true
        state.mode = Mode.LIGHTS
        state.total = uris.size
        state.done = 0
        state.stacked = 0
        state.stars = 0
        val strength = state.strength
        val grad = state.removeGradient
        val red = state.redNebula
        worker.execute {
            var bad = 0
            var other = 0
            try {
                stacker = null
                galleryStack = true
                val list = uris.sortedBy { nameOf(it) } // o nome tem a hora, então fica na ordem
                for ((k, u) in list.withIndex()) {
                    if (!galleryRun) break
                    setStatus("Juntando foto ${k + 1} de ${list.size}…")
                    val f = try { loadFrame(u) } catch (_: Exception) { null }
                    if (f == null) { other++; continue }
                    val st = stacker ?: Stacker(f.w, f.h, null, gallery = true).also { stacker = it }
                    if (f.w != st.w || f.h != st.h) other++
                    else if (!st.add(f)) bad++
                    val bmp = if (k % 3 == 0) st.render(2, strength, grad, red, state.starless)?.let { toBitmap(it) } else null
                    onUi {
                        if (bmp != null) { state.result = bmp; state.showResult = true }
                        state.done = k + 1
                        state.stacked = st.stacked
                        state.stars = st.lastStarCount
                    }
                }
                val st = stacker
                if (st == null || st.stacked < 2) {
                    setStatus("Não consegui alinhar essas fotos. Precisam ser do mesmo pedaço do céu, com o mesmo zoom.")
                } else {
                    val bmp = st.render(2, strength, grad, red, state.starless)?.let { toBitmap(it) }
                    onUi { if (bmp != null) state.result = bmp }
                    val name = saveStack(st)
                    onUi { state.hideUi = true }
                    setStatus("Pronto! ${st.stacked} de ${list.size} fotos empilhadas." +
                        (if (bad > 0) "\n$bad não alinharam." else "") +
                        (if (other > 0) "\n$other com tamanho diferente ou que não abriram." else "") +
                        (if (name.isNotEmpty()) "\nSalvo em Imagens/AstroStack/$name" else ""))
                }
            } catch (e: Throwable) {
                setStatus("Erro ao juntar: ${e.message ?: e.javaClass.simpleName}")
            }
            galleryRun = false
            onUi { state.mode = Mode.IDLE }
        }
    }

    private fun loadFrame(u: android.net.Uri): Frame = decodeFrame(android.graphics.ImageDecoder.createSource(contentResolver, u))

    private fun decodeFrame(src: android.graphics.ImageDecoder.Source): Frame {
        val bmp = android.graphics.ImageDecoder.decodeBitmap(src) { d, info, _ ->
            d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            val big = maxOf(info.size.width, info.size.height)
            if (big > 2100) d.setTargetSize((info.size.width * 2100L / big).toInt(), (info.size.height * 2100L / big).toInt())
        }
        val w = bmp.width
        val h = bmp.height
        val r = FloatArray(w * h)
        val g = FloatArray(w * h)
        val b = FloatArray(w * h)
        val lum = FloatArray(w * h)
        val line = IntArray(w)
        for (y in 0 until h) {
            bmp.getPixels(line, 0, w, 0, y, w, 1)
            for (x in 0 until w) {
                val i = y * w + x
                val p = line[x]
                r[i] = (p shr 16 and 255).toFloat(); g[i] = (p shr 8 and 255).toFloat(); b[i] = (p and 255).toFloat()
                lum[i] = 0.299f * r[i] + 0.587f * g[i] + 0.114f * b[i]
            }
        }
        bmp.recycle()
        return Frame(w, h, r, g, b, lum)
    }

    // =====================================================================
    // Conversões
    private fun toBitmap(img: RenderedImage): Bitmap {
        val raw = Bitmap.createBitmap(img.pixels, img.w, img.h, Bitmap.Config.ARGB_8888)
        if (galleryStack || sensorOrientation % 360 == 0) return raw
        val m = Matrix().apply { postRotate(sensorOrientation.toFloat()) }
        return Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true)
    }

    private fun toFrame(img: Image): Frame {
        val w = img.width
        val h = img.height
        val info = rawInfo
        if (img.format == ImageFormat.JPEG) {
            val bb = img.planes[0].buffer
            val bytes = ByteArray(bb.remaining()).also { bb.get(it) }
            return decodeFrame(android.graphics.ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes)))
        }
        if (img.format == ImageFormat.RAW_SENSOR && info != null) {
            val p = img.planes[0]
            return RawConv.toFrame(p.buffer, w, h, p.rowStride, info, gainR, gainB)
        }
        val yP = img.planes[0]
        val uP = img.planes[1]
        val vP = img.planes[2]
        val yArr = ByteArray(yP.buffer.remaining()).also { yP.buffer.get(it) }
        val uArr = ByteArray(uP.buffer.remaining()).also { uP.buffer.get(it) }
        val vArr = ByteArray(vP.buffer.remaining()).also { vP.buffer.get(it) }
        val yRow = yP.rowStride
        val yPix = yP.pixelStride
        val uRow = uP.rowStride
        val uPix = uP.pixelStride
        val vRow = vP.rowStride
        val vPix = vP.pixelStride
        val n = w * h
        val r = FloatArray(n)
        val g = FloatArray(n)
        val b = FloatArray(n)
        val lum = FloatArray(n)
        for (y in 0 until h) {
            val yo = y * yRow
            val uo = (y shr 1) * uRow
            val vo = (y shr 1) * vRow
            val row = y * w
            for (x in 0 until w) {
                val yy = (yArr[yo + x * yPix].toInt() and 0xFF).toFloat()
                val u = (uArr[uo + (x shr 1) * uPix].toInt() and 0xFF) - 128f
                val v = (vArr[vo + (x shr 1) * vPix].toInt() and 0xFF) - 128f
                val i = row + x
                r[i] = yy + 1.402f * v
                g[i] = yy - 0.344f * u - 0.714f * v
                b[i] = yy + 1.772f * u
                lum[i] = yy
            }
        }
        return Frame(w, h, r, g, b, lum)
    }
}
