import { contextBridge, ipcRenderer, webUtils } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  importFiles: (subjectId, fileList) => {
    const sourcePaths = fileList
      ? Array.from(fileList)
          .map((file) => webUtils.getPathForFile(file))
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