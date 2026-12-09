/// Minimal Tauri v2 library entrypoint for LogoForge Studio.
/// Keeps the native shell strictly sandboxed with zero custom privileged commands.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running LogoForge Studio");
}
