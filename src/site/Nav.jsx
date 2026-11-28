import { createContext, useContext, useCallback, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { gsap, scrollTop, reduce } from './anim.js'

const NavCtx = createContext(null)
export const useGo = () => useContext(NavCtx)

/* every internal link goes through here: lime/black wipe, swap page underneath, wipe away */
export function NavProvider({ children }) {
  const navigate = useNavigate(), loc = useLocation(), busy = useRef(false)
  const go = useCallback(to => {
    if (busy.current) return
    if (to === loc.pathname) { scrollTop(); return }
    if (reduce) { navigate(to); scrollTop(); return }
    busy.current = true
    const a = document.querySelector('.wipe-a'), b = document.querySelector('.wipe-b')
    gsap.set([a, b], { display: 'block', yPercent: 101 })
    gsap.timeline({ onComplete: () => { busy.current = false; gsap.set([a, b], { display: 'none' }) } })
      .to(a, { yPercent: 0, duration: 0.42, ease: 'power4.inOut' })
      .to(b, { yPercent: 0, duration: 0.42, ease: 'power4.inOut' }, 0.08)
      .add(() => { navigate(to); scrollTop() })
      .to(a, { yPercent: -101, duration: 0.5, ease: 'power4.inOut' }, '+=0.12')
      .to(b, { yPercent: -101, duration: 0.5, ease: 'power4.inOut' }, '<0.07')
  }, [loc.pathname, navigate])
  return <NavCtx.Provider value={go}>{children}<div className="wipe wipe-a" /><div className="wipe wipe-b" /></NavCtx.Provider>
}

export function TLink({ to, children, onClick, ...rest }) {
  const go = useGo()
  return <a href={'#' + to} {...rest} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); onClick && onClick(e); go(to) }}>{children}</a>
}
