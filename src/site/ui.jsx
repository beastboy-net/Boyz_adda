import { useEffect, useRef, useState } from 'react'
import { useSite } from './SiteContext.jsx'
import { TLink } from './Nav.jsx'
import { imgSrc, money, pct } from '../shared/util.js'
import { gsap, tiltProps, velocityMarquee, reduce } from './anim.js'
import { IArrow, IHeart } from './Doodles.jsx'

export function Img({ src, alt = '', className, eager, fallback = 'demo:tee:black', ...rest }) {
  const [bad, setBad] = useState(false)
  return <img className={className} src={imgSrc(bad ? fallback : src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} {...rest} />
}

export const words = s => String(s).split(' ').filter(Boolean).map((w, i) => <span className="w" key={i}><span className="wi">{w}</span>{' '}</span>)
export function Title({ a, b, sub, right }) {
  return (
    <div className="sec-head">
      <div><h2 className="sec-t" data-title>{words(a)}<span className="lime">{words(b)}</span></h2>{sub && <p className="sec-sub" data-reveal>{sub}</p>}</div>
      <i className="sec-line" data-line />{right}
    </div>
  )
}

export function Marquee({ items, outline, base = 1, speed = 26 }) {
  const ref = useRef()
  useEffect(() => velocityMarquee(ref.current, base, speed), [])
  const row = items.map((t, i) => <span key={i}>{t}<em>✦</em></span>)
  return <div className={'mq' + (outline ? ' out' : '')} aria-hidden="true"><div className="mq-track" ref={ref}><div>{row}{row}</div><div>{row}{row}</div></div></div>
}

function burst(btn) {
  if (reduce) return
  const r = btn.getBoundingClientRect()
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('span'); s.className = 'burst'; s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px'; document.body.appendChild(s)
    const a = (i / 9) * Math.PI * 2
    gsap.to(s, { x: Math.cos(a) * 38, y: Math.sin(a) * 38, scale: 0, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => s.remove() })
  }
}
export function Heart({ id, className = '' }) {
  const { isSaved, toggleSaved } = useSite(); const on = isSaved(id)
  return <button type="button" className={'heart ' + className + (on ? ' on' : '')} aria-pressed={on} aria-label={on ? 'Remove from saved' : 'Save'} onClick={e => { e.preventDefault(); e.stopPropagation(); if (!on) burst(e.currentTarget); toggleSaved(id) }}><IHeart size={18} filled={on} /></button>
}

export function ProductCard({ p }) {
  const d = pct(p.price, p.oldPrice), tilt = tiltProps()
  return (
    <article className="pc">
      <div className="pc-in" data-cursor="VIEW" {...tilt}>
        <TLink to={`/p/${p.slug}`} className="pc-img"><Img src={p.images[0]} alt={p.name} /></TLink>
        {d > 0 && <span className="badge">-{d}%</span>}{p.badge && <span className="badge b2">{p.badge}</span>}
        <Heart id={p.id} />
        <TLink to={`/p/${p.slug}`} className="pc-body">
          <b className="pc-name">{p.name}</b>
          <span className="pc-price"><strong>{money(p.price)}</strong>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</span>
        </TLink>
      </div>
    </article>
  )
}

export function CategoryTile({ c }) {
  const tilt = tiltProps()
  return (
    <TLink to={`/c/${c.slug}`} className="cat" data-cursor="OPEN">
      <div className="cat-in" {...tilt}>
        <Img src={c.image} alt={c.name} />
        <div className="cat-l"><b>{c.name}</b><span>{c.tagline} <IArrow size={14} /></span></div>
      </div>
    </TLink>
  )
}

export function usePageTitle(t) { useEffect(() => { document.title = (t ? t + ' | ' : '') + 'Boyzz Adda' }, [t]) }
