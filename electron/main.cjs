// app-v2: windows shell; starts the backend, waits until ready, then shows the UI
const { app, BrowserWindow, Menu } = require('electron')
const { spawn } = require('node:child_process')
const net = require('node:net')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

let server = null
const PORT = 8080
const TITLE = '\u0627\u0644\u0628\u0627\u062D\u062B \u0627\u0644\u0622\u0644\u064A'
const LOADING = '\u062C\u0627\u0631\u064D \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u062E\u0627\u062F\u0645... \u0642\u062F \u064A\u0633\u062A\u063A\u0631\u0642 \u0647\u0630\u0627 \u062F\u0642\u064A\u0642\u0629'
const FAILED = '\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u062E\u0627\u062F\u0645. \u0627\u0641\u062A\u062D\u064A researcher-server.log \u0641\u064A \u0645\u062C\u0644\u062F TEMP'
const logFile = path.join(os.tmpdir(), 'researcher-server.log')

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
async function waitPort(ms) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (await portOpen()) return true
    await new Promise((r) => setTimeout(r, 1000))
  }
  return false
}
function startServer() {
  const dir = backendDir()
  const log = (m) => { try { fs.appendFileSync(logFile, m + '\n') } catch {} }
  try { fs.writeFileSync(logFile, '') } catch {}
  if (!dir) { log('backend folder not found'); return }
  const py = path.join(dir, 'venv', 'Scripts', 'python.exe')
  if (!fs.existsSync(py)) { log('python not found: ' + py); return }
  server = spawn(py, ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', String(PORT)], { cwd: dir, windowsHide: true, env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' } })
  server.stdout.on('data', (d) => log(String(d)))
  server.stderr.on('data', (d) => log(String(d)))
  server.on('error', (e) => log('spawn error: ' + e.message))
  server.on('exit', (c) => { log('server exited: ' + c); server = null })
}
const page = (msg) => 'data:text/html;charset=utf-8,' + encodeURIComponent(
  '<body dir="rtl" style="font-family:Segoe UI,Tahoma;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f3f4f6;color:#1f2937;font-size:22px">' + msg + '</body>')

async function openWindow() {
  const win = new BrowserWindow({ width: 1280, height: 860, title: TITLE, autoHideMenuBar: true })
  Menu.setApplicationMenu(null)
  await win.loadURL(page(LOADING))
  if (!(await portOpen())) startServer()
  const ok = await waitPort(180000)
  if (!ok) { await win.loadURL(page(FAILED)); return }
  win.webContents.once('did-finish-load', () => {
    win.webContents.executeJavaScript("try{localStorage.setItem('ai-researcher-server','http://127.0.0.1:" + PORT + "')}catch(e){}").catch(() => {})
  })
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}
app.whenReady().then(openWindow)
app.on('window-all-closed', () => { if (server) server.kill(); app.quit() })
app.on('before-quit', () => { if (server) server.kill() })

