use tauri::Manager;
use tauri_plugin_updater::UpdaterExt;

/// URL сервера:
/// 1. під час збірки — змінна оточення AML_SERVER_URL (запікається в бінарник,
///    використовується в CI);
/// 2. під час запуску — змінна оточення AML_SERVER_URL;
/// 3. інакше — локальний сервер http://localhost:3000.
fn server_url() -> String {
    let from_env = std::env::var("AML_SERVER_URL").ok().filter(|s| !s.is_empty());
    option_env!("AML_SERVER_URL")
        .filter(|s| !s.is_empty())
        .or(from_env.as_deref())
        .unwrap_or("http://localhost:3000")
        .to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            let url = url::Url::parse(&server_url())
                .expect("AML_SERVER_URL: некоректний URL");

            // Вікно-заглушка з конфіга (placeholder) ховаємо, відкриваємо
            // справжнє вікно одразу на сервер. Пароль вводиться один раз
            // у формі входу вебвью.
            tauri::WebviewWindowBuilder::new(
                app,
                "main",
                tauri::WebviewUrl::External(url),
            )
                .title("AML + Crypto")
                .inner_size(1200.0, 800.0)
                .min_inner_size(800.0, 600.0)
                .build()?;

            if let Some(w) = app.webview_windows().get("placeholder") {
                let _ = w.close();
            }

            // Автооновлення: перевіряємо GitHub Releases при кожному
            // запуску; якщо є новіша версія — ставимо і перезавантажуємось.
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = auto_update(handle).await {
                    eprintln!("updater: {e}");
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

async fn auto_update(app: tauri::AppHandle) -> tauri_plugin_updater::Result<()> {
    if let Some(update) = app.updater()?.check().await? {
        update
            .download_and_install(
                |chunk_length, content_length| {
                    eprintln!("завантажено {chunk_length} з {content_length:?} байтів");
                },
                || eprintln!("завантаження завершено"),
            )
            .await?;
        app.restart();
    }
    Ok(())
}