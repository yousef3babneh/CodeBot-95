# CodeBot 95

[Visit the website](https://yousef3babneh.github.io/CodeBot-95/) · [Play the game](https://yousef3babneh.github.io/CodeBot-95/game.html) · [Get the offline game](https://yousef3babneh.github.io/CodeBot-95/#worlds)

CodeBot 95 is a Windows code editor with a 90s desktop interface. The Arabic and English website lets you explore the editor, download the installer and try a coding puzzle in your browser.

In the game, program a robot to collect three coins and reach the flag. Plan a route, run your commands and watch the robot move through 24 levels across three worlds. Play online or download a single HTML file for offline play.

[Download v1.0.0 for Windows x64](https://github.com/yousef3babneh/CodeBot-95/releases/download/v1.0.0/CodeBot-95-Setup-x64.exe) · [Release notes and SHA-256](https://github.com/yousef3babneh/CodeBot-95/releases/tag/v1.0.0)

![CodeBot 95 desktop workspace](assets/workbench-en.png)

## Start coding

The Windows installer is unsigned. Before running it, compare the hash below with the checksum on the release page.

```powershell
Get-FileHash .\CodeBot-95-Setup-x64.exe -Algorithm SHA256
```

On first launch, open **Preview** to see the bundled Orbit project. Edit its files or use **Open folder** to switch to your own project. The desktop interface is in English and includes Monaco, a PowerShell terminal, project search and Git controls. Install Git and the runtimes your projects use separately.

| Shortcut | Action |
| --- | --- |
| Ctrl+O | Open a folder |
| Ctrl+N | Create a file |
| Ctrl+S | Save the current file |
| Ctrl+Shift+S | Save all files |
| Ctrl+Shift+F | Search the project |
| Ctrl+\ | Split the editor |

## Play the game

Open `index.html` in a browser for the homepage and practice area, or open `game.html` to play all 24 levels across three worlds. Choose Arabic or English, then write robot commands using CodeBot, Python, JavaScript or C++ syntax. The game interprets a small set of commands in each language.

For offline play, copy [CodeBot-95.html](offline/CodeBot-95.html) to your device and open it directly.

## Work on the website

Run `node tools/serve.cjs` from the repository root and visit [localhost](http://127.0.0.1:8080). After editing the game or homepage scripts, run `node tools/standalone.cjs` to regenerate the offline files.

## Build the desktop app

Use Windows x64, PowerShell 7.3 or newer, Node.js 22.12 or newer and npm. From the repository root, run the following commands.

```powershell
./studio/workbench/setup.ps1
npm --prefix studio/workbench start
```

Run `./studio/build.ps1` to build the installer and checksum in `downloads/`.

## License

CodeBot 95 is available under the [MIT License](LICENSE). The bundled fonts and Three.js retain their own licenses in [assets](assets/).
