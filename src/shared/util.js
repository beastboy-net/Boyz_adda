import { demoUrl } from './demoArt.js'

export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN')
export const pct = (p, o) => (o && Number(o) > Number(p) ? Math.round(((o - p) / o) * 100) : 0)
export const uid = () => Math.random().toString(36).slice(2, 8)
export const slugify = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || uid()
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const hashStr = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) }
export const waLink = (num, text) => `https://wa.me/${String(num || '').replace(/\D/g, '')}?text=${encodeURIComponent(text || '')}`

// where the site root is, relative to the current page (admin lives one folder deeper)
export const rootPrefix = () => (/\/admin(\/|$)/.test(location.pathname) ? '../' : '')
// admin preview: uploaded-but-unpublished images live in the browser, name -> blob: url
export const blobUrls = () => (window.__baBlobs = window.__baBlobs || {})

export function imgSrc(path) {
  if (!path) return ''
  if (path.startsWith('demo:')) return demoUrl(path)
  if (/^(https?:|data:|blob:)/.test(path)) return path
  const b = blobUrls()[path]
  if (b) return b
  return rootPrefix() + path
}
