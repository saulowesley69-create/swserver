package com.swgames.lumo.nativo.motor

import android.content.res.AssetManager
import android.graphics.*
import kotlin.math.cos
import kotlin.math.sin

// Carrega a arte (pixel art 32x32) e guarda as versões coloridas de cada mundo.
class Arte(private val am: AssetManager) {
    private val cache = HashMap<String, Bitmap>()
    fun img(n: String): Bitmap = cache.getOrPut(n) { am.open("arte/$n.png").use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inScaled = false; inPreferredConfig = Bitmap.Config.ARGB_8888 })!! } }
    fun peca(n: String) = img("pecas/$n")
    val fonte: Typeface = Typeface.createFromAsset(am, "fontes/pixel.ttf")
    private val MATIZ = intArrayOf(190, 135, 320, 45, 18, 275, 165, 222, 85, 0)
    fun matiz(mundo: Int) = MATIZ[mundo % 10]
    fun doMundo(n: String, mundo: Int): Bitmap = if (mundo == 0) peca(n) else cache.getOrPut("$n@$mundo") { pinta(peca(n), if (mundo == 9) ColorMatrix().apply { setSaturation(0f); postConcat(ColorMatrix(floatArrayOf(1.3f, 0f, 0f, 0f, 0f, 0f, 1.3f, 0f, 0f, 0f, 0f, 0f, 1.3f, 0f, 0f, 0f, 0f, 0f, 1f, 0f))) } else giraCor(MATIZ[mundo] - 190f)) }
    val botaoOn: Bitmap by lazy { pinta(peca("ai_button"), giraCor(125f)) }
    val brilho: Bitmap by lazy { val b = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888); Canvas(b).drawCircle(32f, 32f, 32f, Paint().apply { shader = RadialGradient(32f, 32f, 32f, 0xCC35E6FF.toInt(), 0x0035E6FF, Shader.TileMode.CLAMP) }); b }
    val brilhoRuim: Bitmap by lazy { val b = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888); Canvas(b).drawCircle(32f, 32f, 32f, Paint().apply { shader = RadialGradient(32f, 32f, 32f, 0xCCFF3C50.toInt(), 0x00FF3C50, Shader.TileMode.CLAMP) }); b }
    private fun pinta(o: Bitmap, m: ColorMatrix): Bitmap { val b = Bitmap.createBitmap(o.width, o.height, Bitmap.Config.ARGB_8888); Canvas(b).drawBitmap(o, 0f, 0f, Paint().apply { colorFilter = ColorMatrixColorFilter(m) }); return b }
    private fun giraCor(g: Float): ColorMatrix { val r = Math.toRadians(g.toDouble()); val c = cos(r).toFloat(); val s = sin(r).toFloat(); return ColorMatrix(floatArrayOf(
        .213f + c * .787f - s * .213f, .715f - c * .715f - s * .715f, .072f - c * .072f + s * .928f, 0f, 0f,
        .213f - c * .213f + s * .143f, .715f + c * .285f + s * .140f, .072f - c * .072f - s * .283f, 0f, 0f,
        .213f - c * .213f - s * .787f, .715f - c * .715f + s * .715f, .072f + c * .928f + s * .072f, 0f, 0f, 0f, 0f, 0f, 1f, 0f)) }
}
