import { contextBridge, ipcRenderer, webUtils } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Electron 44: File.path ya no existe en el renderer. La ruta real se obtiene aquí.
const getPathForFile = (file) => {
  try {
    return webUtils.getPathForFile(file) || ''
  } catch {
    return ''
  }
}

const api = {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  getPathForFile,
  // items: null (abre el selector del sistema), array de rutas (string) o array/FileList de File
  importFiles: (subjectId, items) => {
    const sourcePaths = items
      ? Array.from(items)
          .map((item) => (typeof item === 'string' ? item : getPathForFile(item)))
          .filter(Boolean)
      : []
    return ipcRenderer.invoke('vault:import', { subjectId, sourcePaths })
  },
  openFile: (filePath) => ipcRenderer.invoke('vault:open', filePath),
  deleteFile: (filePath) => ipcRenderer.invoke('vault:delete', filePath),
  exportIcs: (payload) => ipcRenderer.invoke('calendar:exportIcs', payload),
  openGoogleTask: (payload) => ipcRenderer.invoke('calendar:openGoogleTask', payload),
  openGoogleImport: (payload) => ipcRenderer.invoke('calendar:openGoogleImport', payload),
  icloudLink: (payload) => ipcRenderer.invoke('calendar:icloudLink', payload),
  icloudUnlink: () => ipcRenderer.invoke('calendar:icloudUnlink'),
  icloudSync: (payload) => ipcRenderer.invoke('calendar:icloudSync', payload)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}