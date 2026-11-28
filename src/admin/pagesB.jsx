import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDraft, ask, toast, download } from './store.jsx'
import { Card, Field, Input, Num, Area, Toggle, ImagePicker, StringList } from './ui.jsx'
import { slugify, uid } from '../shared/util.js'

const open = path => window.open('../?preview=1#' + path, '_blank')

export function Categories() {
  const { site, update } = useDraft()
  const cats = [...site.categories].sort((a, b) => (a.order || 0) - (b.order || 0))
  const set = (id, patch) => update(s => { Object.assign(s.categories.find(c => c.id === id), patch) })
  const count = slug => site.products.filter(p => p.category === slug).length
  const move = (i, d) => update(s => { const a = [...s.categories].sort((x, y) => (x.order || 0) - (y.order || 0)), j = i + d; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; a.forEach((c, k) => (c.order = k + 1)); s.categories = a })
  const add = () => update(s => { s.categories.push({ id: 'c' + uid(), slug: 'category-' + uid().slice(0, 3), name: 'New category', tagline: 'Tagline', image: '', order: s.categories.length + 1, visible: true }) })
  const del = async c => { const n = count(c.slug); if (await ask(n ? `"${c.name}" still has ${n} product(s). They will stay in your list but will not appear on any category page until you move them. Delete the category anyway?` : `Delete "${c.name}"?`)) { update(s => { s.categories = s.categories.filter(x => x.id !== c.id) }); toast('Category deleted') } }
  const rename = (c, name) => { const old = c.slug, auto = old === slugify(c.name); const slug = auto ? slugify(name) || old : old; update(s => { const x = s.categories.find(y => y.id === c.id); x.name = name; if (slug !== old) { x.slug = slug; s.products.forEach(p => { if (p.category === old) p.category = slug }) } }) }
  return (
    <>
      <div className="phead"><h1 className="pt">Categories</h1><button className="btn2" onClick={add}>+ Add category</button></div>
      <p className="hint2">These are the tiles in “Shop by Category” and the sub pages of the website. Use the arrows to change the order.</p>
      <div className="catl">{cats.map((c, i) => (
        <Card key={c.id} title={c.name || 'Untitled'} right={<div className="qa"><button className="btn2 sm ghost" onClick={() => move(i, -1)}>↑</button><button className="btn2 sm ghost" onClick={() => move(i, 1)}>↓</button><button className="btn2 sm danger" onClick={() => del(c)}>Delete</button></div>}>
          <div className="cat-row">
            <ImagePicker label="Tile photo" value={c.image} onChange={v => set(c.id, { image: v })} max={900} name={c.name} ratio="3/4" />
            <div className="grid2">
              <Field label="Name"><Input value={c.name} onChange={v => rename(c, v)} /></Field>
              <Field label="Tagline" hint="Small line under the name"><Input value={c.tagline} onChange={v => set(c.id, { tagline: v })} /></Field>
              <Field label="Page link" hint={`/c/${c.slug}`}><Input value={c.slug} onChange={v => { const old = c.slug, slug = slugify(v); update(s => { s.categories.find(x => x.id === c.id).slug = slug; s.products.forEach(p => { if (p.category === old) p.category = slug }) }) }} /></Field>
              <Field label="Products inside"><div className="ro">{count(c.slug)} product(s)</div></Field>
              <Toggle on={c.visible !== false} onChange={v => set(c.id, { visible: v })} label="Show on website" />
            </div>
          </div>
        </Card>))}</div>
    </>
  )
}

export function Homepage() {
  const { site, update } = useDraft()
  const u = (path, v) => update(s => { const k = path.split('.'); let o = s; k.slice(0, -1).forEach(x => (o = o[x])); o[k.at(-1)] = v })
  const h = site.hero, cb = site.combo, bn = site.banner, an = site.announcement
  const setPoster = (i, v) => { const a = [...(h.posters || [])]; a[i] = v; u('hero.posters', a) }
  const stat = (i, k, v) => update(s => { s.stats[i][k] = v })
  return (
    <>
      <div className="phead"><h1 className="pt">Homepage</h1><button className="btn2 ghost" onClick={() => open('/')}>Preview ↗</button></div>
      <Card title="Announcement bar (very top)"><Toggle on={an.enabled} onChange={v => u('announcement.enabled', v)} label="Show announcement" /><Field label="Text" wide><Input value={an.text} onChange={v => u('announcement.text', v)} /></Field></Card>
      <Card title="Hero (big first screen)">
        <div className="grid2">
          <Field label="Small tag above the title"><Input value={h.eyebrow} onChange={v => u('hero.eyebrow', v)} /></Field>
          <Field label="Sub line"><Input value={h.sub} onChange={v => u('hero.sub', v)} /></Field>
          <Field label="Title line 1 (white)"><Input value={h.line1} onChange={v => u('hero.line1', v)} /></Field>
          <Field label="Title line 2 (lime, big)"><Input value={h.line2} onChange={v => u('hero.line2', v)} /></Field>
          <Field label="Button text"><Input value={h.cta?.label} onChange={v => u('hero.cta.label', v)} /></Field>
          <Field label="Button goes to" hint="e.g. /shop or /c/hoodies"><Input value={h.cta?.link} onChange={v => u('hero.cta.link', v)} /></Field>
          <Field label="Bottom strip: left text"><Input value={h.strip?.[0]} onChange={v => u('hero.strip', [v, h.strip?.[1] || ''])} /></Field>
          <Field label="Bottom strip: right text"><Input value={h.strip?.[1]} onChange={v => u('hero.strip', [h.strip?.[0] || '', v])} /></Field>
        </div>
        <h4 className="sh">Hero photos (3 cards). Leave empty to use placeholder art.</h4>
        <div className="grid3">{[0, 1, 2].map(i => <ImagePicker key={i} label={`Photo ${i + 1}`} value={String(h.posters?.[i] || '').startsWith('demo:') ? '' : h.posters?.[i]} onChange={v => setPoster(i, v || seedPoster(i))} max={1000} name="hero" />)}</div>
        <ImagePicker label="Hero background (optional, full-width)" value={h.background} onChange={v => u('hero.background', v)} max={1800} name="hero-bg" ratio="16/7" hint="A dark, textured photo works best." />
      </Card>
      <Card title="Scrolling text strip"><StringList items={site.marquee} onChange={v => u('marquee', v)} placeholder="e.g. Fresh fits" addLabel="Add phrase" /></Card>
      <Card title="Big statement (words light up while scrolling)"><Field label="Statement" wide><Input value={site.statement} onChange={v => u('statement', v)} /></Field></Card>
      <Card title="Combo Zone card">
        <div className="cat-row"><ImagePicker label="Photo" value={String(cb.image).startsWith('demo:') ? '' : cb.image} onChange={v => u('combo.image', v || 'demo:combo:black:scribble')} max={1000} name="combo" />
          <div className="grid2"><Field label="Title"><Input value={cb.title} onChange={v => u('combo.title', v)} /></Field><Field label="Handwritten line"><Input value={cb.sub} onChange={v => u('combo.sub', v)} /></Field><Field label="Button text"><Input value={cb.cta} onChange={v => u('combo.cta', v)} /></Field><Field label="Button goes to"><Input value={cb.link} onChange={v => u('combo.link', v)} /></Field></div></div>
      </Card>
      <Card title="Numbers row (counts up while scrolling)">
        <div className="statrows">{site.stats.map((s, i) => <div className="sr" key={i}><Field label="Number"><Num value={s.value} onChange={v => stat(i, 'value', v)} /></Field><Field label="After number"><Input value={s.suffix} onChange={v => stat(i, 'suffix', v)} placeholder="+ or K+ or %" /></Field><Field label="Label"><Input value={s.label} onChange={v => stat(i, 'label', v)} /></Field></div>)}</div>
      </Card>
      <Card title="Banner strip (“Style without limits”)">
        <div className="cat-row"><ImagePicker label="Background photo" value={bn.image} onChange={v => u('banner.image', v)} max={1800} name="banner" ratio="16/9" hint="Shown in black and white." />
          <div className="grid2"><Field label="Title"><Input value={bn.title} onChange={v => u('banner.title', v)} /></Field><Field label="Sub line"><Input value={bn.sub} onChange={v => u('banner.sub', v)} /></Field><Field label="Button text"><Input value={bn.cta} onChange={v => u('banner.cta', v)} /></Field><Field label="Button goes to"><Input value={bn.link} onChange={v => u('banner.link', v)} /></Field></div></div>
      </Card>
    </>
  )
}
const seedPoster = i => ['demo:tee:black:scribble', 'demo:shirt:cream', 'demo:hoodie:black:dream'][i]

export function AboutFaqs() {
  const { site, update } = useDraft(), a = site.about
  const u = (fn) => update(s => fn(s))
  return (
    <>
      <div className="phead"><h1 className="pt">About, FAQs & pages</h1><button className="btn2 ghost" onClick={() => open('/about')}>Preview ↗</button></div>
      <Card title="About page">
        <Field label="Big heading" wide><Input value={a.title} onChange={v => u(s => { s.about.title = v })} /></Field>
        <div className="cat-row"><ImagePicker label="Photo" value={a.image} onChange={v => u(s => { s.about.image = v })} max={1200} name="about" />
          <Field label="Story paragraphs" wide><StringList area items={a.story} onChange={v => u(s => { s.about.story = v })} addLabel="Add paragraph" placeholder="Write a paragraph…" /></Field></div>
        <h4 className="sh">3 values</h4>
        <div className="grid3">{a.values.map((v, i) => <div key={i} className="vbox"><Field label={`Title ${i + 1}`}><Input value={v.title} onChange={x => u(s => { s.about.values[i].title = x })} /></Field><Field label="Text"><Area value={v.text} onChange={x => u(s => { s.about.values[i].text = x })} /></Field></div>)}</div>
      </Card>
      <Card title="FAQs" right={<button className="btn2 sm" onClick={() => u(s => { s.faqs.push({ q: '', a: '' }) })}>+ Add question</button>}>
        {site.faqs.map((f, i) => <div className="faqr" key={i}><Field label={`Question ${i + 1}`}><Input value={f.q} onChange={v => u(s => { s.faqs[i].q = v })} /></Field><Field label="Answer"><Area value={f.a} onChange={v => u(s => { s.faqs[i].a = v })} /></Field><button className="btn2 sm danger" onClick={() => u(s => { s.faqs.splice(i, 1) })}>Remove</button></div>)}
      </Card>
      {(site.pages || []).map((pg, i) => <Card key={pg.slug} title={`Page: ${pg.title}`}><Field label="Title"><Input value={pg.title} onChange={v => u(s => { s.pages[i].title = v })} /></Field><Field label="Paragraphs" wide><StringList area items={pg.body} onChange={v => u(s => { s.pages[i].body = v })} addLabel="Add paragraph" /></Field></Card>)}
    </>
  )
}

export function ContactSettings() {
  const { site, update } = useDraft(), c = site.contact, s2 = site.social, f = site.footer
  const u = (path, v) => update(s => { const k = path.split('.'); let o = s; k.slice(0, -1).forEach(x => (o = o[x])); o[k.at(-1)] = v })
  return (
    <>
      <div className="phead"><h1 className="pt">Contact, social & footer</h1><button className="btn2 ghost" onClick={() => open('/contact')}>Preview ↗</button></div>
      <Card title="Brand"><div className="grid2"><Field label="Brand name"><Input value={site.brand.name} onChange={v => u('brand.name', v)} /></Field><Field label="Tagline (footer)"><Input value={f.blurb} onChange={v => u('footer.blurb', v)} /></Field></div></Card>
      <Card title="Contact details (also used for the WhatsApp buttons)">
        <div className="grid2">
          <Field label="Phone number"><Input value={c.phone} onChange={v => u('contact.phone', v)} placeholder="+91 98765 43210" /></Field>
          <Field label="WhatsApp number" hint="Digits only with country code, e.g. 919876543210"><Input value={c.whatsapp} onChange={v => u('contact.whatsapp', v.replace(/[^\d]/g, ''))} /></Field>
          <Field label="Email"><Input value={c.email} onChange={v => u('contact.email', v)} /></Field>
          <Field label="Opening hours"><Input value={c.hours} onChange={v => u('contact.hours', v)} /></Field>
          <Field label="Store address" wide><Area value={c.address} onChange={v => u('contact.address', v)} rows={2} /></Field>
          <Field label="Google Maps link (optional)" wide><Input value={c.map} onChange={v => u('contact.map', v)} placeholder="https://maps.google.com/…" /></Field>
        </div>
      </Card>
      <Card title="Social media links" ><div className="grid2">{[['instagram', 'Instagram'], ['youtube', 'YouTube'], ['snapchat', 'Snapchat'], ['whatsapp', 'WhatsApp link (optional)']].map(([k, l]) => <Field key={k} label={l} hint="Leave empty to hide the icon"><Input value={s2[k]} onChange={v => u('social.' + k, v)} placeholder="https://" /></Field>)}</div></Card>
      <Card title="Footer “join” box"><div className="grid2"><Field label="Heading"><Input value={f.subscribeText} onChange={v => u('footer.subscribeText', v)} /></Field><Field label="Button text"><Input value={f.subscribeButton} onChange={v => u('footer.subscribeButton', v)} /></Field></div></Card>
    </>
  )
}

export function Publish() {
  const { site, dirty, meta, buildZip, markPublished, importZip, cleanImages } = useDraft(), [busy, setBusy] = useState(false), fileRef = useRef()
  const run = async () => { setBusy(true); try { const { blob, images } = await buildZip(true); download(`boyzz-adda-update-${new Date().toISOString().slice(0, 10)}.zip`, blob); await markPublished(); toast(`Package ready (${images} new image${images === 1 ? '' : 's'}). Upload it to public_html.`) } catch (e) { toast('Could not build the package', 'err') } setBusy(false) }
  const imp = async f => { try { await importZip(f); toast('Package imported into your draft') } catch (e) { toast(e.message || 'Import failed', 'err') } }
  return (
    <>
      <h1 className="pt">Publish</h1>
      <div className={'banner ' + (dirty ? 'warn' : 'ok')}>{dirty ? <><b>Unpublished changes.</b> Your draft differs from the live website.</> : <><b>Up to date.</b> {meta.lastPublished ? `Last package created ${new Date(meta.lastPublished).toLocaleString()}.` : 'No changes since you opened the admin.'}</>}</div>
      <Card title="1. Preview"><p>Open the website exactly as visitors will see it with your changes.</p><button className="btn2 ghost" onClick={() => open('/')}>Preview site ↗</button></Card>
      <Card title="2. Download the update package">
        <p>This builds a single <b>.zip</b> with all your text, prices and products (<code>data/site.json</code>) plus only the images you uploaded.</p>
        <button className="btn2 big" disabled={busy} onClick={run}>{busy ? 'Building…' : 'Download update package'}</button>
      </Card>
      <Card title="3. Upload to your hosting (cPanel)">
        <ol className="steps2"><li>Log in to cPanel and open <b>File Manager</b>, then the <b>public_html</b> folder.</li><li>Click <b>Upload</b> and choose the zip you just downloaded.</li><li>Right-click the zip, choose <b>Extract</b> and confirm overwrite.</li><li>Delete the zip. Open your website and press <b>Ctrl+F5</b>. Your changes are live.</li></ol>
        <p className="hint2">Only the files inside the package change. The rest of the site stays untouched.</p>
      </Card>
      <Card title="Backup & move to another computer">
        <p>The package is also your backup. Importing one loads its content into this admin as your draft.</p>
        <div className="qa"><button className="btn2 ghost" onClick={() => fileRef.current.click()}>Import a package…</button><input ref={fileRef} type="file" accept=".zip" hidden onChange={e => { e.target.files[0] && imp(e.target.files[0]); e.target.value = '' }} />
          <button className="btn2 ghost" onClick={async () => toast(`Removed ${await cleanImages()} unused image(s) from this browser`)}>Clean unused images</button></div>
      </Card>
    </>
  )
}

export function Settings({ onLock }) {
  const { setPassword, resetDemo, discard } = useDraft(), [p1, setP1] = useState(''), [p2, setP2] = useState('')
  const change = async () => { if (p1.length < 8) return toast('Use at least 8 characters', 'err'); if (p1 !== p2) return toast('Passwords do not match', 'err'); await setPassword(p1); setP1(''); setP2(''); toast('New password saved. Publish to make it live on the server.') }
  return (
    <>
      <h1 className="pt">Security & settings</h1>
      <Card title="Who can open this admin?">
        <div className="banner warn"><b>Important:</b> this site is static, so the login screen below only hides the panel. Anyone who knows the address could read its code. Add a real lock with your hosting:</div>
        <ol className="steps2"><li>cPanel → <b>Directory Privacy</b> (or “Password Protect Directories”).</li><li>Open <b>public_html</b> → <b>admin</b> folder → tick “Password protect this directory”.</li><li>Choose a name, then create a username and a strong password. Save.</li><li>Now the browser asks for that username and password before the admin even loads. Keep the in-app password too (two locks).</li></ol>
        <p className="hint2">Tip: don't link to the admin from the public website. The address is <code>yourdomain.com/admin/</code>.</p>
      </Card>
      <Card title="Change the in-app admin password">
        <div className="grid2"><Field label="New password"><input type="password" value={p1} onChange={e => setP1(e.target.value)} autoComplete="new-password" /></Field><Field label="Repeat password"><input type="password" value={p2} onChange={e => setP2(e.target.value)} autoComplete="new-password" /></Field></div>
        <button className="btn2" onClick={change}>Save new password</button><p className="hint2">It goes live after you publish the update package (it is included automatically).</p>
      </Card>
      <Card title="Session"><button className="btn2 ghost" onClick={onLock}>Lock admin now</button></Card>
      <Card title="Danger zone">
        <div className="qa"><button className="btn2 danger" onClick={async () => { if (await ask('Replace your draft with the demo content? Your current draft will be lost.', 'Reset')) { await resetDemo(); toast('Demo content restored') } }}>Reset to demo content</button>
          <button className="btn2 danger" onClick={async () => { if (await ask('Throw away this browser\'s draft and reload the live website data?', 'Discard')) discard() }}>Discard draft & reload live data</button></div>
      </Card>
    </>
  )
}
