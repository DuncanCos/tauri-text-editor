use std::fs::File;
use std::io::Write;
use std::path::PathBuf;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn save(text: &str, file_path: &str) -> Result<String, String> {
    let path = PathBuf::from(file_path);

    eprintln!("{:?}", path);
    match File::create(&path) {
        Ok(mut file) => match file.write_all(text.as_bytes()) {
            Ok(_) => Ok(format!("Fichier sauvegardé dans {:?}", path)),
            Err(err) => {
                eprintln!("Erreur lors de la création du fichier : {}", err);
                Err(format!("Erreur lors de l'écriture du fichier : {}", err))
            }
        },

        Err(error) => {
            eprintln!("Erreur lors de la création du fichier : {}", error);
            Err(format!("Erreur lors de la création du fichier : {}", error))
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, save])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
