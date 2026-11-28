import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { seed } from '../shared/seed.js'
import { kvGet, imgAll } from '../shared/idb.js'
import { blobUrls, pct } from '../shared/util.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)
export const isPreview = () => new URLSearchParams(location.search).has('preview')

async function loadSite() {
  if (isPreview()) {
    try {
      const draft = await kvGet('draft')
      if (draft) {
        const blobs = await imgAll(), map = blobUrls()
        for (const [name, b] of Object.entries(blobs)) map[name] = URL.createObjectURL(b)
        return { site: draft, preview: true }
      }
    } catch {}
  }
  try {
    const r = await fetch('./data/site.json?v=' + Date.now(), { cache: 'no-store' })
    if (r.ok) return { site: await r.json(), preview: false }
  } catch {}
  return { site: seed, preview: false }
}

export function SiteProvider({ children }) {
  const [state, setState] = useState(null)
  const [introDone, setIntroDone] = useState(false)
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('ba-saved') || '[]') } catch { return [] } })
  useEffect(() => { loadSite().then(setState) }, [])
  const toggleSaved = useCallback(id => setSaved(s => { const n = s.includes(id) ? s.filter(x => x !== id) : [...s, id]; try { localStorage.setItem('ba-saved', JSON.stringify(n)) } catch {} return n }), [])

  const value = useMemo(() => {
    if (!state) return null
    const site = state.site
    const products = site.products.filter(p => p.visible !== false).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    const cats = site.categories.filter(c => c.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0))
    const trending = products.filter(p => p.flags?.trending); const newest = products.filter(p => p.flags?.newArrival)
    return {
      site, preview: state.preview, products, cats,
      trending: trending.length ? trending : products.slice(0, 4),
      newArrivals: newest.length ? newest : products.slice(0, 8),
      offers: products.filter(p => pct(p.price, p.oldPrice) > 0).sort((a, b) => pct(b.price, b.oldPrice) - pct(a.price, a.oldPrice)),
      bySlug: s => products.find(p => p.slug === s),
      catBySlug: s => cats.find(c => c.slug === s),
      catName: slug => cats.find(c => c.slug === slug)?.name || slug,
      saved, toggleSaved, isSaved: id => saved.includes(id), introDone, setIntroDone,
    }
  }, [state, saved, introDone])
  if (!value) return <div style={{ position: 'fixed', inset: 0, background: '#0a0a0a' }} />
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
