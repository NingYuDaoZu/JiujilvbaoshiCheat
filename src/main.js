const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { execFile } = require("child_process");

const HELPER = path.join(__dirname, "helper.ps1");

function runHelper(action, extraArgs) {
  return new Promise((resolve, reject) => {
    const args = [
      "-ExecutionPolicy", "Bypass",
      "-NoProfile",
      "-File", HELPER,
      "-Action", action,
      ...extraArgs
    ];
    execFile("powershell.exe", args, { timeout: 10000 }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error(stderr || err.message));
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch (e) {
        reject(new Error("Invalid helper output: " + stdout));
      }
    });
  });
}

// IPC handlers
ipcMain.handle("cheat:attach", async () => {
  return await runHelper("attach", []);
});

ipcMain.handle("cheat:readNature", async () => {
  return await runHelper("read", []);
});

ipcMain.handle("cheat:applyNature", async (_event, natureIndex, randomSeed) => {
  return await runHelper("write", [
    "-NatureIndex", String(natureIndex),
    "-RandomSeed", String(randomSeed)
  ]);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 560,
    height: 520,
    resizable: false,
    title: "\u7A76\u6781\u7EFF\u5B9D\u77F3 \u4FEE\u6539\u5668",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
