import { useEffect, useRef, useState } from 'react'
import { gsap, lockScroll } from './anim.js'
import { Crown } from './Doodles.jsx'

const chars = (s, cls) => [...s].map((c, i) => <span className="i-chw" key={i}><span className={'i-ch ' + (cls || '')}>{c}</span></span>)
const tape = t => <div>{Array.from({ length: 10 }, (_, i) => <span key={i}>{t}<em>✦</em></span>)}</div>

/* Opening animation (about 3.6 s): tapes slam in, BOYZZ ADDA. drops with an impact shake, glitch, counter hits 100, lime wipe reveals the site */
export default function Intro({ onDone }) {
  const root = useRef(), tlRef = useRef(), [showSkip, setShowSkip] = useState(false)
  useEffect(() => {
    lockScroll(true)
    let dead = false, tl
    const finish = () => { if (dead) return; lockScroll(false); try { sessionStorage.setItem('ba-intro', '1') } catch {} onDone() }
    setTimeout(() => setShowSkip(true), 500)
    ;(async () => {
      try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) } catch {}
      if (dead) return
      const q = gsap.utils.selector(root)
      gsap.set(q('.i-ch'), { yPercent: -170, rotate: () => gsap.utils.random(-35, 35), opacity: 0 })
      gsap.set(q('.i-dot'), { scale: 0 })
      gsap.set(q('.i-tape.a'), { xPercent: -130 }); gsap.set(q('.i-tape.b'), { xPercent: 130 })
      gsap.set(q('.i-wipe'), { xPercent: -120 })
      gsap.set(q('.i-sub'), { opacity: 0, y: 16 })
      const cnt = { v: 0 }, el = q('.i-count')[0]
      tl = gsap.timeline({ onComplete: finish }); tlRef.current = tl
      tl.to(q('.i-tape.a'), { xPercent: 0, duration: 0.8, ease: 'power4.out' }, 0)
        .to(q('.i-tape.b'), { xPercent: 0, duration: 0.8, ease: 'power4.out' }, 0.1)
        .to(cnt, { v: 100, duration: 2.1, ease: 'power2.inOut', onUpdate: () => { el.textContent = String(Math.round(cnt.v)).padStart(3, '0') } }, 0.2)
        .to(q('.i-w1 .i-ch'), { yPercent: 0, rotate: 0, opacity: 1, duration: 0.6, ease: 'bounce.out', stagger: 0.07 }, 0.35)
        .to(q('.i-w2 .i-ch'), { yPercent: 0, rotate: 0, opacity: 1, duration: 0.6, ease: 'bounce.out', stagger: 0.07 }, 0.85)
        .to(q('.i-stage'), { keyframes: [{ x: -12, y: 8, duration: 0.05 }, { x: 10, y: -6, duration: 0.05 }, { x: -6, y: 4, duration: 0.05 }, { x: 0, y: 0, duration: 0.05 }] }, 1.3)
        .to(q('.i-dot'), { scale: 1, duration: 0.45, ease: 'back.out(3)' }, 1.45)
        .to(q('.i-crown .draw'), { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, 1.5)
        .to(q('.i-sub'), { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 1.65)
        .to(q('.i-word'), { skewX: 14, x: 6, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' }, 1.95)
        .to(q('.i-ghost'), { opacity: 0.9, x: -10, duration: 0.06, repeat: 5, yoyo: true, ease: 'none' }, 1.95)
        .set(q('.i-word'), { skewX: 0, x: 0 })
        .to(q('.i-wipe'), { xPercent: 0, duration: 0.55, ease: 'power4.inOut' }, 2.5)
        .set(q('.i-stage, .i-tape, .i-hud, .i-skip'), { autoAlpha: 0 })
        .set(root.current, { backgroundColor: 'transparent' })
        .to(q('.i-wipe'), { xPercent: 120, duration: 0.7, ease: 'power4.inOut' })
    })()
    return () => { dead = true; tl && tl.kill(); lockScroll(false) }
  }, [])
  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="i-grain" />
      <div className="i-tape a">{tape('FRESH FITS ')}</div>
      <div className="i-tape b">{tape('BETTER COMBOS • OWN YOUR STYLE ')}</div>
      <div className="i-stage">
        <Crown className="i-crown" />
        <h1 className="i-word">
          <span className="i-ghost">BOYZZ ADDA.</span>
          <span className="i-w i-w1">{chars('BOYZZ')}</span>
          <span className="i-w i-w2">{chars('ADDA', 'lime')}<span className="i-chw"><span className="i-dot">.</span></span></span>
        </h1>
        <p className="i-sub">YOUR STYLE. YOUR RULES.</p>
      </div>
      <div className="i-hud"><span>LOADING THE DRIP</span><b className="i-count">000</b></div>
      <div className="i-wipe" />
      <button type="button" className={'i-skip' + (showSkip ? ' show' : '')} onClick={() => tlRef.current && gsap.to(tlRef.current, { timeScale: 7, duration: 0.2 })}>Skip</button>
    </div>
  )
}
