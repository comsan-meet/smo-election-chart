const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('smoAPI', {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  exportJSON: (data) => ipcRenderer.invoke('json:export', data),
  importJSON: () => ipcRenderer.invoke('json:import'),
  exportPNG: (options) => ipcRenderer.invoke('png:export', options),
  getExportPayload: () => ipcRenderer.invoke('export:getPayload')
});
