import { useEffect, useRef } from 'react'
import { gsap, isTouch, reduce } from './anim.js'

export default function Cursor() {
  const dot = useRef(), ring = useRef(), label = useRef()
  useEffect(() => {
    if (isTouch || reduce) return
    const xd = gsap.quickTo(dot.current, 'x', { duration: 0.08 }), yd = gsap.quickTo(dot.current, 'y', { duration: 0.08 })
    const xr = gsap.quickTo(ring.current, 'x', { duration: 0.4, ease: 'power3' }), yr = gsap.quickTo(ring.current, 'y', { duration: 0.4, ease: 'power3' })
    const move = e => { xd(e.clientX); yd(e.clientY); xr(e.clientX); yr(e.clientY) }
    const over = e => {
      const t = e.target.closest && e.target.closest('[data-cursor],a,button,input,select,.pc')
      const txt = t && t.closest('[data-cursor]')?.dataset.cursor
      ring.current.classList.toggle('big', !!t); ring.current.classList.toggle('txt', !!txt)
      label.current.textContent = txt || ''
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerover', over)
    document.documentElement.classList.add('has-cursor')
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerover', over); document.documentElement.classList.remove('has-cursor') }
  }, [])
  if (isTouch || reduce) return null
  return <><div className="cur-dot" ref={dot} /><div className="cur-ring" ref={ring}><span ref={label} /></div></>
}
