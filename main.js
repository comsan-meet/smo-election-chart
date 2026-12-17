const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let pendingExportPayload = null;

function getDataFilePath() {
  return path.join(app.getPath('userData'), 'smo-election-data.json');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: '#041226',
    title: 'แผนผังโครงสร้างทีมสมัครรับเลือกตั้ง สโมสรนักศึกษา',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Load saved org chart data
ipcMain.handle('data:load', async () => {
  try {
    const filePath = getDataFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return { ok: true, data: JSON.parse(raw), path: filePath };
    }
    return { ok: true, data: null, path: filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// Save org chart data
ipcMain.handle('data:save', async (_event, payload) => {
  try {
    const filePath = getDataFilePath();
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
    return { ok: true, path: filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// Export JSON backup
ipcMain.handle('json:export', async (_event, payload) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'สำรองข้อมูลแผนผัง (JSON)',
    defaultPath: `smo-election-backup-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  try {
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
    return { ok: true, filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// Import JSON backup
ipcMain.handle('json:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'นำเข้าข้อมูลแผนผัง (JSON)',
    properties: ['openFile'],
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  });
  if (canceled || !filePaths || !filePaths.length) return { ok: false, canceled: true };
  try {
    const raw = fs.readFileSync(filePaths[0], 'utf-8');
    const parsed = JSON.parse(raw);
    return { ok: true, data: parsed, filePath: filePaths[0] };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('export:getPayload', async () => {
  return pendingExportPayload;
});

// High-resolution PNG export using a dedicated hidden BrowserWindow at 1920x1080
ipcMain.handle('png:export', async (_event, { data, showAffiliationView = true, showCustomLinks = true, showPhotos = true, width = 1920, height = 1080 }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'บันทึกแผนผังเป็นรูปภาพ PNG ความละเอียดสูง',
    defaultPath: `แผนผังทีมเลือกตั้ง-สโมสรนักศึกษา-${new Date().toISOString().slice(0, 10)}.png`,
    filters: [{ name: 'PNG Image', extensions: ['png'] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };

  pendingExportPayload = { data, showAffiliationView, showCustomLinks, showPhotos };

  let exportWin = null;
  try {
    exportWin = new BrowserWindow({
      width,
      height,
      useContentSize: true,
      show: false,
      paintWhenInitiallyHidden: true,
      frame: false,
      transparent: false,
      backgroundColor: '#041226',
      enableLargerThanScreen: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        offscreen: true
      }
    });

    exportWin.setContentSize(width, height);
    exportWin.webContents.setZoomFactor(1);

    await exportWin.loadFile(path.join(__dirname, 'index.html'), {
      query: { export: '1' }
    });

    // Wait for export init + fonts + connectors
    const measured = await exportWin.webContents.executeJavaScript(`
      (async () => {
        if (window.__exportReady) await window.__exportReady;
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        if (typeof window.__redrawConnectors === 'function') {
          window.__redrawConnectors();
        }
        await new Promise(r => setTimeout(r, 250));
        const stage = document.getElementById('chart-stage');
        return {
          width: Math.ceil(Math.max(1920, stage.scrollWidth)),
          height: Math.ceil(Math.max(1080, stage.scrollHeight))
        };
      })();
    `);

    const finalW = Math.min(Math.max(measured.width, 1920), 3840);
    const finalH = Math.min(Math.max(measured.height, 1080), 2400);
    if (finalW !== width || finalH !== height) {
      exportWin.setContentSize(finalW, finalH);
      await exportWin.webContents.executeJavaScript(`
        (async () => {
          if (typeof window.__redrawConnectors === 'function') {
            window.__redrawConnectors();
          }
          await new Promise(r => setTimeout(r, 250));
        })();
      `);
    }

    const image = await exportWin.webContents.capturePage();

    fs.writeFileSync(filePath, image.toPNG());
    exportWin.close();
    exportWin = null;
    pendingExportPayload = null;
    return { ok: true, filePath, width: finalW, height: finalH };
  } catch (err) {
    if (exportWin) exportWin.close();
    pendingExportPayload = null;
    return { ok: false, error: err.message };
  }
});
