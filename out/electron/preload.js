"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    expandWidget: () => electron_1.ipcRenderer.send('widget:expand'),
    collapseWidget: () => electron_1.ipcRenderer.send('widget:collapse'),
    moveWindow: (x, y) => electron_1.ipcRenderer.send('widget:move', { x, y }),
    getBounds: () => electron_1.ipcRenderer.invoke('widget:get-bounds'),
});
