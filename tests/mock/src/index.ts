import { join } from 'node:path'
import { app, BrowserWindow } from 'electron'
import { createEinf } from '../../../dist/index.cjs'
import { AppController } from './app.controller'

process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true'
const isDev = !app.isPackaged

// Run in the background so that local tests never steal focus from the active window
if (process.platform === 'darwin')
  app.setActivationPolicy('accessory')

async function createWindow() {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, './preload.js'),
    },
  })

  const URL = isDev
    ? process.env.DS_RENDERER_URL
    : `file://${join(app.getAppPath(), 'dist/render/index.html')}`
  if (!URL) {
    throw new Error('No renderer URL defined')
  }

  win.loadURL(URL)

  win.on('closed', () => {
    win.destroy()
  })

  return win
}

async function bootstrap() {
  try {
    await createEinf({
      window: createWindow,
      controllers: [AppController],
      injects: [{
        name: 'IS_DEV',
        inject: !app.isPackaged,
      }],
    })
  }
  catch (error) {
    console.error(error)
    app.quit()
  }
}

bootstrap()
