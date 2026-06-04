"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const isDev = process.argv.includes('--dev') || !electron_1.app.isPackaged;
let mainWindow = null;
let tray = null;
const ICON_SIZE = 72;
const PANEL_WIDTH = 460;
const PANEL_HEIGHT = 640;
function createWindow() {
    const { workArea } = electron_1.screen.getPrimaryDisplay();
    mainWindow = new electron_1.BrowserWindow({
        width: ICON_SIZE,
        height: ICON_SIZE,
        x: workArea.x + workArea.width - ICON_SIZE - 24,
        y: workArea.y + workArea.height - ICON_SIZE - 24,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        skipTaskbar: true,
        hasShadow: false,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
    }
    else {
        mainWindow.loadFile(path_1.default.join(electron_1.app.getAppPath(), 'dist', 'index.html'));
    }
    // Keep on top even when other windows focus
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
}
function createTray() {
    // 16x16 gold dot as tray icon
    const iconDataURL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABmJLR0QA/wD/AP+gvaeTAAAAR0lEQVQ4jWNgGAWkAkYGBob/DAwM/6mggVFqACMDA8N/BgaG/1TVQKoGRqoBjAwMDP8ZGBj+U1UDqRoYqQYwMjAw/CcXAADTQQgLpG6tJgAAAABJRU5ErkJggg==';
    const icon = electron_1.nativeImage.createFromDataURL(iconDataURL);
    tray = new electron_1.Tray(icon);
    tray.setToolTip('PromptForge BETA');
    tray.setContextMenu(electron_1.Menu.buildFromTemplate([
        {
            label: 'Show PromptForge',
            click: () => {
                mainWindow?.show();
                mainWindow?.setAlwaysOnTop(true, 'screen-saver');
            },
        },
        { type: 'separator' },
        { label: 'Quit', click: () => electron_1.app.quit() },
    ]));
    tray.on('click', () => {
        if (mainWindow?.isVisible()) {
            mainWindow.hide();
        }
        else {
            mainWindow?.show();
            mainWindow?.setAlwaysOnTop(true, 'screen-saver');
        }
    });
}
electron_1.app.whenReady().then(() => {
    createWindow();
    createTray();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0)
            createWindow();
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
// ── IPC: expand to full panel ────────────────────────────────────────────────
electron_1.ipcMain.on('widget:expand', () => {
    if (!mainWindow)
        return;
    const { workArea } = electron_1.screen.getPrimaryDisplay();
    const { x, y } = mainWindow.getBounds();
    // Expand toward top-left so the icon corner stays anchored
    let newX = x - (PANEL_WIDTH - ICON_SIZE);
    let newY = y - (PANEL_HEIGHT - ICON_SIZE);
    // Clamp to work area
    newX = Math.max(workArea.x, Math.min(newX, workArea.x + workArea.width - PANEL_WIDTH));
    newY = Math.max(workArea.y, Math.min(newY, workArea.y + workArea.height - PANEL_HEIGHT));
    mainWindow.setResizable(true);
    mainWindow.setBounds({ x: Math.round(newX), y: Math.round(newY), width: PANEL_WIDTH, height: PANEL_HEIGHT }, true);
    mainWindow.setResizable(false);
});
// ── IPC: collapse back to icon ───────────────────────────────────────────────
electron_1.ipcMain.on('widget:collapse', () => {
    if (!mainWindow)
        return;
    const { x, y, width, height } = mainWindow.getBounds();
    // Collapse so the icon lands where the bottom-right corner was
    const newX = x + width - ICON_SIZE;
    const newY = y + height - ICON_SIZE;
    mainWindow.setResizable(true);
    mainWindow.setBounds({ x: Math.round(newX), y: Math.round(newY), width: ICON_SIZE, height: ICON_SIZE }, true);
    mainWindow.setResizable(false);
});
// ── IPC: drag reposition ─────────────────────────────────────────────────────
electron_1.ipcMain.on('widget:move', (_, { x, y }) => {
    mainWindow?.setPosition(Math.round(x), Math.round(y));
});
electron_1.ipcMain.handle('widget:get-bounds', () => mainWindow?.getBounds() ?? { x: 0, y: 0, width: ICON_SIZE, height: ICON_SIZE });
