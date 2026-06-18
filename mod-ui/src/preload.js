const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("cheatAPI", {
  getNatures: () => ipcRenderer.invoke("cheat:getNatures"),
  applyNature: (index) => ipcRenderer.invoke("cheat:applyNature", index),
});
