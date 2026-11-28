import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useSite } from './SiteContext.jsx'
import { TLink, useGo } from './Nav.jsx'
import { ITruck, ISearch, IHeart, IMenu, IClose, IChev, IInsta, IYoutube, IWhats, IGhost, IArrow } from './Doodles.jsx'
import { waLink } from '../shared/util.js'

export function Logo({ className = '' }) { return <TLink to="/" className={'logo ' + className}>Boyzz <i>Adda.</i></TLink> }

export default function Header() {
  const { site, cats, saved } = useSite(), loc = useLocation(), go = useGo()
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [hide, setHide] = useState(false)
  useEffect(() => { setOpen(false) }, [loc.pathname])
  useEffect(() => {
    let last = 0
    const on = () => { const y = window.scrollY; setHide(y > 260 && y > last); last = y }
    window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [])
  const p = loc.pathname
  const L = [['/', 'Home'], ['/shop', 'Shop', true], ['/c/combo-offers', 'Combos'], ['/new', 'New Arrivals'], ['/offers', 'Offers'], ['/about', 'About'], ['/contact', 'Contact']]
  const active = to => (to === '/' ? p === '/' : to === '/shop' ? p === '/shop' || (p.startsWith('/c/') && !p.includes('combo')) : p === to || p.startsWith(to + '/'))
  const submit = e => { e.preventDefault(); if (q.trim()) { go('/search/' + encodeURIComponent(q.trim())); setQ('') } }
  return (
    <>
      <div className="topbar"><div className="wrap">
        <span>{site.announcement?.enabled && <><ITruck size={16} /> {site.announcement.text}</>}</span>
        <span className="tb-r"><TLink to="/faqs">Help</TLink><TLink to="/contact">Contact</TLink><TLink to="/saved">Saved ({saved.length})</TLink></span>
      </div></div>
      <header className={'nav' + (hide ? ' hide' : '')}><div className="wrap nav-in">
        <Logo />
        <nav className="nav-l" aria-label="Main">
          {L.map(([to, label, dd]) => (
            <div key={to} className={'nl' + (dd ? ' has-dd' : '')}>
              <TLink to={to} className={active(to) ? 'on' : ''}>{label}{dd && <IChev size={14} />}</TLink>
              {dd && <div className="dd">{cats.map(c => <TLink key={c.id} to={`/c/${c.slug}`}>{c.name}<small>{c.tagline}</small></TLink>)}<TLink to="/shop" className="dd-all">All products <IArrow size={14} /></TLink></div>}
            </div>
          ))}
        </nav>
        <form className="search" onSubmit={submit} role="search"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for style…" aria-label="Search" /><button aria-label="Search"><ISearch size={18} /></button></form>
        <TLink to="/saved" className="ic-btn" aria-label="Saved items"><IHeart size={22} />{saved.length > 0 && <b className="cnt">{saved.length}</b>}</TLink>
        <button type="button" className="ic-btn burger" aria-label="Menu" onClick={() => setOpen(o => !o)}>{open ? <IClose size={24} /> : <IMenu size={24} />}</button>
      </div></header>
      <div className={'mm' + (open ? ' open' : '')} aria-hidden={!open}>
        <form className="search" onSubmit={submit}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for style…" /><button aria-label="Search"><ISearch size={18} /></button></form>
        {[...L.filter(l => !l[2]), ...cats.map(c => [`/c/${c.slug}`, c.name])].filter((v, i, a) => a.findIndex(x => x[0] === v[0]) === i).map(([to, label], i) => <TLink key={to} to={to} style={{ '--i': i }} className="mm-l">{label}</TLink>)}
        <TLink to="/saved" className="mm-l" style={{ '--i': 14 }}>Saved ({saved.length})</TLink>
      </div>
    </>
  )
}

export function Footer() {
  const { site, cats } = useSite(), { contact: c = {}, social: s = {}, footer: f = {} } = site
  const soc = [[s.instagram, IInsta, 'Instagram'], [s.youtube, IYoutube, 'YouTube'], [s.whatsapp || (c.whatsapp ? waLink(c.whatsapp, 'Hi Boyzz Adda!') : ''), IWhats, 'WhatsApp'], [s.snapchat, IGhost, 'Snapchat']].filter(x => x[0])
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div><Logo /><p className="foot-b">{f.blurb}</p></div>
        <div><h4>Quick links</h4><ul className="fl2">{[['/', 'Home'], ['/shop', 'Shop'], ['/c/combo-offers', 'Combos'], ['/offers', 'Offers'], ['/new', 'New Arrivals'], ['/about', 'About Us'], ['/contact', 'Contact Us'], ['/faqs', 'FAQs']].map(([to, l]) => <li key={to}><TLink to={to}>{l}</TLink></li>)}</ul></div>
        <div><h4>Connect with us</h4><div className="soc">{soc.map(([href, Ic, label]) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} data-cursor="FOLLOW"><Ic size={22} /></a>)}</div>{c.phone && <p className="foot-c">{c.phone}<br />{c.email}</p>}</div>
        <div><h4>{f.subscribeText || 'Get drops first'}</h4><a className="btn sm" href={waLink(c.whatsapp, 'Hi Boyzz Adda! Please add me to the drop list.')} target="_blank" rel="noreferrer">{f.subscribeButton || 'Join on WhatsApp'} <IArrow size={16} /></a></div>
      </div>
      <div className="foot-word" aria-hidden="true" data-reveal="up">BOYZZ ADDA.</div>
      <div className="wrap foot-bot"><span>© {new Date().getFullYear()} {site.brand?.name || 'Boyzz Adda'}. All rights reserved.</span><span>{(site.pages || []).map(p => <TLink key={p.slug} to={`/page/${p.slug}`}>{p.title}</TLink>)}</span></div>
    </footer>
  )
}
