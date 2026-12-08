import { app, shell, BrowserWindow, ipcMain, dialog, safeStorage } from 'electron'
import { join, basename, extname } from 'path'
import fs from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { autoUpdater } from 'electron-updater'

const userDataPath = app.getPath('userData')
const dataFilePath = join(userDataPath, 'datos.json')
const vaultBasePath = join(userDataPath, 'StudyVault')
const icloudAuthPath = join(userDataPath, 'icloud-auth.json')
const autoIcsPath = join(userDataPath, 'Breath-and-Study.ics')

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

function getUniqueFilePath(destDir, originalName) {
  const ext = extname(originalName)
  const nameWithoutExt = basename(originalName, ext)
  let candidate = join(destDir, originalName)
  let counter = 1

  while (fs.existsSync(candidate)) {
    candidate = join(destDir, `${nameWithoutExt} (${counter})${ext}`)
    counter++
  }
  return candidate
}

/* ───────── Utilidades de Calendario (.ics y CalDAV) ───────── */
const MONTHS_ES = {
  ene: 0, enero: 0,
  feb: 1, febrero: 1,
  mar: 2, marzo: 2,
  abr: 3, abril: 3,
  may: 4, mayo: 4,
  jun: 5, junio: 5,
  jul: 6, julio: 6,
  ago: 7, agosto: 7,
  sep: 8, sept: 8, septiembre: 8,
  oct: 9, octubre: 9,
  nov: 10, noviembre: 10,
  dic: 11, diciembre: 11
}

function parseSpanishDate(raw) {
  const now = new Date()
  const fallback = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  if (!raw || typeof raw !== 'string') return fallback

  const clean = raw.trim().toLowerCase()

  // Formato ISO: 2026-12-09
  const iso = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))

  // Formato numérico: 9/12 o 09/12/2026
  const slash = clean.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?$/)
  if (slash) {
    const day = Number(slash[1])
    const month = Number(slash[2]) - 1
    let year = slash[3] ? Number(slash[3]) : now.getFullYear()
    if (year < 100) year += 2000
    if (!slash[3] && month < now.getMonth() - 1) year += 1
    return new Date(year, month, day)
  }

  // Formato texto español: "9 dic", "15 de enero"
  const text = clean.match(/(\d{1,2})\s*(?:de\s+)?([a-záéíóú]+)/)
  if (text && MONTHS_ES[text[2]] !== undefined) {
    const day = Number(text[1])
    const month = MONTHS_ES[text[2]]
    let year = now.getFullYear()
    if (month < now.getMonth() - 1) year += 1
    return new Date(year, month, day)
  }

  return fallback
}

function fmtIcsDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

function fmtIcsDateTime(date, hh, mm) {
  return `${fmtIcsDate(date)}T${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}00`
}

function escapeIcsText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function buildSingleTaskVevent(task, subjectName, stamp) {
  const dt = parseSpanishDate(task.d)
  const nextDay = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1)
  return [
    'BEGIN:VEVENT',
    `UID:breath-study-task-${task.id}@local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${fmtIcsDate(dt)}`,
    `DTEND;VALUE=DATE:${fmtIcsDate(nextDay)}`,
    `SUMMARY:${escapeIcsText(`[${subjectName}] ${task.t}`)}`,
    `DESCRIPTION:${escapeIcsText(`Asignatura: ${subjectName} · Breath and Study`)}`,
    'END:VEVENT'
  ].join('\r\n')
}

function buildIcsContent({ subjects = [], tasks = [], schedule = [], includeSchedule = true }) {
  const subjMap = Object.fromEntries(subjects.map((s) => [s.id, s.name]))
  const now = new Date()
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const events = []

  // 1. Tareas pendientes ("Por hacer")
  for (const t of tasks.filter((x) => !x.done)) {
    const sName = subjMap[t.s] || 'Estudio'
    events.push(buildSingleTaskVevent(t, sName, stamp))
  }

  // 2. Horario semanal (eventos recurrentes de lunes a viernes durante 16 semanas)
  if (includeSchedule && Array.isArray(schedule)) {
    const byDay = ['MO', 'TU', 'WE', 'TH', 'FR']
    const dayOfWeek = (now.getDay() + 6) % 7 // Lunes = 0
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek)

    for (const item of schedule) {
      const match = String(item.h || '').match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/)
      if (!match) continue
      const classDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + Number(item.d || 0))
      const title = item.n !== undefined ? item.n : subjMap[item.s] || 'Clase'
      const code = byDay[Number(item.d)] || 'MO'

      events.push(
        [
          'BEGIN:VEVENT',
          `UID:breath-study-class-${item.id}@local`,
          `DTSTAMP:${stamp}`,
          `DTSTART:${fmtIcsDateTime(classDate, match[1], match[2])}`,
          `DTEND:${fmtIcsDateTime(classDate, match[3], match[4])}`,
          `RRULE:FREQ=WEEKLY;COUNT=16;BYDAY=${code}`,
          `SUMMARY:${escapeIcsText(title)}`,
          item.r ? `LOCATION:${escapeIcsText(item.r)}` : null,
          'END:VEVENT'
        ]
          .filter(Boolean)
          .join('\r\n')
      )
    }
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Breath and Study//Calendario Local//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
    ''
  ].join('\r\n')
}

/* ───────── Cliente CalDAV para iCloud ───────── */
function saveIcloudCredentials(data) {
  const payload = {
    appleId: data.appleId,
    calendarUrl: data.calendarUrl,
    encrypted: safeStorage.isEncryptionAvailable(),
    secret: safeStorage.isEncryptionAvailable()
      ? safeStorage.encryptString(data.appPass).toString('base64')
      : Buffer.from(data.appPass, 'utf-8').toString('base64')
  }
  fs.writeFileSync(icloudAuthPath, JSON.stringify(payload, null, 2), 'utf-8')
}

function loadIcloudCredentials() {
  if (!fs.existsSync(icloudAuthPath)) return null
  const raw = JSON.parse(fs.readFileSync(icloudAuthPath, 'utf-8'))
  const buf = Buffer.from(raw.secret, 'base64')
  const appPass = raw.encrypted ? safeStorage.decryptString(buf) : buf.toString('utf-8')
  return { appleId: raw.appleId, appPass, calendarUrl: raw.calendarUrl }
}

async function discoverIcloudCalendar(appleId, appPass) {
  const auth = 'Basic ' + Buffer.from(`${appleId}:${appPass}`).toString('base64')
  const headers = {
    Authorization: auth,
    'Content-Type': 'application/xml; charset=utf-8',
    Depth: '0'
  }

  // 1. Obtener principal URL
  const res1 = await fetch('https://caldav.icloud.com/', {
    method: 'PROPFIND',
    headers,
    body: `<?xml version="1.0" encoding="utf-8" ?><D:propfind xmlns:D="DAV:"><D:prop><D:current-user-principal/></D:prop></D:propfind>`
  })
  if (res1.status === 401 || res1.status === 403) {
    throw new Error('Apple ID o contraseña de aplicación incorrectos.')
  }
  if (!res1.ok && res1.status !== 207) {
    throw new Error(`No se pudo conectar con iCloud (código ${res1.status}).`)
  }
  const xml1 = await res1.text()
  const principalMatch = xml1.match(/<(?:[a-zA-Z0-9_-]+:)?current-user-principal[\s\S]*?<(?:[a-zA-Z0-9_-]+:)?href[^>]*>([^<]+)<\/(?:[a-zA-Z0-9_-]+:)?href>/i)
  if (!principalMatch) throw new Error('No se encontró el perfil principal de iCloud.')
  const principalUrl = new URL(principalMatch[1].trim(), 'https://caldav.icloud.com').toString()

  // 2. Obtener calendar-home-set
  const res2 = await fetch(principalUrl, {
    method: 'PROPFIND',
    headers,
    body: `<?xml version="1.0" encoding="utf-8" ?><D:propfind xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav"><D:prop><C:calendar-home-set/></D:prop></D:propfind>`
  })
  const xml2 = await res2.text()
  const homeMatch = xml2.match(/<(?:[a-zA-Z0-9_-]+:)?calendar-home-set[\s\S]*?<(?:[a-zA-Z0-9_-]+:)?href[^>]*>([^<]+)<\/(?:[a-zA-Z0-9_-]+:)?href>/i)
  if (!homeMatch) throw new Error('No se encontró la carpeta de calendarios en iCloud.')
  const homeUrl = new URL(homeMatch[1].trim(), principalUrl).toString()

  // 3. Listar calendarios y elegir el primero compatible con eventos (VEVENT)
  const res3 = await fetch(homeUrl, {
    method: 'PROPFIND',
    headers: { ...headers, Depth: '1' },
    body: `<?xml version="1.0" encoding="utf-8" ?><D:propfind xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav"><D:prop><D:displayname/><D:resourcetype/><C:supported-calendar-component-set/></D:prop></D:propfind>`
  })
  const xml3 = await res3.text()
  const blocks = xml3.split(/<(?:[a-zA-Z0-9_-]+:)?response\b/i).slice(1)

  for (const block of blocks) {
    const isCal = /<(?:[a-zA-Z0-9_-]+:)?calendar\b/i.test(block)
    const isInboxOrOutbox = /schedule-(?:inbox|outbox)/i.test(block)
    const supportsEvent = /VEVENT/i.test(block)
    const hrefMatch = block.match(/<(?:[a-zA-Z0-9_-]+:)?href[^>]*>([^<]+)<\/(?:[a-zA-Z0-9_-]+:)?href>/i)

    if (isCal && !isInboxOrOutbox && supportsEvent && hrefMatch) {
      return new URL(hrefMatch[1].trim(), homeUrl).toString()
    }
  }

  throw new Error('No se encontró ningún calendario compatible con eventos en tu cuenta de iCloud.')
}

async function pushTasksToIcloud(creds, { subjects = [], tasks = [] }) {
  const auth = 'Basic ' + Buffer.from(`${creds.appleId}:${creds.appPass}`).toString('base64')
  const subjMap = Object.fromEntries(subjects.map((s) => [s.id, s.name]))
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const pending = tasks.filter((t) => !t.done)

  let synced = 0
  for (const t of pending) {
    const sName = subjMap[t.s] || 'Estudio'
    const vevent = buildSingleTaskVevent(t, sName, stamp)
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Breath and Study//CalDAV//ES',
      vevent,
      'END:VCALENDAR',
      ''
    ].join('\r\n')

    const eventUrl = `${creds.calendarUrl.replace(/\/$/, '')}/breath-study-task-${t.id}.ics`
    const res = await fetch(eventUrl, {
      method: 'PUT',
      headers: {
        Authorization: auth,
        'Content-Type': 'text/calendar; charset=utf-8'
      },
      body: ics
    })
    if (res.ok || res.status === 201 || res.status === 204) {
      synced++
    }
  }
  return synced
}

/* ───────── Ventana principal de Electron ───────── */
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 920,
    minHeight: 620,
    title: 'Breath and Study',
    icon,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}
function migrarDatosAnteriores() {
  try {
    const appDataDir = app.getPath('appData')
    const carpetaActual = app.getPath('userData')
    const datosActuales = join(carpetaActual, 'datos.json')

    if (fs.existsSync(datosActuales)) return

    const posiblesCarpetasAntiguas = ['estudio-sereno', 'Breath and Study']
    for (const nombreAntiguo of posiblesCarpetasAntiguas) {
      const carpetaAntigua = join(appDataDir, nombreAntiguo)
      const datosAntiguos = join(carpetaAntigua, 'datos.json')

      if (carpetaAntigua.toLowerCase() !== carpetaActual.toLowerCase() && fs.existsSync(datosAntiguos)) {
        fs.mkdirSync(carpetaActual, { recursive: true })
        fs.copyFileSync(datosAntiguos, datosActuales)

        const vaultAntiguo = join(carpetaAntigua, 'StudyVault')
        const vaultActual = join(carpetaActual, 'StudyVault')
        if (fs.existsSync(vaultAntiguo) && !fs.existsSync(vaultActual)) {
          fs.cpSync(vaultAntiguo, vaultActual, { recursive: true })
        }

        for (const archivo of fs.readdirSync(carpetaAntigua)) {
          if (archivo.endsWith('.ics') || (archivo.endsWith('.json') && archivo !== 'datos.json')) {
            const origen = join(carpetaAntigua, archivo)
            const destino = join(carpetaActual, archivo)
            if (fs.statSync(origen).isFile() && !fs.existsSync(destino)) {
              fs.copyFileSync(origen, destino)
            }
          }
        }
        break
      }
    }
  } catch (error) {
    console.error('Error migrando datos anteriores:', error)
  }
}
app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.breathandstudy.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ensureDir(vaultBasePath)

  // Persistencia local
  ipcMain.handle('data:load', () => {
    try {
      if (!fs.existsSync(dataFilePath)) return null
      const raw = fs.readFileSync(dataFilePath, 'utf-8')
      return JSON.parse(raw)
    } catch (err) {
      console.error('Error leyendo datos:', err)
      return null
    }
  })

  ipcMain.handle('data:save', (_, data) => {
    try {
      fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8')
      // Actualiza silenciosamente el archivo .ics local en segundo plano
      const icsContent = buildIcsContent({
        subjects: data.subjects,
        tasks: data.tasks,
        schedule: data.schedule,
        includeSchedule: true
      })
      fs.writeFileSync(autoIcsPath, icsContent, 'utf-8')
      return { ok: true }
    } catch (err) {
      console.error('Error guardando datos:', err)
      return { ok: false, error: err.message }
    }
  })

  // Bóveda de apuntes
  ipcMain.handle('vault:import', async (_, { subjectId, sourcePaths }) => {
    let pathsToCopy = sourcePaths || []

    if (pathsToCopy.length === 0) {
      const result = await dialog.showOpenDialog({
        title: 'Seleccionar apuntes para la asignatura',
        properties: ['openFile', 'multiSelections']
      })
      if (result.canceled) return []
      pathsToCopy = result.filePaths
    }

    const subjectDir = join(vaultBasePath, String(subjectId))
    ensureDir(subjectDir)

    const imported = []
    for (const src of pathsToCopy) {
      if (!src || !fs.existsSync(src)) continue
      const originalName = basename(src)
      const destPath = getUniqueFilePath(subjectDir, originalName)
      fs.copyFileSync(src, destPath)

      imported.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: originalName,
        path: destPath,
        addedAt: new Date().toISOString()
      })
    }

    return imported
  })

  ipcMain.handle('vault:open', async (_, filePath) => {
    if (!filePath || !fs.existsSync(filePath)) {
      return { ok: false, error: 'El archivo no se encuentra en la bóveda local.' }
    }
    const errMsg = await shell.openPath(filePath)
    return { ok: !errMsg, error: errMsg || null }
  })

  ipcMain.handle('vault:delete', (_, filePath) => {
    try {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
      return { ok: true }
    } catch (err) {
      if (err.code === 'EBUSY' || err.code === 'EPERM') {
        return { ok: false, reason: 'IN_USE' }
      }
      return { ok: false, error: err.message }
    }
  })

  // Calendarios: Exportar archivo .ics real
  ipcMain.handle('calendar:exportIcs', async (_, payload) => {
    const icsContent = buildIcsContent(payload)
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Guardar calendario (.ics)',
      defaultPath: join(app.getPath('desktop'), 'Breath-and-Study.ics'),
      filters: [{ name: 'Archivo de calendario iCalendar', extensions: ['ics'] }]
    })
    if (canceled || !filePath) return { ok: false, canceled: true }

    fs.writeFileSync(filePath, icsContent, 'utf-8')
    if (payload.openAfter) {
      await shell.openPath(filePath)
    }
    return { ok: true, filePath }
  })

  // Calendarios: Abrir tarea individual en Google Calendar
  ipcMain.handle('calendar:openGoogleTask', async (_, { task, subjectName }) => {
    const dt = parseSpanishDate(task.d)
    const nextDay = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1)
    const datesParam = `${fmtIcsDate(dt)}/${fmtIcsDate(nextDay)}`
    const url = new URL('https://calendar.google.com/calendar/render')
    url.searchParams.set('action', 'TEMPLATE')
    url.searchParams.set('text', `[${subjectName}] ${task.t}`)
    url.searchParams.set('dates', datesParam)
    url.searchParams.set('details', `Asignatura: ${subjectName}\nCreado desde Breath and Study`)
    await shell.openExternal(url.toString())
    return { ok: true }
  })

  // Calendarios: Preparar archivo .ics y abrir página de importación de Google Calendar
  ipcMain.handle('calendar:openGoogleImport', async (_, payload) => {
    const icsContent = buildIcsContent(payload)
    fs.writeFileSync(autoIcsPath, icsContent, 'utf-8')
    shell.showItemInFolder(autoIcsPath)
    await shell.openExternal('https://calendar.google.com/calendar/u/0/r/settings/export')
    return { ok: true }
  })

  // Calendarios: Vincular y sincronizar iCloud CalDAV
  ipcMain.handle('calendar:icloudLink', async (_, { appleId, appPass, data }) => {
    try {
      const calendarUrl = await discoverIcloudCalendar(appleId, appPass)
      saveIcloudCredentials({ appleId, appPass, calendarUrl })
      const count = await pushTasksToIcloud({ appleId, appPass, calendarUrl }, data || {})
      return { ok: true, count }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  })

  ipcMain.handle('calendar:icloudUnlink', () => {
    try {
      if (fs.existsSync(icloudAuthPath)) fs.unlinkSync(icloudAuthPath)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  })

  ipcMain.handle('calendar:icloudSync', async (_, data) => {
    try {
      const creds = loadIcloudCredentials()
      if (!creds) return { ok: false, error: 'iCloud no está vinculado.' }
      const count = await pushTasksToIcloud(creds, data || {})
      return { ok: true, count }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  })
  migrarDatosAnteriores()
  createWindow()
  if (!is.dev) {
  autoUpdater.checkForUpdatesAndNotify()
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})