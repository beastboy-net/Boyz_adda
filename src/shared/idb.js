// Tiny IndexedDB wrapper for the admin: 'kv' (draft, meta) and 'img' (uploaded image blobs).
let dbp
const open = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('boyzz-adda-admin', 1)
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('img') }
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error)
}))
const tx = async (store, mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(store, mode), s = t.objectStore(store), q = fn(s); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error) }) }
export const kvGet = k => tx('kv', 'readonly', s => s.get(k))
export const kvSet = (k, v) => tx('kv', 'readwrite', s => s.put(v, k))
export const kvDel = k => tx('kv', 'readwrite', s => s.delete(k))
export const imgPut = (name, blob) => tx('img', 'readwrite', s => s.put(blob, name))
export const imgGet = name => tx('img', 'readonly', s => s.get(name))
export const imgDel = name => tx('img', 'readwrite', s => s.delete(name))
export const imgKeys = () => tx('img', 'readonly', s => s.getAllKeys())
export async function imgAll() { const keys = await imgKeys(); const out = {}; for (const k of keys) out[k] = await imgGet(k); return out }
export async function clearAll() { await tx('kv', 'readwrite', s => s.clear()); await tx('img', 'readwrite', s => s.clear()) }
