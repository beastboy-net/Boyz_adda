import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Route, Routes, Navigate, useNavigate } from 'react-router-dom'
import { DraftProvider, useDraft, login } from './store.jsx'
import { Toaster, AskHost } from './ui.jsx'
import { Dashboard, Products, ProductEditor } from './pagesA.jsx'
import { Categories, Homepage, AboutFaqs, ContactSettings, Publish, Settings } from './pagesB.jsx'

const KEY = 'ba-admin', TTL = 60 * 60 * 1000
const authed = () => { try { const t = +sessionStorage.getItem(KEY); return t && Date.now() - t < TTL } catch { return false } }

function Login({ onOk }) {
  const [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const go = async e => {
    e.preventDefault(); setBusy(true); setErr('')
    const ok = await login(pw)
    if (ok) { sessionStorage.setItem(KEY, String(Date.now())); onOk() } else { await new Promise(r => setTimeout(r, 900)); setErr('Wrong password'); setBusy(false) }
  }
  return (
    <div className="login"><form onSubmit={go}>
      <div className="lg-logo">Boyzz <i>Adda.</i></div><p>Admin panel</p>
      <input type="password" autoFocus placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" aria-label="Password" />
      {err && <em className="er">{err}</em>}
      <button className="btn2 full" disabled={busy || !pw}>{busy ? 'Checking…' : 'Enter'}</button>
    </form></div>
  )
}

function Layout({ onLock }) {
  const { dirty } = useDraft(), nav = useNavigate()
  const links = [['/', 'Dashboard', '▦'], ['/products', 'Products', '👕'], ['/categories', 'Categories', '▤'], ['/homepage', 'Homepage', '⌂'], ['/about', 'About & FAQs', 'ℹ'], ['/contact', 'Contact & social', '☎'], ['/publish', 'Publish', '⇪'], ['/settings', 'Security', '⚙']]
  return (
    <div className="shell">
      <aside className="side"><div className="lg-logo">Boyzz <i>Adda.</i></div><small className="tag">ADMIN</small>
        <nav>{links.map(([to, l, ic]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}><span>{ic}</span>{l}{to === '/publish' && dirty && <b className="dot" />}</NavLink>)}</nav>
        <a className="btn2 ghost full" href="../" target="_blank" rel="noreferrer">View live site ↗</a>
        <button className="btn2 ghost full" onClick={onLock}>Lock</button>
      </aside>
      <main className="main">
        <div className="topb"><span className={'pill' + (dirty ? ' warn' : '')}>{dirty ? '● Unpublished changes' : '✓ Matches live site'}</span><span className="sp" /><button className="btn2 ghost" onClick={() => window.open('../?preview=1', '_blank')}>Preview ↗</button><button className="btn2" onClick={() => nav('/publish')}>Publish</button></div>
        <div className="page">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductEditor />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/homepage" element={<Homepage />} />
            <Route path="/about" element={<AboutFaqs />} />
            <Route path="/contact" element={<ContactSettings />} />
            <Route path="/publish" element={<Publish />} />
            <Route path="/settings" element={<Settings onLock={onLock} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function AdminApp() {
  const [ok, setOk] = useState(authed)
  useEffect(() => { const t = setInterval(() => { if (!authed()) setOk(false) }, 30000); return () => clearInterval(t) }, [])
  const lock = () => { sessionStorage.removeItem(KEY); setOk(false) }
  return (
    <>
      {ok ? <HashRouter><DraftProvider><Layout onLock={lock} /></DraftProvider></HashRouter> : <Login onOk={() => setOk(true)} />}
      <Toaster /><AskHost />
    </>
  )
}
