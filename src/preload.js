const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("cheatAPI", {
  attach: () => ipcRenderer.invoke("cheat:attach"),
  readNature: () => ipcRenderer.invoke("cheat:readNature"),
  applyNature: (natureIndex, randomSeed) =>
    ipcRenderer.invoke("cheat:applyNature", natureIndex, randomSeed),
});
