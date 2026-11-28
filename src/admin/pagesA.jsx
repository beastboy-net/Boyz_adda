import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDraft, ask, toast } from './store.jsx'
import { Card, Field, Input, Num, Area, Select, Toggle, ImagePicker } from './ui.jsx'
import { money, pct, slugify, uid, imgSrc } from '../shared/util.js'

const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '6', '7', '8', '9', '10', '11']
const open = path => window.open('../?preview=1#' + path, '_blank')

export function Dashboard() {
  const { site, dirty } = useDraft(), nav = useNavigate()
  const ps = site.products, vis = ps.filter(p => p.visible !== false)
  const stats = [['Products', ps.length, `${vis.length} visible`], ['Categories', site.categories.length, `${site.categories.filter(c => c.visible !== false).length} visible`], ['Trending', ps.filter(p => p.flags?.trending).length, 'on homepage'], ['New arrivals', ps.filter(p => p.flags?.newArrival).length, 'flagged new'], ['On offer', ps.filter(p => pct(p.price, p.oldPrice) > 0).length, 'with a discount']]
  return (
    <>
      <h1 className="pt">Dashboard</h1>
      {dirty && <div className="banner warn"><b>You have unpublished changes.</b> Visitors still see the old site until you publish.<button className="btn2" onClick={() => nav('/publish')}>Publish now</button></div>}
      <div className="stats2">{stats.map(([t, n, s]) => <div className="st" key={t}><b>{n}</b><span>{t}</span><small>{s}</small></div>)}</div>
      <div className="two">
        <Card title="Quick actions">
          <div className="qa"><Link className="btn2" to="/products/new">+ Add product</Link><Link className="btn2 ghost" to="/products">Manage products</Link><Link className="btn2 ghost" to="/homepage">Edit homepage</Link><button className="btn2 ghost" onClick={() => open('/')}>Preview site ↗</button></div>
        </Card>
        <Card title="How publishing works">
          <ol className="steps2"><li>Make your changes here. They are saved in this browser automatically.</li><li>Use <b>Preview site</b> to see exactly how visitors will see them.</li><li>Open <b>Publish</b> and download the update package.</li><li>Upload and extract it in cPanel File Manager (public_html). Done.</li></ol>
        </Card>
      </div>
      <Card title="Latest products" right={<Link className="lnk" to="/products">View all →</Link>}>
        <div className="mini">{[...ps].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6).map(p => <Link to={`/products/${p.id}`} key={p.id} className="mi"><img src={imgSrc(p.images[0])} alt="" /><b>{p.name}</b><span>{money(p.price)}</span></Link>)}</div>
      </Card>
    </>
  )
}

export function Products() {
  const { site, update } = useDraft(), nav = useNavigate()
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [flag, setFlag] = useState('')
  const catName = s => site.categories.find(c => c.slug === s)?.name || s
  const list = useMemo(() => site.products.filter(p => (!q || (p.name + p.slug).toLowerCase().includes(q.toLowerCase())) && (!cat || p.category === cat) && (!flag || (flag === 'trending' ? p.flags?.trending : flag === 'new' ? p.flags?.newArrival : flag === 'hidden' ? p.visible === false : pct(p.price, p.oldPrice) > 0))).sort((a, b) => b.createdAt - a.createdAt), [site.products, q, cat, flag])
  const del = async p => { if (await ask(`Delete "${p.name}"? This cannot be undone (until you reset or re-import).`)) { update(s => { s.products = s.products.filter(x => x.id !== p.id) }); toast('Product deleted') } }
  const dup = p => update(s => { const c = structuredClone(p); c.id = 'p' + uid(); c.name += ' (copy)'; c.slug = slugify(c.name) + '-' + uid().slice(0, 3); c.createdAt = Date.now(); s.products.unshift(c); toast('Duplicated') })
  const toggle = (p, k) => update(s => { const x = s.products.find(y => y.id === p.id); if (k === 'visible') x.visible = x.visible === false; else x.flags[k] = !x.flags[k] })
  return (
    <>
      <div className="phead"><h1 className="pt">Products <small>{list.length} of {site.products.length}</small></h1><button className="btn2" onClick={() => nav('/products/new')}>+ Add product</button></div>
      <div className="toolbar"><input placeholder="Search products…" value={q} onChange={e => setQ(e.target.value)} />
        <select value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{site.categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <select value={flag} onChange={e => setFlag(e.target.value)}><option value="">All</option><option value="trending">Trending</option><option value="new">New arrivals</option><option value="offer">On offer</option><option value="hidden">Hidden</option></select></div>
      <div className="tbl-w"><table className="tbl"><thead><tr><th /><th>Product</th><th>Category</th><th>Price</th><th>Flags</th><th>Visible</th><th /></tr></thead><tbody>
        {list.map(p => (
          <tr key={p.id} className={p.visible === false ? 'dim' : ''}>
            <td><img className="th" src={imgSrc(p.images[0])} alt="" /></td>
            <td><Link className="pn" to={`/products/${p.id}`}>{p.name}</Link><small>/{p.slug}</small></td>
            <td>{catName(p.category)}</td>
            <td><b>{money(p.price)}</b>{p.oldPrice > p.price && <><s>{money(p.oldPrice)}</s><em>-{pct(p.price, p.oldPrice)}%</em></>}</td>
            <td><button className={'chip2' + (p.flags?.trending ? ' on' : '')} onClick={() => toggle(p, 'trending')}>Trending</button><button className={'chip2' + (p.flags?.newArrival ? ' on' : '')} onClick={() => toggle(p, 'newArrival')}>New</button></td>
            <td><Toggle on={p.visible !== false} onChange={() => toggle(p, 'visible')} label="" /></td>
            <td className="act"><Link className="btn2 sm" to={`/products/${p.id}`}>Edit</Link><button className="btn2 sm ghost" onClick={() => dup(p)}>Copy</button><button className="btn2 sm danger" onClick={() => del(p)}>Delete</button></td>
          </tr>
        ))}
        {!list.length && <tr><td colSpan="7" className="emp">No products match. <Link to="/products/new">Add one</Link></td></tr>}
      </tbody></table></div>
    </>
  )
}

const blank = cat => ({ id: 'p' + uid(), slug: '', name: '', category: cat, price: '', oldPrice: '', desc: '', sizes: ['S', 'M', 'L', 'XL'], colors: [], images: [], tags: [], flags: { trending: false, newArrival: true }, badge: '', visible: true, createdAt: Date.now() })

export function ProductEditor() {
  const { id } = useParams(), { site, update, addImage } = useDraft(), nav = useNavigate()
  const isNew = id === 'new', existing = site.products.find(p => p.id === id)
  const [p, setP] = useState(() => (isNew ? blank(site.categories[0]?.slug || '') : structuredClone(existing)))
  const [slugEdited, setSlugEdited] = useState(!isNew), [err, setErr] = useState({}), [custom, setCustom] = useState(''), [tagText, setTagText] = useState('')
  if (!isNew && !existing) return <><h1 className="pt">Not found</h1><Link to="/products" className="btn2">Back to products</Link></>
  const set = (k, v) => setP(o => ({ ...o, [k]: v }))
  const setName = v => setP(o => ({ ...o, name: v, slug: slugEdited ? o.slug : slugify(v) }))
  const toggleSize = s => set('sizes', p.sizes.includes(s) ? p.sizes.filter(x => x !== s) : [...p.sizes, s])
  const addFiles = async files => { const names = []; for (const f of files) if (f.type.startsWith('image/')) names.push(await addImage(f, { max: 1200, name: p.name || 'product' })); if (names.length) set('images', [...p.images, ...names]) }
  const mvImg = (i, d) => { const a = [...p.images], j = i + d; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; set('images', a) }
  const d = pct(p.price, p.oldPrice)
  const save = () => {
    const e = {}
    if (!p.name.trim()) e.name = 'Name is required'
    if (!p.category) e.category = 'Choose a category'
    if (p.price === '' || p.price < 0) e.price = 'Enter the price'
    if (p.oldPrice !== '' && p.oldPrice && p.oldPrice <= p.price) e.oldPrice = 'Old price must be higher than the price (or leave empty)'
    setErr(e); if (Object.keys(e).length) { toast('Please fix the highlighted fields', 'err'); return }
    const out = { ...p, name: p.name.trim(), price: Number(p.price), oldPrice: Number(p.oldPrice) || 0 }
    let slug = slugify(out.slug || out.name); const taken = s => site.products.some(x => x.slug === s && x.id !== out.id); let n = 2, base = slug; while (taken(slug)) slug = base + '-' + n++
    out.slug = slug
    update(s => { const i = s.products.findIndex(x => x.id === out.id); if (i > -1) s.products[i] = out; else s.products.unshift(out) })
    toast(isNew ? 'Product added' : 'Product saved'); nav('/products')
  }
  return (
    <>
      <div className="phead"><h1 className="pt">{isNew ? 'Add product' : 'Edit product'}</h1><div className="qa"><Link className="btn2 ghost" to="/products">Cancel</Link><button className="btn2" onClick={save}>Save product</button></div></div>
      <div className="ed">
        <div className="ed-main">
          <Card title="Details">
            <div className="grid2">
              <Field label="Product name *" wide><Input value={p.name} onChange={setName} placeholder="e.g. Oversized Graphic Tee" className={err.name ? 'bad' : ''} />{err.name && <em className="er">{err.name}</em>}</Field>
              <Field label="Category *"><Select value={p.category} onChange={v => set('category', v)} options={site.categories.map(c => [c.slug, c.name])} /></Field>
              <Field label="Badge (optional)" hint="Small label like HOT or LIMITED"><Input value={p.badge} onChange={v => set('badge', v)} /></Field>
              <Field label="Price (₹) *"><Num value={p.price} onChange={v => set('price', v)} className={err.price ? 'bad' : ''} />{err.price && <em className="er">{err.price}</em>}</Field>
              <Field label="Old price (₹)" hint={d ? `Shows as -${d}% off` : 'Leave empty for no discount'}><Num value={p.oldPrice} onChange={v => set('oldPrice', v)} className={err.oldPrice ? 'bad' : ''} />{err.oldPrice && <em className="er">{err.oldPrice}</em>}</Field>
              <Field label="Description" wide><Area rows={4} value={p.desc} onChange={v => set('desc', v)} placeholder="Fabric, fit, how to style it…" /></Field>
              <Field label="Page link (slug)" hint="Used in the web address. Auto from the name."><Input value={p.slug} onChange={v => { setSlugEdited(true); set('slug', v) }} /></Field>
              <Field label="Tags" hint="Press Enter to add. Helps search."><div className="tagbox">{p.tags.map(t => <span key={t} className="tg2">{t}<button type="button" onClick={() => set('tags', p.tags.filter(x => x !== t))}>✕</button></span>)}<input value={tagText} placeholder="oversized, black…" onChange={e => setTagText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const t = tagText.trim().toLowerCase(); if (t && !p.tags.includes(t)) set('tags', [...p.tags, t]); setTagText('') } }} /></div></Field>
            </div>
          </Card>
          <Card title={`Photos (${p.images.length})`} right={<label className="btn2 sm">+ Upload photos<input type="file" accept="image/*" multiple hidden onChange={e => { addFiles([...e.target.files]); e.target.value = '' }} /></label>}>
            <div className="imgs" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles([...e.dataTransfer.files]) }}>
              {p.images.map((s, i) => <div className="im" key={s + i}><img src={imgSrc(s)} alt="" />{i === 0 && <span className="cov">COVER</span>}<div><button type="button" onClick={() => mvImg(i, -1)}>←</button><button type="button" onClick={() => mvImg(i, 1)}>→</button><button type="button" className="x" onClick={() => set('images', p.images.filter((_, j) => j !== i))}>✕</button></div></div>)}
              {!p.images.length && <p className="hint">No photos yet. Drag photos here or press Upload. The first photo is the cover. Until you add one, a placeholder is shown.</p>}
            </div>
          </Card>
          <Card title="Sizes & colours">
            <Field label="Sizes available" wide><div className="chips2">{[...new Set([...SIZE_PRESETS, ...p.sizes])].map(s => <button type="button" key={s} className={'chip2' + (p.sizes.includes(s) ? ' on' : '')} onClick={() => toggleSize(s)}>{s}</button>)}<span className="addsz"><input value={custom} placeholder="custom" onChange={e => setCustom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); const v = custom.trim(); if (v && !p.sizes.includes(v)) set('sizes', [...p.sizes, v]); setCustom('') } }} /></span></div></Field>
            <Field label="Colours" wide>
              <div className="cols">{p.colors.map((c, i) => <div className="col" key={i}><input type="color" value={c.hex} onChange={e => set('colors', p.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} /><input value={c.name} placeholder="Colour name" onChange={e => set('colors', p.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /><button type="button" className="x" onClick={() => set('colors', p.colors.filter((_, j) => j !== i))}>✕</button></div>)}
                <button type="button" className="btn2 ghost sm" onClick={() => set('colors', [...p.colors, { name: '', hex: '#111111' }])}>+ Add colour</button></div>
            </Field>
          </Card>
        </div>
        <aside className="ed-side">
          <Card title="Visibility">
            <Toggle on={p.visible !== false} onChange={v => set('visible', v)} label="Show on website" />
            <Toggle on={p.flags.trending} onChange={v => set('flags', { ...p.flags, trending: v })} label="Trending Now (homepage)" />
            <Toggle on={p.flags.newArrival} onChange={v => set('flags', { ...p.flags, newArrival: v })} label="New Arrival" />
          </Card>
          <Card title="Card preview">
            <div className="pv"><div className="pv-img"><img src={imgSrc(p.images[0] || 'demo:tee:black')} alt="" />{d > 0 && <span>-{d}%</span>}</div><b>{p.name || 'Product name'}</b><p><strong>{p.price !== '' ? money(p.price) : '₹0'}</strong>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</p></div>
          </Card>
          {!isNew && <button className="btn2 ghost full" onClick={() => open('/p/' + p.slug)}>Preview on site ↗</button>}
          <button className="btn2 full" onClick={save}>Save product</button>
        </aside>
      </div>
    </>
  )
}
