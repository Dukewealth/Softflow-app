// "Has this device already had a free trial?" marker that tries to survive a reinstall.
// Stores ONLY a first-run time and whether a trial ran, plus (Android) a SHA-256 hash of the device id. No personal data.
//   iOS:     Keychain (survives deleting the app) via capacitor-secure-storage-plugin, when installed.
//   Android: app storage is wiped on uninstall and Auto Backup is off (allowBackup=false), so this is best effort:
//            we keep a hash of ANDROID_ID (via @capacitor/device, when installed) for a future server lookup.
//   Web/PWA: localStorage plus IndexedDB, best effort (clearing site data removes it).
import { Capacitor } from '@capacitor/core'
const KEY = 'sf-trial-marker'
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('softflow:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('')
const idb = (mode, val) => new Promise(res => { try { const r = indexedDB.open('softflow-marker', 1); r.onupgradeneeded = () => r.result.createObjectStore('m')
  r.onsuccess = () => { const tx = r.result.transaction('m', mode), st = tx.objectStore('m'); const q = mode === 'readwrite' ? st.put(val, KEY) : st.get(KEY); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null) }; r.onerror = () => res(null) } catch { res(null) } })
const plugin = n => Capacitor.Plugins?.[n]
async function keychainGet() { try { return JSON.parse((await plugin('SecureStoragePlugin')?.get({ key: KEY }))?.value || 'null') } catch { return null } }
async function keychainSet(v) { try { await plugin('SecureStoragePlugin')?.set({ key: KEY, value: JSON.stringify(v) }) } catch {} }
const parse = s => { try { return JSON.parse(s) } catch { return null } }
const older = (...m) => m.filter(Boolean).sort((a, b) => a.first - b.first)[0] || null
export async function loadMarker(now = Date.now()) {
  const local = parse(localStorage.getItem(KEY)), db = await idb('readonly'), kc = Capacitor.getPlatform() === 'ios' ? await keychainGet() : null
  let m = older(local, db, kc) || { v: 1, first: now, trial: 0 }
  if (Capacitor.getPlatform() === 'android' && !m.device) { try { const id = (await plugin('Device')?.getId())?.identifier; if (id) m = { ...m, device: await sha256(id) } } catch {} }
  await saveMarker(m); return m
}
export async function saveMarker(m) { localStorage.setItem(KEY, JSON.stringify(m)); await idb('readwrite', m); if (Capacitor.getPlatform() === 'ios') await keychainSet(m) }
export const trialUsed = m => !!m?.trial
export const markTrial = async (m, now = Date.now()) => { const n = { ...m, trial: now }; await saveMarker(n); return n }
