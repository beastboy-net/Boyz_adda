import { useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { SiteProvider, useSite } from './SiteContext.jsx'
import { NavProvider } from './Nav.jsx'
import Header, { Footer } from './Header.jsx'
import Cursor from './Cursor.jsx'
import Intro from './Intro.jsx'
import Home from './Home.jsx'
import { Collection, ProductPage, About, Contact, Faqs, StaticPage, NotFound } from './Pages.jsx'
import { reduce, scrollTop, ScrollTrigger } from './anim.js'

function ProgressBar() {
  const ref = useRef()
  useEffect(() => {
    const on = () => { const h = document.documentElement.scrollHeight - innerHeight; ref.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})` }
    window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [])
  return <div className="progress"><i ref={ref} /></div>
}

function Shell() {
  const { introDone, setIntroDone, preview } = useSite(), loc = useLocation()
  const [showIntro] = useState(() => !reduce && !preview && (new URLSearchParams(location.search).has('intro') || !sessionStorage.getItem('ba-intro')))
  useEffect(() => { if (!showIntro) setIntroDone(true) }, [])
  useEffect(() => { scrollTop(); const t = setTimeout(() => ScrollTrigger.refresh(), 250); return () => clearTimeout(t) }, [loc.pathname])
  useEffect(() => { document.fonts?.ready.then(() => ScrollTrigger.refresh()); const t = setTimeout(() => ScrollTrigger.refresh(), 1200); return () => clearTimeout(t) }, [])
  return (
    <>
      <Cursor /><ProgressBar /><Header />
      <main key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Collection mode="shop" />} />
          <Route path="/c/:slug" element={<Collection mode="cat" />} />
          <Route path="/new" element={<Collection mode="new" />} />
          <Route path="/offers" element={<Collection mode="offers" />} />
          <Route path="/saved" element={<Collection mode="saved" />} />
          <Route path="/search" element={<Collection mode="search" />} />
          <Route path="/search/:q" element={<Collection mode="search" />} />
          <Route path="/p/:slug" element={<ProductPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/page/:slug" element={<StaticPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {preview && <a className="preview-ribbon" href="./">PREVIEW · unpublished draft · exit</a>}
      {showIntro && !introDone && <Intro onDone={() => setIntroDone(true)} />}
    </>
  )
}

export default function App() {
  return <HashRouter><SiteProvider><NavProvider><Shell /></NavProvider></SiteProvider></HashRouter>
}
