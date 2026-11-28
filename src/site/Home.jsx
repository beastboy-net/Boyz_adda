import { useEffect, useLayoutEffect, useRef } from 'react'
import { useSite } from './SiteContext.jsx'
import { TLink } from './Nav.jsx'
import { Img, Title, Marquee, ProductCard, CategoryTile, usePageTitle } from './ui.jsx'
import { Crown, Smiley, Star, Squiggle, SpinBadge, IArrow } from './Doodles.jsx'
import { gsap, setupReveals, reduce, isTouch } from './anim.js'
import { imgSrc } from '../shared/util.js'

const Chars = ({ text }) => String(text).split(' ').map((w, i) => (
  <span className="wd" key={i}>{[...w].map((c, j) => <span className="chm" key={j}><span className="ch">{c}</span></span>)}{' '}</span>
))

export default function Home() {
  const { site, cats, trending, newArrivals, introDone } = useSite()
  const root = useRef(), tl = useRef()
  const h = site.hero, cb = site.combo, bn = site.banner
  usePageTitle('')

  /* hero: entrance timeline (waits for the intro) + scroll-linked parallax */
  useLayoutEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.set('.hero .ch', { yPercent: 130, rotate: 10 })
      gsap.set(['.hero .eyebrow', '.hero-sub', '.hero .btn', '.hero .strip', '.scroll-cue'], { opacity: 0, y: 30 })
      gsap.set('.poster', { y: 180, opacity: 0, scale: 0.8 })
      gsap.set('.sticker', { scale: 0, rotate: -40 })
      tl.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .to('.hero .eyebrow', { opacity: 1, y: 0, duration: 0.6 })
        .to('.hero .l1 .ch', { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: 'back.out(1.7)' }, 0.1)
        .to('.hero .l2 .ch', { yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.045, ease: 'back.out(1.7)' }, 0.35)
        .to('.poster', { y: 0, opacity: 1, scale: 1, duration: 1.1, stagger: 0.12, ease: 'back.out(1.3)' }, 0.4)
        .to('.sticker', { scale: 1, rotate: 0, duration: 0.7, stagger: 0.1, ease: 'back.out(2.5)' }, 0.9)
        .to(['.hero-sub', '.hero .btn', '.hero .strip', '.scroll-cue'], { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.8)
      const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero-giant', { xPercent: -16, ease: 'none', scrollTrigger: st })
      gsap.to('.posters', { yPercent: -14, ease: 'none', scrollTrigger: st })
      gsap.to('.hero-copy', { yPercent: 16, opacity: 0.15, ease: 'none', scrollTrigger: st })
      gsap.to('.hero-slash', { yPercent: 22, ease: 'none', scrollTrigger: st })
      gsap.utils.toArray('.hero .sticker').forEach((s, i) => gsap.to(s, { y: (i % 2 ? -1 : 1) * 130, rotate: (i % 2 ? 1 : -1) * 28, ease: 'none', scrollTrigger: st }))
    }, root)
    return () => ctx.revert()
  }, [])
  useEffect(() => { if ((introDone || reduce) && tl.current) tl.current.play() }, [introDone])

  /* hero: mouse parallax on the posters */
  useEffect(() => {
    if (isTouch || reduce) return
    const mv = e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5
      gsap.to('.poster-in', { x: (i, el) => -x * 46 * parseFloat(el.parentElement.dataset.depth), y: (i, el) => -y * 36 * parseFloat(el.parentElement.dataset.depth), rotateY: x * 8, rotateX: -y * 8, duration: 0.9, ease: 'power3.out', overwrite: 'auto' })
      gsap.to('.hero-giant', { x: x * 30, duration: 1.2, overwrite: 'auto' })
    }
    window.addEventListener('pointermove', mv); return () => window.removeEventListener('pointermove', mv)
  }, [])

  /* statement: words light up while you scroll */
  useEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.sw', { color: '#2d2d2d' }, { color: (i, el) => (el.classList.contains('hl') ? '#b6eb25' : '#ffffff'), stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.stmt', start: 'top 78%', end: 'bottom 52%', scrub: true } })
      gsap.fromTo('.stmt-star', { rotate: -30, scale: 0.6 }, { rotate: 150, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.stmt', start: 'top bottom', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  /* new arrivals: pinned horizontal scroll on desktop */
  useEffect(() => {
    if (reduce) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      const track = root.current.querySelector('.hs-track'), pin = root.current.querySelector('.hs-pin')
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 90)
      if (dist() < 20) return
      root.current.querySelector('.hs').classList.add('pinned')
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, onUpdate: s => gsap.set('.hs-prog i', { scaleX: s.progress }) } })
      return () => root.current && root.current.querySelector('.hs')?.classList.remove('pinned')
    })
    return () => mm.revert()
  }, [newArrivals.length])

  useEffect(() => setupReveals(root.current), [])

  const stmt = String(site.statement || '').split(' ')
  return (
    <div ref={root}>
      <section className="hero">
        <div className="hero-bg" style={h.background ? { backgroundImage: `url(${imgSrc(h.background)})` } : undefined} />
        <div className="hero-giant" aria-hidden="true">BOYZZ</div><div className="hero-slash" />
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="eyebrow">{h.eyebrow}</span>
            <h1 className="h1" aria-label={`${h.line1} ${h.line2}`}><span className="l1 brush" aria-hidden="true"><Chars text={h.line1} /></span><span className="l2 brush" aria-hidden="true"><Chars text={h.line2} /></span></h1>
            <Crown className="sticker crown" />
            <p className="hero-sub">{h.sub}</p>
            <TLink to={h.cta?.link || '/shop'} className="btn big">{h.cta?.label || 'Shop now'} <IArrow size={20} /></TLink>
            <div className="strip"><span>{h.strip?.[0]}</span><i /><span>{h.strip?.[1]}</span></div>
          </div>
          <div className="posters">
            {(h.posters || []).slice(0, 3).map((src, i) => (
              <div className={'poster p' + (i + 1)} data-depth={[0.6, 1, 0.8][i]} key={i}><div className="poster-in"><div className="poster-card"><Img src={src} eager alt="" /></div></div></div>
            ))}
            <Star className="sticker star" text="NEW" /><Smiley className="sticker smile" /><Squiggle className="sticker squig" />
          </div>
        </div>
        <div className="scroll-cue"><span>SCROLL</span><i /></div>
      </section>

      <Marquee items={site.marquee || []} />
      <Marquee items={site.marquee || []} outline base={-1} speed={34} />

      <section className="sec cats"><div className="wrap">
        <Title a="Shop by" b="Category" sub="Explore our top picks" />
        <div className="cats-grid" data-stagger>{cats.map(c => <CategoryTile key={c.id} c={c} />)}</div>
      </div></section>

      <section className="stmt"><div className="wrap">
        <Star className="stmt-star" text="FRESH" />
        <p className="stmt-t brush">{stmt.map((w, i) => <span key={i} className={'sw' + (i >= stmt.length - 2 ? ' hl' : '')}>{w} </span>)}</p>
      </div></section>

      <section className="sec trend"><div className="wrap trend-grid">
        <div>
          <Title a="Trending" b="Now" sub="Top picks loved by Gen-Z" />
          <div className="grid4 g-trend" data-stagger>{trending.slice(0, 4).map(p => <ProductCard key={p.id} p={p} />)}</div>
        </div>
        <TLink to={cb.link || '/shop'} className="combo" data-reveal="right" data-cursor="GRAB">
          <div className="combo-img" data-parallax=".16"><Img src={cb.image} alt="" /></div>
          <Crown className="combo-crown" />
          <h3 className="brush">{cb.title}</h3><p className="brush2">{cb.sub}</p>
          <span className="btn sm">{cb.cta} <IArrow size={16} /></span>
          <SpinBadge className="spin" data-spin="360" />
        </TLink>
      </div></section>

      <section className="hs">
        <div className="hs-pin">
          <div className="wrap"><Title a="New" b="Arrivals" sub="Be the first to own the latest drops" right={<TLink to="/new" className="viewall">View all <IArrow size={18} /></TLink>} /></div>
          <div className="hs-track">
            {newArrivals.slice(0, 10).map(p => <div className="hs-item" key={p.id}><ProductCard p={p} /></div>)}
            <div className="hs-end"><TLink to="/new" className="btn">See everything <IArrow size={18} /></TLink></div>
          </div>
          <div className="hs-prog"><i /></div>
        </div>
      </section>

      <section className="sec stats"><div className="wrap stats-grid" data-stagger>
        {(site.stats || []).map((s, i) => <div className="stat" key={i}><b><span data-count={s.value}>0</span><em>{s.suffix}</em></b><span>{s.label}</span></div>)}
      </div></section>

      <section className="bn">
        <div className="bn-bg" data-parallax=".25"><Img src={bn.image || 'demo:hoodie:grey'} alt="" /></div>
        <div className="wrap bn-in">
          <div><h2 className="brush" data-reveal="up" data-rot="-2">{bn.title}</h2><p data-reveal="up">{bn.sub}</p></div>
          <TLink to={bn.link || '/shop'} className="btn big">{bn.cta} <IArrow size={20} /></TLink>
        </div>
        <Smiley className="bn-smile" data-spin="420" />
      </section>
    </div>
  )
}
