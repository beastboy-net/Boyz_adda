import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import JSZip from 'jszip'
import { seed } from '../shared/seed.js'
import { kvGet, kvSet, imgPut, imgGet, imgAll, imgKeys, imgDel, clearAll } from '../shared/idb.js'
import { blobUrls, hashStr, slugify, uid } from '../shared/util.js'
import { checkAuth, makeAuth } from '../shared/sha.js'

const Ctx = createContext(null)
export const useDraft = () => useContext(Ctx)
export const toast = (msg, kind = 'ok') => window.dispatchEvent(new CustomEvent('ba-toast', { detail: { msg, kind } }))
let askResolve
export const ask = (message, okLabel = 'Delete') => new Promise(res => { askResolve = res; window.dispatchEvent(new CustomEvent('ba-ask', { detail: { message, okLabel } })) })
export const answerAsk = v => { askResolve && askResolve(v); askResolve = null }

const sig = s => hashStr(JSON.stringify(s, (k, v) => (k === 'updatedAt' ? 0 : v)))
export function refsOf(site) {
  const out = new Set()
  JSON.stringify(site, (k, v) => { if (typeof v === 'string' && v.startsWith('images/uploads/')) out.add(v); return v })
  return out
}
async function toBlob(file, max, q) {
  if (/svg|gif/.test(file.type)) return file
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(bmp, 0, 0, w, h)
  const b = await new Promise(r => c.toBlob(r, 'image/webp', q))
  if (b && b.type === 'image/webp') return b
  return await new Promise(r => c.toBlob(r, 'image/jpeg', q))
}
const ext = t => (t.includes('webp') ? 'webp' : t.includes('png') ? 'png' : t.includes('svg') ? 'svg' : t.includes('gif') ? 'gif' : 'jpg')

export async function login(pw) {
  let live = null
  try { live = await (await fetch('./auth.json?v=' + Date.now(), { cache: 'no-store' })).json() } catch {}
  const meta = (await kvGet('meta')) || {}
  return (await checkAuth(live, pw)) || (meta.authPending ? await checkAuth(meta.authPending, pw) : false)
}

export function DraftProvider({ children }) {
  const [site, setSite] = useState(null), [meta, setMeta] = useState({}), [ready, setReady] = useState(false), [tick, setTick] = useState(0)
  useEffect(() => {
    (async () => {
      let draft = await kvGet('draft'), m = (await kvGet('meta')) || {}
      if (!draft) {
        try { const r = await fetch('../data/site.json?v=' + Date.now(), { cache: 'no-store' }); draft = r.ok ? await r.json() : seed } catch { draft = seed }
        m = { pubHash: sig(draft), lastPublished: 0 }; await kvSet('draft', draft); await kvSet('meta', m)
      }
      const all = await imgAll(), map = blobUrls()
      for (const [k, b] of Object.entries(all)) map[k] = URL.createObjectURL(b)
      setSite(draft); setMeta(m); setReady(true)
    })()
  }, [])
  useEffect(() => { if (site) kvSet('draft', site) }, [site])
  const saveMeta = useCallback(async patch => { const n = { ...((await kvGet('meta')) || {}), ...patch }; await kvSet('meta', n); setMeta(n) }, [])
  const update = useCallback(fn => setSite(prev => { const next = structuredClone(prev); fn(next); next.updatedAt = Date.now(); return next }), [])

  const addImage = useCallback(async (file, { max = 1200, q = 0.82, name = 'img' } = {}) => {
    const blob = await toBlob(file, max, q)
    const fname = `images/uploads/${slugify(name).slice(0, 30)}-${uid()}.${ext(blob.type || file.type)}`
    await imgPut(fname, blob); blobUrls()[fname] = URL.createObjectURL(blob)
    setTick(t => t + 1); return fname
  }, [])

  const dirty = !!site && (sig(site) !== meta.pubHash || !!meta.authPending)
  const changeCount = useMemo(() => 0, [])

  const buildZip = useCallback(async (includeImages = true) => {
    const zip = new JSZip(), refs = [...refsOf(site)]
    zip.file('data/site.json', JSON.stringify(site, null, 2))
    let n = 0
    if (includeImages) for (const name of refs) { const b = await imgGet(name); if (b) { zip.file(name, b); n++ } }
    if (meta.authPending) zip.file('admin/auth.json', JSON.stringify(meta.authPending, null, 2))
    zip.file('READ-ME-UPLOAD.txt', `Boyzz Adda update package\nCreated: ${new Date().toLocaleString()}\n\nHow to publish (cPanel):\n1. File Manager > public_html\n2. Upload this zip, right-click it > Extract (overwrite when asked)\n3. Delete the zip. Refresh the website (Ctrl+F5).\n\nContents: data/site.json (all text, prices, products), ${n} new image(s) in images/uploads/${meta.authPending ? ', admin/auth.json (new admin password)' : ''}.\n`)
    return { blob: await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }), images: n }
  }, [site, meta])

  const markPublished = useCallback(async () => saveMeta({ pubHash: sig(site), lastPublished: Date.now(), authPending: null }), [site, saveMeta])

  const importZip = useCallback(async file => {
    const zip = await JSZip.loadAsync(file), sj = zip.file('data/site.json')
    if (!sj) throw new Error('This zip has no data/site.json')
    const data = JSON.parse(await sj.async('string'))
    const map = blobUrls()
    for (const name of Object.keys(zip.files)) if (name.startsWith('images/uploads/') && !zip.files[name].dir) { const b = await zip.files[name].async('blob'); await imgPut(name, b); map[name] = URL.createObjectURL(b) }
    setSite(data); await saveMeta({ pubHash: '' })
  }, [saveMeta])

  const resetDemo = useCallback(async () => { setSite(structuredClone(seed)); await saveMeta({ pubHash: '' }) }, [saveMeta])
  const discard = useCallback(async () => { await clearAll(); location.reload() }, [])
  const cleanImages = useCallback(async () => { const keep = refsOf(site); let n = 0; for (const k of await imgKeys()) if (!keep.has(k)) { await imgDel(k); n++ } return n }, [site])
  const setPassword = useCallback(async pw => saveMeta({ authPending: await makeAuth(pw) }), [saveMeta])

  if (!ready) return <div className="boot">Loading admin…</div>
  return <Ctx.Provider value={{ site, update, meta, dirty, addImage, buildZip, markPublished, importZip, resetDemo, discard, cleanImages, setPassword, tick }}>{children}</Ctx.Provider>
}

export function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
