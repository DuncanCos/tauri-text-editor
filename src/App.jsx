import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog"; // <-- plugin pour ouvrir la boîte de dialogue
import "./App.css";
import { invoke } from "@tauri-apps/api/core";
import { open as openfs, BaseDirectory } from "@tauri-apps/plugin-fs";

function App() {
  const [selectedDir, setSelectedDir] = useState("");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("foo.txt");

  async function handleSelectFolder() {
    try {
      // Ouvre le sélecteur de dossier (pas de fichier)
      const folder = await open({
        directory: true,
        multiple: false,
        title: "Choisis un dossier",
      });

      if (folder) {
        setSelectedDir(folder);
        console.log("Dossier sélectionné:", folder);
      }
    } catch (err) {
      console.error("Erreur lors de la sélection du dossier:", err);
    }
  }

  const savingFile = () => {
    console.log(selectedDir);

    let filepath;
    if (fileName == "") {
      filepath = selectedDir;
    } else {
      filepath = selectedDir + "/" + fileName;
    }

    invoke("save", {
      text: text,
      filePath: filepath,
    })
      .then((message) => console.log(message))
      .catch((error) => console.log(error));
  };

  const readFile = async () => {
    try {
      // Ouvre le sélecteur de dossier (pas de fichier)
      const folder = await open({
        directory: false,
        multiple: false,
        title: "Choisis un dossier",
      });

      if (folder) {
        // setSelectedDir(folder);
        console.log(folder);
        setSelectedDir(folder);
        const file = await openfs(folder, {
          read: true,
          baseDir: BaseDirectory.AppData,
        });

        const stat = await file.stat();
        const buf = new Uint8Array(stat.size);
        await file.read(buf);
        const textContents = new TextDecoder().decode(buf);
        setText(textContents);
        setFileName("");
        console.log(textContents);
        await file.close();
      }
    } catch (err) {
      console.error("Erreur lors de la sélection du dossier:", err);
    }
  };

  return (
    <main className="container p-4">
      <h1 className="text-xl mb-4">Sélection de dossier</h1>
      <button onClick={readFile}>lecture fichier</button>

      <button
        onClick={handleSelectFolder}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Ouvrir le gestionnaire de fichiers
      </button>

      <input
        type="text"
        value={fileName}
        onChange={(e) => {
          setFileName(e.target.value);
        }}
      ></input>

      <input
        type="text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
        }}
      ></input>

      {selectedDir && (
        <div>
          <p className="mt-4">
            📁 <strong>Dossier sélectionné :</strong> {selectedDir}
          </p>
          <button onClick={savingFile}>save text</button>
          <button onClick={savingFile}>save sous text</button>
        </div>
      )}
    </main>
  );
}

export default App;
