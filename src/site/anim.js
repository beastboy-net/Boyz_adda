import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
gsap.registerPlugin(ScrollTrigger)

export const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches
export let lenis = null

export function initScroll() {
  if (reduce || lenis) return
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
export const lockScroll = on => { document.documentElement.classList.toggle('no-scroll', on); if (lenis) on ? lenis.stop() : lenis.start() }
export const scrollTop = () => { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0) }

/* One place for every scroll animation, driven by data-attributes in the markup */
export function setupReveals(root) {
  if (!root || reduce) return () => {}
  const ctx = gsap.context(() => {
    const $ = s => gsap.utils.toArray(s, root)
    $('[data-reveal]').forEach(el => {
      const d = el.dataset.reveal
      gsap.from(el, { y: d === 'up' || !d ? 60 : 0, x: d === 'left' ? -90 : d === 'right' ? 90 : 0, opacity: 0, rotate: +(el.dataset.rot || 0), scale: d === 'pop' ? 0.85 : 1, duration: 0.95, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
    })
    $('[data-stagger]').forEach(g => {
      gsap.from(g.children, { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 2 : -2), scale: 0.94, duration: 0.85, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: g, start: 'top 88%', once: true } })
    })
    $('[data-line]').forEach(l => gsap.from(l, { scaleX: 0, transformOrigin: 'left center', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: l, start: 'top 95%', once: true } }))
    $('[data-title]').forEach(t => gsap.from(t.querySelectorAll('.wi'), { yPercent: 115, rotate: 6, duration: 0.85, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: t, start: 'top 90%', once: true } }))
    $('[data-parallax]').forEach(el => {
      const s = parseFloat(el.dataset.parallax) || 0.2
      gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
    $('[data-spin]').forEach(el => gsap.to(el, { rotate: parseFloat(el.dataset.spin) || 180, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }))
    $('[data-count]').forEach(el => {
      const to = parseFloat(el.dataset.count) || 0, o = { v: 0 }
      gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => { el.textContent = Math.round(o.v) } })
    })
  }, root)
  return () => ctx.revert()
}

/* marquee whose speed (and direction) reacts to how fast you scroll */
export function velocityMarquee(track, base = 1, duration = 28) {
  if (!track || reduce) return () => {}
  const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration, repeat: -1 })
  let t
  const st = ScrollTrigger.create({
    onUpdate: self => {
      const v = Math.min(6, Math.abs(self.getVelocity()) / 350)
      gsap.to(tween, { timeScale: base * (self.direction >= 0 ? 1 : -1) * (1 + v), duration: 0.25, overwrite: true })
      clearTimeout(t); t = setTimeout(() => gsap.to(tween, { timeScale: base, duration: 0.8 }), 120)
    },
  })
  return () => { tween.kill(); st.kill() }
}

export function tiltProps() {
  return {
    onPointerMove: e => {
      if (e.pointerType !== 'mouse' || reduce) return
      const el = e.currentTarget, r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`
    },
    onPointerLeave: e => { e.currentTarget.style.transform = '' },
  }
}
export { gsap, ScrollTrigger }
