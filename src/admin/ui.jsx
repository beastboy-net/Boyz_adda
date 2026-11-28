import { useEffect, useRef, useState } from 'react'
import { useDraft, answerAsk } from './store.jsx'
import { imgSrc } from '../shared/util.js'
import { toast } from './store.jsx'

export const Field = ({ label, hint, children, wide }) => <label className={'f' + (wide ? ' wide' : '')}><span className="fl">{label}</span>{children}{hint && <small>{hint}</small>}</label>
export const Input = ({ value, onChange, ...p }) => <input value={value ?? ''} onChange={e => onChange(e.target.value)} {...p} />
export const Num = ({ value, onChange, ...p }) => <input type="number" min="0" value={value ?? ''} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))} {...p} />
export const Area = ({ value, onChange, rows = 3, ...p }) => <textarea rows={rows} value={value ?? ''} onChange={e => onChange(e.target.value)} {...p} />
export const Select = ({ value, onChange, options, ...p }) => <select value={value ?? ''} onChange={e => onChange(e.target.value)} {...p}>{options.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}</select>
export const Toggle = ({ on, onChange, label }) => <button type="button" className={'tg' + (on ? ' on' : '')} role="switch" aria-checked={!!on} onClick={() => onChange(!on)}><i /><span>{label}</span></button>
export const Card = ({ title, children, right, id }) => <section className="card2" id={id}><header><h3>{title}</h3>{right}</header><div className="cb">{children}</div></section>

export function ImagePicker({ value, onChange, label = 'Image', max = 1200, name = 'image', hint, ratio = '4/5' }) {
  const { addImage } = useDraft(), [busy, setBusy] = useState(false), [drag, setDrag] = useState(false), inp = useRef()
  const pick = async files => {
    const f = files && files[0]; if (!f) return
    if (!f.type.startsWith('image/')) return toast('Please choose an image file', 'err')
    setBusy(true); try { onChange(await addImage(f, { max, name })) } catch (e) { toast('Could not read that image', 'err') } setBusy(false)
  }
  return (
    <div className="f"><span className="fl">{label}</span>
      <div className={'ip' + (drag ? ' drag' : '')} onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files) }}>
        <div className="ip-pre" style={{ aspectRatio: ratio }}>{value ? <img src={imgSrc(value)} alt="" /> : <span>{busy ? 'Processing…' : 'No image'}</span>}</div>
        <div className="ip-act">
          <button type="button" className="btn2" onClick={() => inp.current.click()}>{value ? 'Replace' : 'Upload'}</button>
          {value && <button type="button" className="btn2 ghost" onClick={() => onChange('')}>Remove</button>}
          <input ref={inp} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files); e.target.value = '' }} />
        </div>
        <small>{hint || 'Drag a photo here or click Upload. It is resized and compressed automatically.'}</small>
      </div>
    </div>
  )
}

export function StringList({ items = [], onChange, placeholder = 'Type here…', addLabel = 'Add', area }) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)))
  const mv = (i, d) => { const a = [...items], j = i + d; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; onChange(a) }
  return (
    <div className="sl">
      {items.map((t, i) => (
        <div className="sl-r" key={i}>
          {area ? <textarea rows="3" value={t} placeholder={placeholder} onChange={e => set(i, e.target.value)} /> : <input value={t} placeholder={placeholder} onChange={e => set(i, e.target.value)} />}
          <div className="sl-b"><button type="button" onClick={() => mv(i, -1)} aria-label="Move up">↑</button><button type="button" onClick={() => mv(i, 1)} aria-label="Move down">↓</button><button type="button" className="x" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">✕</button></div>
        </div>
      ))}
      <button type="button" className="btn2 ghost" onClick={() => onChange([...items, ''])}>+ {addLabel}</button>
    </div>
  )
}

export function Toaster() {
  const [list, setList] = useState([])
  useEffect(() => {
    const on = e => { const id = Math.random(); setList(l => [...l, { id, ...e.detail }]); setTimeout(() => setList(l => l.filter(x => x.id !== id)), 3200) }
    window.addEventListener('ba-toast', on); return () => window.removeEventListener('ba-toast', on)
  }, [])
  return <div className="toasts" aria-live="polite">{list.map(t => <div key={t.id} className={'toast ' + t.kind}>{t.msg}</div>)}</div>
}
export function AskHost() {
  const [s, setS] = useState(null)
  useEffect(() => { const on = e => setS(e.detail); window.addEventListener('ba-ask', on); return () => window.removeEventListener('ba-ask', on) }, [])
  if (!s) return null
  const done = v => { setS(null); answerAsk(v) }
  return <div className="modal-bg" onClick={() => done(false)}><div className="modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}><p>{s.message}</p><div className="m-act"><button className="btn2 ghost" onClick={() => done(false)}>Cancel</button><button className="btn2 danger" autoFocus onClick={() => done(true)}>{s.okLabel}</button></div></div></div>
}
