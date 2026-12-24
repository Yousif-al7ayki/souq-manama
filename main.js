// نسخة الويندوز من تاجر سوق المنامة
const { app, BrowserWindow, ipcMain, protocol, session } = require('electron'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, 'game'), ORIGIN = 'souq://game';
protocol.registerSchemesAsPrivileged([{ scheme: 'souq', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('bh.yousif.souqmanama');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png' };
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:";
let win = null;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
function create() {
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 900, minHeight: 560, show: false, backgroundColor: '#14523f', title: 'تاجر سوق المنامة', icon: path.join(__dirname, 'icon.png'), fullscreen: !process.env.SOUQ_WINDOW, autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: !app.isPackaged, backgroundThrottling: true, spellcheck: false } });
  win.removeMenu(); win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault()); win.webContents.on('will-attach-webview', e => e.preventDefault());
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.key === 'Enter' && i.alt))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.webContents.on('did-finish-load', () => send(state)); win.on('closed', () => win = null); win.loadURL(ORIGIN + '/index.html');
}
// ---------- التحديث التلقائي ----------
let state = { s: 'idle' }, up = null, timer = 0; const send = s => { state = s; win?.webContents.send('upd', s); };
function updates() {
  const cfg = path.join(process.resourcesPath || '', 'app-update.yml'); let on = app.isPackaged && fs.existsSync(cfg) && !/OWNER_NOT_SET/.test(fs.readFileSync(cfg, 'utf8')); if (!on) return send({ s: 'off' });
  up = require('electron-updater').autoUpdater; up.autoDownload = true; up.autoInstallOnAppQuit = true; up.allowDowngrade = false; up.logger = null; let v = '';
  up.on('checking-for-update', () => send({ s: 'check' })); up.on('update-not-available', () => send({ s: 'none' })); up.on('update-available', i => { v = i.version; send({ s: 'load', p: 0, v }); }); up.on('download-progress', p => send({ s: 'load', p: p.percent, v })); up.on('update-downloaded', i => send({ s: 'ready', v: i.version })); up.on('error', () => { if (state.s !== 'ready') send({ s: 'err' }); });
  check(); timer = setInterval(check, 60 * 60 * 1000);
}
const check = () => { if (up && !['load', 'ready', 'check'].includes(state.s)) up.checkForUpdates().catch(() => { }); };
const mine = e => e.senderFrame?.url.startsWith(ORIGIN + '/');
ipcMain.on('ver', e => { e.returnValue = app.getVersion(); }); ipcMain.on('check', e => mine(e) && check()); ipcMain.on('quit', e => mine(e) && app.quit()); ipcMain.on('install', e => { if (mine(e) && up && state.s === 'ready') { clearInterval(timer); up.quitAndInstall(true, true); } });
app.whenReady().then(() => {
  protocol.handle('souq', async r => { const u = new URL(r.url), f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname))); if (u.host !== 'game' || !f.startsWith(ROOT + path.sep)) return new Response('', { status: 404 }); try { return new Response(await fs.promises.readFile(f), { headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff' } }); } catch { return new Response('', { status: 404 }); } });
  const OK = ['pointerLock', 'fullscreen', 'clipboard-sanitized-write']; session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(OK.includes(p))); session.defaultSession.setPermissionCheckHandler((w, p) => OK.includes(p));
  create(); updates();
});
app.on('window-all-closed', () => app.quit());
