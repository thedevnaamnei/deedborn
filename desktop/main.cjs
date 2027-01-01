const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { app, BrowserWindow, net, protocol } = require('electron')

const scheme = 'deedborn'
const host = 'game'
const origin = `${scheme}://${host}`
const webRoot = path.join(__dirname, '..', 'dist-native')

protocol.registerSchemesAsPrivileged([{
  scheme,
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}])

function bundledFile(url) {
  const address = new URL(url)
  if (address.protocol !== `${scheme}:` || address.host !== host) return
  const pathname = decodeURIComponent(address.pathname)
  if (pathname.includes('\\') || pathname.includes('\0')) return
  const file = path.resolve(webRoot, '.' + (pathname === '/' ? '/index.html' : pathname))
  const relative = path.relative(webRoot, file)
  if (relative && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) return file
}

function serveGame(request) {
  let file
  try {
    file = bundledFile(request.url)
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!file || !['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 404 })
  return net.fetch(pathToFileURL(file).href, { method: request.method, headers: request.headers })
    .catch(() => new Response(null, { status: 404 }))
}

function openGame() {
  const window = new BrowserWindow({
    title: 'Deedborn',
    width: 1280,
    height: 800,
    minWidth: 640,
    minHeight: 360,
    backgroundColor: '#1e2820',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (!bundledFile(url)) event.preventDefault()
  })
  window.webContents.setWindowOpenHandler(({ url }) => {
    const file = bundledFile(url)
    if (file && /^LICENSE(-[\w-]+)?\.txt$/.test(path.basename(file))) {
      return { action: 'allow', overrideBrowserWindowOptions: {
        width: 760, height: 620, autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
      } }
    }
    return { action: 'deny' }
  })
  void window.loadURL(origin + '/')
}

app.whenReady().then(() => {
  protocol.handle(scheme, serveGame)
  openGame()
})

app.on('window-all-closed', () => app.quit())
