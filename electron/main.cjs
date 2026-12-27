// app-v1 — نافذة ويندوز للباحث الآلي: تشغّل الخادم تلقائياً إن لم يكن يعمل، وتعرض الواجهة
const { app, BrowserWindow, Menu } = require('electron')
const { spawn } = require('node:child_process')
const net = require('node:net')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

let server = null
const PORT = 8080

function backendDir() {
  const list = [
    process.env.RESEARCH_BACKEND,
    path.join(__dirname, '..', '..', 'backend'),
    path.join(os.homedir(), 'Desktop', 'Research-AI-Project', 'backend'),
  ].filter(Boolean)
  return list.find((d) => fs.existsSync(path.join(d, 'main.py')))
}
const portOpen = () => new Promise((resolve) => {
  const s = net.connect(PORT, '127.0.0.1')
  s.on('connect', () => { s.destroy(); resolve(true) })
  s.on('error', () => resolve(false))
})
async function startServer() {
  if (await portOpen()) return
  const dir = backendDir()
  if (!dir) return
  const py = path.join(dir, 'venv', 'Scripts', 'python.exe')
  if (!fs.existsSync(py)) return
  // 0.0.0.0 كي يصل إليه هاتف أندرويد على نفس الشبكة
  server = spawn(py, ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', String(PORT)], { cwd: dir, windowsHide: true, stdio: 'ignore' })
  server.on('exit', () => { server = null })
}
function openWindow() {
  const win = new BrowserWindow({ width: 1280, height: 860, title: 'الباحث الآلي', autoHideMenuBar: true })
  Menu.setApplicationMenu(null)
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}
app.whenReady().then(async () => { await startServer(); openWindow() })
app.on('window-all-closed', () => { if (server) server.kill(); app.quit() })
app.on('before-quit', () => { if (server) server.kill() })
