'use strict';
/* What the game may ask of the Mac. The same questions the phone app answers */
const { contextBridge, ipcRenderer: I } = require('electron'), c = I.sendSync('conf'), ask = (k, v) => I.sendSync('ask', k, v), tell = (k, v) => I.send('tell', k, v), str = s => typeof s === 'string' ? s : '';
const api = { save: s => tell('save', str(s)), load: () => ask('load'), copy: s => tell('copy', str(s)), paste: () => ask('paste'), ready: () => tell('ready'), info: () => ask('info'), check: () => tell('check'), restart: () => tell('restart'),
  netHost: () => tell('netHost'), netFind: () => tell('netFind'), netJoin: a => tell('netJoin', str(a)), netSend: s => tell('netSend', str(s)), netTake: () => ask('netTake'), netStop: () => tell('netStop') };
if (!c.phone) api.pc = true; // in phone view the game behaves as it does in the phone app
contextBridge.exposeInMainWorld('OathApp', api);
