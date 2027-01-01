'use strict';
const { contextBridge, ipcRenderer: I } = require('electron'); contextBridge.exposeInMainWorld('panel', { on: f => I.on('panel', (e, o) => f(o)), go: (k, v) => I.send('panel-go', k, v) });
