// Запускать ПОСЛЕ `tauri android init` (он создаёт src-tauri/gen/android).
// Делает MainActivity edge-to-edge и скрывает системные панели (полноэкранный режим). Идемпотентен.
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname));   // = amoore-chat/
const dir = path.join(ROOT, "src-tauri/gen/android/app/src/main/java/ru/amoore/chat");
const file = path.join(dir, "MainActivity.kt");
if (!fs.existsSync(dir)) { console.error("gen/android не найден: сначала `npm run android:init` в amoore-chat/"); process.exit(1); }
const code = `package ru.amoore.chat

import android.os.Bundle
import android.webkit.WebView
import android.app.AlertDialog
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  override fun onWebViewCreate(webView: WebView) {
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        if (webView.url?.contains("amoore-chat") == true) {
          webView.evaluateJavascript("!!(window.amooreBack && window.amooreBack())") { handled -> if (handled != "true") moveTaskToBack(true) }
        } else if (webView.canGoBack()) webView.goBack()
        else moveTaskToBack(true)
      }
    })
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    WindowCompat.setDecorFitsSystemWindows(window, false)
    val c = WindowInsetsControllerCompat(window, window.decorView)
    c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    c.hide(WindowInsetsCompat.Type.systemBars())
  }
}
`;
if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === code) console.log("MainActivity.kt уже пропатчен");
else { fs.writeFileSync(file, code); console.log("MainActivity.kt: edge-to-edge + immersive"); }
