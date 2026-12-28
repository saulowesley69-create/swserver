package com.swgames.lumo.nativo

import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager

class Principal : Activity() {
    private lateinit var jogo: Jogo
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        if (Build.VERSION.SDK_INT >= 28) window.attributes = window.attributes.apply { layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        jogo = Jogo(this, intent.getIntExtra("auto", 0), intent.getStringExtra("tela") ?: ""); setContentView(jogo); telaCheia()
        if (Build.VERSION.SDK_INT >= 33) onBackInvokedDispatcher.registerOnBackInvokedCallback(0) { voltar() }
    }
    private fun voltar() { if (!jogo.volta()) moveTaskToBack(true) }
    @Suppress("DEPRECATION") private fun telaCheia() {
        if (Build.VERSION.SDK_INT >= 30) { window.setDecorFitsSystemWindows(false); window.insetsController?.let { it.hide(WindowInsets.Type.systemBars()); it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE } }
        else window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
    }
    override fun onWindowFocusChanged(f: Boolean) { super.onWindowFocusChanged(f); if (f) telaCheia() }
    override fun onPause() { super.onPause(); jogo.pausa(true) }
    override fun onResume() { super.onResume(); jogo.pausa(false) }
    @Deprecated("Android 12 e anteriores") override fun onBackPressed() { voltar() }
}
