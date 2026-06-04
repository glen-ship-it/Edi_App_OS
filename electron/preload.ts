import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  expandWidget: () => ipcRenderer.send('widget:expand'),
  collapseWidget: () => ipcRenderer.send('widget:collapse'),
  moveWindow: (x: number, y: number) => ipcRenderer.send('widget:move', { x, y }),
  getBounds: (): Promise<{ x: number; y: number; width: number; height: number }> =>
    ipcRenderer.invoke('widget:get-bounds'),
})
