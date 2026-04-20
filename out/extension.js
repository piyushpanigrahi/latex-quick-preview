"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
var panels = /* @__PURE__ */ new Map();
function activate(ctx) {
  const jsPath = path.join(ctx.extensionPath, "out", "webview.js");
  let webviewJs = "// webview.js not found";
  try {
    webviewJs = fs.readFileSync(jsPath, "utf8");
  } catch {
  }
  ctx.subscriptions.push(
    vscode.commands.registerCommand("latex-quick-preview.openPreview", (uri) => {
      let filePath;
      if (uri)
        filePath = uri.fsPath;
      else {
        const ed = vscode.window.activeTextEditor;
        if (ed?.document.fileName.endsWith(".tex"))
          filePath = ed.document.fileName;
      }
      if (!filePath) {
        vscode.window.showErrorMessage("No .tex file selected.");
        return;
      }
      const existing = panels.get(filePath);
      if (existing) {
        existing.reveal(vscode.ViewColumn.Beside);
        return;
      }
      const panel = vscode.window.createWebviewPanel("latexPreview", `Preview: ${path.basename(filePath)}`, vscode.ViewColumn.Beside, {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.file(path.dirname(filePath))]
      });
      panels.set(filePath, panel);
      panel.onDidDispose(() => panels.delete(filePath));
      const doc = vscode.workspace.textDocuments.find((d) => d.fileName === filePath);
      const source = doc ? doc.getText() : fs.readFileSync(filePath, "utf8");
      const texDir = path.dirname(filePath);
      const imageMap = buildImageMap(source, texDir, panel.webview);
      panel.webview.html = buildHtml(source, webviewJs, imageMap);
      const listener = vscode.workspace.onDidChangeTextDocument((e) => {
        if (e.document.fileName === filePath) {
          const newSource = e.document.getText();
          const newImageMap = buildImageMap(newSource, texDir, panel.webview);
          panel.webview.postMessage({ type: "update", source: newSource, imageMap: newImageMap });
        }
      });
      panel.onDidDispose(() => listener.dispose());
    })
  );
}
function buildImageMap(source, texDir, webview) {
  const map = {};
  const regex = /\\includegraphics(?:\[[^\]]*\])?\{([^}]+)\}/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    let imgPath = match[1];
    const extensions = ["", ".png", ".jpg", ".jpeg", ".pdf", ".eps", ".svg"];
    for (const ext of extensions) {
      const fullPath = path.resolve(texDir, imgPath + ext);
      if (fs.existsSync(fullPath)) {
        try {
          const uri = webview.asWebviewUri(vscode.Uri.file(fullPath));
          map[imgPath] = uri.toString();
        } catch {
        }
        break;
      }
    }
  }
  return map;
}
function deactivate() {
}
function buildHtml(source, webviewJs, imageMap) {
  const escaped = JSON.stringify(source);
  const imageMapJson = JSON.stringify(imageMap);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;1,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Spectral:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;600&family=Roboto:ital,wght@0,400;0,500;1,400&family=Open+Sans:ital,wght@0,400;0,600;1,400&family=Fira+Code:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap">
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/contrib/auto-render.min.js"></script>
<style>
:root{--bg:#1e1e1e;--fg:#d4d4d4;--accent:#569cd6;--border:#3c3c3c;--sidebar-w:220px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,serif;background:var(--bg);color:var(--fg)}
#sidebar{position:fixed;top:0;left:0;width:var(--sidebar-w);height:100vh;background:#181818;border-right:1px solid var(--border);display:flex;flex-direction:column;font:13px system-ui;z-index:200}
#sidebar-title{padding:12px 16px;font-weight:600;color:var(--accent);border-bottom:1px solid var(--border)}
#nav{flex:1;overflow-y:auto;padding:8px 0}
#nav ul{list-style:none}
#nav a{display:block;padding:5px 16px;color:var(--fg);text-decoration:none;border-left:2px solid transparent}
#nav a:hover{background:#252525}
#nav a.active{border-left-color:var(--accent);background:#252525;color:var(--accent)}
#nav .d1{padding-left:28px;font-size:12px}
#nav .d2{padding-left:40px;font-size:11px;opacity:0.7}
#nav-empty{padding:16px;color:#666;font-style:italic}
#resize-handle{position:fixed;top:0;left:var(--sidebar-w);width:6px;height:100vh;cursor:col-resize;background:transparent;z-index:300}
#resize-handle:hover,#resize-handle:active{background:var(--accent);opacity:0.5}
#main{margin-left:var(--sidebar-w);min-height:100vh}
#toolbar{position:sticky;top:0;z-index:100;background:#252526;padding:8px 16px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--border);font:12px system-ui;flex-wrap:wrap}
#toolbar label{opacity:0.6}
#toolbar select,#toolbar input{background:#3c3c3c;color:var(--fg);border:1px solid #555;border-radius:3px;padding:4px 8px}
#toolbar select{max-width:140px}
#status{margin-left:auto;opacity:0.5}
#content{max-width:800px;margin:0 auto;padding:32px 48px 80px;line-height:1.7;font-size:16px}
h1,h2,h3,h4{margin:1.4em 0 0.5em;font-family:inherit;scroll-margin-top:60px}
h2{font-size:1.5em;border-bottom:1px solid var(--border);padding-bottom:6px}
h3{font-size:1.2em}
p{margin:0.8em 0}
table{border-collapse:collapse;width:100%;margin:1em 0}
th,td{border:1px solid var(--border);padding:8px 12px}
th{background:#2a2a2a}
ul,ol{margin:0.8em 0;padding-left:1.8em}
code{background:#2d2d2d;padding:2px 6px;border-radius:3px;font-family:'Fira Code','JetBrains Mono',Consolas,monospace}
a{color:var(--accent)}
.title-block{text-align:center;margin-bottom:2em}
.title-block h1{border:none;margin:0}
.author{margin-top:0.5em;font-style:italic}
.date{margin-top:0.3em;color:#888}
.abstract{border-left:3px solid var(--accent);padding:12px 16px;margin:1.5em 0;background:#1a1a2e}
.env{border-left:3px solid var(--accent);padding:12px 16px;margin:1em 0;background:#1a2a1a}
.env-label{font-weight:bold}
.footnotes{margin-top:3em;padding-top:1.5em;border-top:1px solid var(--border);font-size:0.9em;color:#999}
.fnref a{color:var(--accent);font-weight:600}
.katex-display{overflow-x:auto;padding:8px 0}
.figure,.table-float{margin:1.5em 0;padding:16px;background:#1a1a1a;border:1px solid var(--border);border-radius:6px;text-align:center}
.figure img{max-width:100%;height:auto;border-radius:4px}
.figure-placeholder{background:#2a2a2a;padding:40px 20px;border-radius:4px;color:#888;font-style:italic;display:flex;align-items:center;justify-content:center;min-height:120px}
.figure-placeholder svg{margin-right:10px;opacity:0.5}
.caption{margin-top:12px;font-size:0.9em;color:#aaa}
.caption-label{font-weight:bold;color:var(--fg)}
body.light{--bg:#fff;--fg:#333;--border:#ddd}
body.light #sidebar{background:#f5f5f5}
body.light #toolbar{background:#f0f0f0}
body.light th{background:#f0f0f0}
body.light code{background:#f5f5f5}
body.light .figure,body.light .table-float{background:#f8f8f8}
body.light .figure-placeholder{background:#eee}
body.sepia{--bg:#f4ecd8;--fg:#5b4636;--border:#d4c4a8}
body.sepia #sidebar{background:#e8dcc8}
body.sepia #toolbar{background:#e8dcc8}
body.sepia .figure,body.sepia .table-float{background:#ebe0c8}
body.sepia .figure-placeholder{background:#ddd0b8}
</style>
</head>
<body>
<aside id="sidebar"><div id="sidebar-title">Outline</div><nav id="nav"><div id="nav-empty">No sections</div></nav></aside>
<div id="resize-handle"></div>
<div id="main">
<div id="toolbar">
<label>Theme</label><select id="theme"><option value="">Dark</option><option value="light">Light</option><option value="sepia">Sepia</option></select>
<label>Font</label><select id="font">
  <optgroup label="Serif">
    <option value="Georgia, serif">Georgia</option>
    <option value="'Times New Roman', Times, serif">Times New Roman</option>
    <option value="'Palatino Linotype', Palatino, 'Book Antiqua', serif">Palatino</option>
    <option value="'EB Garamond', Garamond, serif">Garamond</option>
    <option value="'Libre Baskerville', Baskerville, serif">Baskerville</option>
    <option value="'Crimson Pro', serif">Crimson Pro</option>
    <option value="'Source Serif 4', serif">Source Serif</option>
    <option value="'Merriweather', serif">Merriweather</option>
    <option value="'Lora', serif">Lora</option>
    <option value="'Spectral', serif">Spectral</option>
    <option value="'Playfair Display', serif">Playfair Display</option>
    <option value="Cambria, serif">Cambria</option>
  </optgroup>
  <optgroup label="Sans-Serif">
    <option value="system-ui, -apple-system, sans-serif">System UI</option>
    <option value="'Inter', sans-serif">Inter</option>
    <option value="'IBM Plex Sans', sans-serif">IBM Plex Sans</option>
    <option value="'Roboto', sans-serif">Roboto</option>
    <option value="'Open Sans', sans-serif">Open Sans</option>
    <option value="Arial, Helvetica, sans-serif">Arial</option>
    <option value="Verdana, Geneva, sans-serif">Verdana</option>
    <option value="'Trebuchet MS', sans-serif">Trebuchet MS</option>
  </optgroup>
  <optgroup label="Monospace">
    <option value="'Fira Code', monospace">Fira Code</option>
    <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
    <option value="Consolas, 'Courier New', monospace">Consolas</option>
    <option value="Monaco, 'Lucida Console', monospace">Monaco</option>
  </optgroup>
</select>
<label>Size</label><select id="size"><option value="14px">14</option><option value="15px">15</option><option value="16px" selected>16</option><option value="17px">17</option><option value="18px">18</option><option value="20px">20</option><option value="22px">22</option></select>
<label>Width</label><input id="width" type="text" value="800" style="width:50px">
<span id="status">ready</span>
</div>
<div id="content"></div>
</div>
<script>
var INITIAL_SOURCE = ${escaped};
var IMAGE_MAP = ${imageMapJson};
</script>
<script>${webviewJs}</script>
</body>
</html>`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
