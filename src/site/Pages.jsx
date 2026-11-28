import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSite } from './SiteContext.jsx'
import { TLink } from './Nav.jsx'
import { Img, Title, ProductCard, Heart, usePageTitle, words } from './ui.jsx'
import { IArrow, IPhone, IMail, IPin, IClock, IWhats, ICopy, IInsta, IYoutube, Smiley } from './Doodles.jsx'
import { gsap, setupReveals, reduce } from './anim.js'
import { money, pct, waLink } from '../shared/util.js'

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const sizeSort = (a, b) => { const ia = SIZE_ORDER.indexOf(a), ib = SIZE_ORDER.indexOf(b); return ia > -1 && ib > -1 ? ia - ib : isNaN(a) || isNaN(b) ? String(a).localeCompare(b) : a - b }

/* shop / category / new / offers / saved / search: one page, six modes */
export function Collection({ mode }) {
  const { products, cats, newArrivals, offers, saved, catBySlug } = useSite()
  const { slug, q } = useParams()
  const root = useRef()
  const query = decodeURIComponent(q || '').toLowerCase()
  const cat = mode === 'cat' ? catBySlug(slug) : null
  let list = products, title = 'The Collection', sub = 'Everything in store right now'
  if (mode === 'cat') { list = products.filter(p => p.category === slug); title = cat?.name || 'Category'; sub = cat?.tagline || '' }
  if (mode === 'new') { list = newArrivals; title = 'New Arrivals'; sub = 'Be the first to own the latest drops' }
  if (mode === 'offers') { list = offers; title = 'Offers'; sub = 'Biggest price drops right now' }
  if (mode === 'saved') { list = products.filter(p => saved.includes(p.id)); title = 'Saved'; sub = 'Your hearts, kept in this browser' }
  if (mode === 'search') { list = products.filter(p => (p.name + ' ' + (p.tags || []).join(' ') + ' ' + p.category).toLowerCase().includes(query)); title = 'Search'; sub = `Results for "${decodeURIComponent(q || '')}"` }
  usePageTitle(title)

  const [sort, setSort] = useState(mode === 'offers' ? 'off' : 'new'), [size, setSize] = useState(''), [max, setMax] = useState(0)
  useEffect(() => { setSort(mode === 'offers' ? 'off' : 'new'); setSize(''); setMax(0) }, [mode, slug, q])
  const sizes = useMemo(() => [...new Set(list.flatMap(p => p.sizes || []))].sort(sizeSort), [list])
  const top = useMemo(() => Math.max(0, ...list.map(p => p.price)), [list])
  const shown = useMemo(() => {
    let l = list.filter(p => (!size || (p.sizes || []).includes(size)) && (!max || p.price <= max))
    const by = { new: (a, b) => b.createdAt - a.createdAt, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, off: (a, b) => pct(b.price, b.oldPrice) - pct(a.price, a.oldPrice) }
    return [...l].sort(by[sort])
  }, [list, size, max, sort])

  useEffect(() => setupReveals(root.current), [mode, slug])
  useEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => { gsap.from('.coll-grid > *', { y: 60, opacity: 0, scale: 0.95, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: 0.05 }) }, root)
    return () => ctx.revert()
  }, [shown.map(p => p.id).join(',')])
  useEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.from('.coll-h .ch2', { yPercent: 110, rotate: 8, duration: 0.8, ease: 'power4.out', stagger: 0.04, delay: 0.35 })
      gsap.to('.coll-giant', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.coll-hero', start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [mode, slug])

  return (
    <div ref={root}>
      <section className="coll-hero">
        <div className="coll-giant" aria-hidden="true">{title}</div>
        <div className="wrap">
          <p className="crumbs"><TLink to="/">Home</TLink> / <span>{title}</span></p>
          <h1 className="coll-h brush" aria-label={title}>{[...title].map((c, i) => <span className="chm" aria-hidden="true" key={i}><span className="ch2">{c === ' ' ? '\u00a0' : c}</span></span>)}</h1>
          <p className="coll-sub">{sub} <b>{shown.length}</b> {shown.length === 1 ? 'style' : 'styles'}</p>
        </div>
      </section>
      <div className="filters"><div className="wrap fl-in">
        {(mode === 'shop' || mode === 'cat') && <div className="chips"><TLink to="/shop" className={'chip' + (mode === 'shop' ? ' on' : '')}>All</TLink>{cats.map(c => <TLink key={c.id} to={`/c/${c.slug}`} className={'chip' + (slug === c.slug ? ' on' : '')}>{c.name}</TLink>)}</div>}
        <div className="fl-r">
          {sizes.length > 1 && <label>Size <select value={size} onChange={e => setSize(e.target.value)}><option value="">All</option>{sizes.map(s => <option key={s}>{s}</option>)}</select></label>}
          {list.length > 3 && <label className="rng">Max {max ? money(max) : 'any'} <input type="range" min={Math.max(0, Math.floor(top / 4))} max={top} step="50" value={max || top} onChange={e => setMax(+e.target.value >= top ? 0 : +e.target.value)} /></label>}
          <label>Sort <select value={sort} onChange={e => setSort(e.target.value)}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="off">Biggest discount</option></select></label>
        </div>
      </div></div>
      <section className="sec"><div className="wrap">
        {shown.length ? <div className="grid4 coll-grid">{shown.map(p => <ProductCard key={p.id} p={p} />)}</div> : (
          <div className="empty"><Smiley className="empty-i" /><h3 className="brush">Nothing here yet</h3><p>{mode === 'saved' ? 'Tap the heart on any product to save it here.' : 'Try another filter or browse the full collection.'}</p><TLink to="/shop" className="btn">Browse all <IArrow size={18} /></TLink></div>
        )}
      </div></section>
    </div>
  )
}

export function ProductPage() {
  const { slug } = useParams(), { bySlug, products, catName, site, isSaved, toggleSaved } = useSite()
  const p = bySlug(slug), root = useRef()
  const [idx, setIdx] = useState(0), [size, setSize] = useState(''), [color, setColor] = useState(''), [copied, setCopied] = useState(false), [zoom, setZoom] = useState(null)
  usePageTitle(p?.name)
  useEffect(() => { setIdx(0); setSize(''); setColor('') }, [slug])
  useEffect(() => setupReveals(root.current), [slug])
  useEffect(() => {
    if (reduce || !p) return
    const ctx = gsap.context(() => {
      gsap.from('.pp-main', { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'power4.inOut', delay: 0.3 })
      gsap.from('.pp-info > *', { y: 40, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, delay: 0.5 })
      gsap.from('.pp-thumbs button', { scale: 0.6, opacity: 0, duration: 0.5, stagger: 0.06, delay: 0.9, ease: 'back.out(2)' })
    }, root)
    return () => ctx.revert()
  }, [slug])
  if (!p) return <NotFound />
  const d = pct(p.price, p.oldPrice), c = site.contact || {}
  const related = [...products.filter(x => x.category === p.category && x.id !== p.id), ...products.filter(x => x.category !== p.category && x.id !== p.id)].slice(0, 4)
  const msg = `Hi ${site.brand?.name || 'Boyzz Adda'}! I'm interested in "${p.name}" (${money(p.price)})${size ? ', size ' + size : ''}${color ? ', colour ' + color : ''}. ${location.href}`
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch {} }
  const mv = e => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }) }
  return (
    <div ref={root}>
      <section className="pp"><div className="wrap">
        <p className="crumbs"><TLink to="/">Home</TLink> / <TLink to={`/c/${p.category}`}>{catName(p.category)}</TLink> / <span>{p.name}</span></p>
        <div className="pp-grid">
          <div className="pp-gal">
            <div className="pp-main" onPointerMove={e => e.pointerType === 'mouse' && mv(e)} onPointerLeave={() => setZoom(null)}>
              <Img src={p.images[idx] || p.images[0]} alt={p.name} eager style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: 'scale(1.7)' } : undefined} />
              {d > 0 && <span className="badge big">-{d}%</span>}
            </div>
            {p.images.length > 1 && <div className="pp-thumbs">{p.images.map((s, i) => <button key={i} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={'Photo ' + (i + 1)}><Img src={s} alt="" /></button>)}</div>}
          </div>
          <div className="pp-info">
            <TLink to={`/c/${p.category}`} className="eyebrow">{catName(p.category)}</TLink>
            <h1 className="pp-t">{p.name}</h1>
            <div className="pp-price"><strong>{money(p.price)}</strong>{p.oldPrice > p.price && <><s>{money(p.oldPrice)}</s><span className="badge">Save {money(p.oldPrice - p.price)}</span></>}</div>
            {p.desc && <p className="pp-desc">{p.desc}</p>}
            {p.sizes?.length > 0 && <div className="pp-opt"><b>Size{size && <em> · {size}</em>}</b><div>{p.sizes.map(s => <button key={s} className={'sz' + (size === s ? ' on' : '')} onClick={() => setSize(size === s ? '' : s)}>{s}</button>)}</div></div>}
            {p.colors?.length > 0 && <div className="pp-opt"><b>Colour{color && <em> · {color}</em>}</b><div>{p.colors.map(c => <button key={c.name} className={'sw2' + (color === c.name ? ' on' : '')} style={{ '--c': c.hex }} onClick={() => setColor(color === c.name ? '' : c.name)} aria-label={c.name} title={c.name} />)}</div></div>}
            <div className="pp-cta">
              <a className="btn big" href={waLink(c.whatsapp, msg)} target="_blank" rel="noreferrer"><IWhats size={20} /> Enquire on WhatsApp</a>
              <a className="btn ghost" href={'tel:' + String(c.phone || '').replace(/[^+\d]/g, '')}><IPhone size={18} /> Call</a>
              <button className={'btn ghost' + (isSaved(p.id) ? ' on' : '')} onClick={() => toggleSaved(p.id)}>{isSaved(p.id) ? 'Saved' : 'Save'}</button>
              <button className="btn ghost" onClick={copy}><ICopy size={18} /> {copied ? 'Copied!' : 'Share'}</button>
            </div>
            <p className="pp-note">This website is a showcase. Visit the store{c.address ? ` (${c.address})` : ''} or message us to buy this style.</p>
            {p.tags?.length > 0 && <div className="tags">{p.tags.map(t => <span key={t}>#{t}</span>)}</div>}
          </div>
        </div>
      </div></section>
      <section className="sec"><div className="wrap"><Title a="You may" b="also like" /><div className="grid4" data-stagger>{related.map(r => <ProductCard key={r.id} p={r} />)}</div></div></section>
    </div>
  )
}

export function About() {
  const { site } = useSite(), a = site.about || {}, root = useRef()
  usePageTitle('About')
  useEffect(() => setupReveals(root.current), [])
  return (
    <div ref={root}>
      <section className="coll-hero"><div className="coll-giant" aria-hidden="true">ABOUT</div><div className="wrap">
        <p className="crumbs"><TLink to="/">Home</TLink> / <span>About</span></p>
        <h1 className="about-t brush" data-title>{words(a.title || '')}</h1>
      </div></section>
      <section className="sec"><div className="wrap about-grid">
        <div className="about-img" data-reveal="left"><Img src={a.image || 'demo:combo:black:scribble'} alt="" /></div>
        <div>{(a.story || []).map((t, i) => <p key={i} className="about-p" data-reveal="up">{t}</p>)}<TLink to="/shop" className="btn big" data-reveal="up">See the collection <IArrow size={20} /></TLink></div>
      </div></section>
      <section className="sec"><div className="wrap"><Title a="What we" b="stand for" /><div className="vals" data-stagger>{(a.values || []).map((v, i) => <div className="val" key={i}><i>0{i + 1}</i><h3>{v.title}</h3><p>{v.text}</p></div>)}</div></div></section>
    </div>
  )
}

export function Contact() {
  const { site } = useSite(), c = site.contact || {}, s = site.social || {}, root = useRef(), [n, setN] = useState(''), [m, setM] = useState('')
  usePageTitle('Contact')
  useEffect(() => setupReveals(root.current), [])
  const send = e => { e.preventDefault(); window.open(waLink(c.whatsapp, `Hi ${site.brand?.name}! I'm ${n || 'a customer'}. ${m}`), '_blank') }
  const cards = [
    c.whatsapp && [IWhats, 'WhatsApp', 'Chat with us', waLink(c.whatsapp, 'Hi Boyzz Adda!')],
    c.phone && [IPhone, 'Call', c.phone, 'tel:' + c.phone.replace(/[^+\d]/g, '')],
    c.email && [IMail, 'Email', c.email, 'mailto:' + c.email],
    c.address && [IPin, 'Visit the store', c.address, c.map || 'https://www.google.com/maps/search/' + encodeURIComponent(c.address)],
    c.hours && [IClock, 'Open', c.hours, null],
    s.instagram && [IInsta, 'Instagram', 'Follow the drops', s.instagram],
    s.youtube && [IYoutube, 'YouTube', 'Watch lookbooks', s.youtube],
  ].filter(Boolean)
  return (
    <div ref={root}>
      <section className="coll-hero"><div className="coll-giant" aria-hidden="true">CONTACT</div><div className="wrap">
        <p className="crumbs"><TLink to="/">Home</TLink> / <span>Contact</span></p>
        <h1 className="about-t brush" data-title>{words("Let's talk fits.")}</h1>
      </div></section>
      <section className="sec"><div className="wrap contact-grid">
        <div className="cards" data-stagger>{cards.map(([Ic, t, v, href], i) => { const T = href ? 'a' : 'div'; return <T key={i} className="cc" {...(href ? { href, target: '_blank', rel: 'noreferrer', 'data-cursor': 'OPEN' } : {})}><Ic size={26} /><b>{t}</b><span>{v}</span></T> })}</div>
        <form className="cform" onSubmit={send} data-reveal="right"><h3 className="brush">Message us</h3><input placeholder="Your name" value={n} onChange={e => setN(e.target.value)} /><textarea rows="5" placeholder="What are you looking for?" value={m} onChange={e => setM(e.target.value)} required /><button className="btn big">Send on WhatsApp <IArrow size={18} /></button><small>Opens WhatsApp with your message ready to send.</small></form>
      </div></section>
    </div>
  )
}

export function Faqs() {
  const { site } = useSite(), [open, setOpen] = useState(0), root = useRef()
  usePageTitle('FAQs')
  useEffect(() => setupReveals(root.current), [])
  return (
    <div ref={root}>
      <section className="coll-hero"><div className="coll-giant" aria-hidden="true">FAQS</div><div className="wrap"><p className="crumbs"><TLink to="/">Home</TLink> / <span>FAQs</span></p><h1 className="about-t brush" data-title>{words('Got questions?')}</h1></div></section>
      <section className="sec"><div className="wrap faq" data-stagger>
        {(site.faqs || []).map((f, i) => <div key={i} className={'fq' + (open === i ? ' open' : '')}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span>{f.q}</span><i /></button><div className="fq-a"><div><p>{f.a}</p></div></div></div>)}
      </div></section>
    </div>
  )
}

export function StaticPage() {
  const { slug } = useParams(), { site } = useSite(), pg = (site.pages || []).find(p => p.slug === slug), root = useRef()
  usePageTitle(pg?.title)
  useEffect(() => setupReveals(root.current), [slug])
  if (!pg) return <NotFound />
  return <div ref={root}><section className="coll-hero"><div className="wrap"><p className="crumbs"><TLink to="/">Home</TLink> / <span>{pg.title}</span></p><h1 className="about-t brush">{pg.title}</h1></div></section><section className="sec"><div className="wrap legal">{pg.body.map((t, i) => <p key={i} data-reveal="up">{t}</p>)}</div></section></div>
}

export function NotFound() {
  usePageTitle('Not found')
  return <section className="sec"><div className="wrap empty"><Smiley className="empty-i" /><h1 className="brush">404</h1><p>This page took a day off.</p><TLink to="/" className="btn big">Back home <IArrow size={18} /></TLink></div></section>
}
