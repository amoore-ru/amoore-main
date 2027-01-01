use tauri::{Url, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

// Внутри WebView: только сам сайт и локальная заставка.
fn internal(u: &Url) -> bool {
    u.scheme() == "tauri" || u.scheme() == "about" || matches!(u.host_str(), Some("chat.amoore.cc.cd" | "core.amoore.cc.cd" | "amoore.cc.cd" | "tauri.localhost"))
}

const INIT: &str = r#"
addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[target=_blank]');
  if (a) { e.preventDefault(); location.href = a.href; }
}, true);
let off;
addEventListener('offline', () => {
  off = document.createElement('div');
  off.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;display:grid;place-content:center;gap:16px;text-align:center';
  off.innerHTML = '<p>Нет подключения к сети</p><button style="min-height:44px;border-radius:99px;padding:0 24px">Повторить</button>';
  off.querySelector('button').onclick = () => location.reload();
  document.body.append(off);
});
addEventListener('online', () => { if (off) location.reload(); });
"#;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let handle = app.handle().clone();
            WebviewWindowBuilder::from_config(app.handle(), &app.config().app.windows[0])?
                .initialization_script(INIT)
                .on_navigation(move |u| {
                    if internal(u) { return true; }
                    let _ = handle.opener().open_url(u.as_str(), None::<&str>);
                    false
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("ошибка запуска amoore");
}
