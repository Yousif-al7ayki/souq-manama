const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', { version: ipcRenderer.sendSync('ver'), check: () => ipcRenderer.send('check'), install: () => ipcRenderer.send('install'), quit: () => ipcRenderer.send('quit'), on: f => { ipcRenderer.on('upd', (_, s) => f(s)); } });
