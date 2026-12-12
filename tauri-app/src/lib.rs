use tauri::Manager;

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
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}