// Stylish placeholder "product photos" drawn as SVG. They show until real photos are uploaded in the admin panel.
// spec format:  demo:<type>:<colour>[:<print>]    e.g. demo:tee:black:scribble   demo:tee:white:text=LOS ANGELES
const COLORS = { black: '#181818', white: '#ececec', cream: '#e4d9c0', olive: '#515d3a', forest: '#1f3a2c', maroon: '#6b1f2a', grey: '#7a7a7a', navy: '#1f2a44', khaki: '#b29c6c', denim: '#34507a', blue: '#2d4a7a', red: '#b8232b', sand: '#c9b48a', lime: '#b6eb25' }

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255
  const f = v => Math.max(0, Math.min(255, Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt))))
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('')
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const IMPACT = "font-family=\"Impact,'Arial Black',sans-serif\""

function stroke(c) { return `stroke="${shade(c, -0.4)}" stroke-width="2" stroke-linejoin="round"` }
function folds() {
  return `<g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="11" stroke-linecap="round"><path d="M152 205 Q172 270 150 340"/><path d="M248 210 Q226 280 252 350"/><path d="M190 330 Q200 372 186 410"/></g>`
}
function printFor(p, y = 215) {
  if (!p) return ''
  if (p === 'scribble') return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M158 ${y - 40} l20 -26 l9 30 l22 -34 l11 38 l24 -28" stroke="#fff" stroke-width="6"/><path d="M164 ${y + 8} l72 -6 M170 ${y + 26} l58 -4" stroke="#b6eb25" stroke-width="5"/><path d="M200 ${y + 52} l0 18 M191 ${y + 61} l18 0" stroke="#fff" stroke-width="4"/></g>`
  if (p === 'boyzz') return `<text x="200" y="${y}" text-anchor="middle" ${IMPACT} font-style="italic" font-size="38" fill="#b6eb25">BOYZZ</text><text x="200" y="${y + 30}" text-anchor="middle" ${IMPACT} font-style="italic" font-size="26" fill="#fff">ADDA.</text>`
  if (p === 'dream') return `<text x="200" y="${y}" text-anchor="middle" ${IMPACT} font-size="30" fill="#fff">DREAM</text><text x="200" y="${y + 34}" text-anchor="middle" ${IMPACT} font-size="40" fill="#b6eb25">BIG</text>`
  if (p.startsWith('text=')) return `<text x="200" y="${y}" text-anchor="middle" ${IMPACT} font-size="24" fill="#fff" letter-spacing="1">${esc(p.slice(5))}</text><rect x="146" y="${y + 10}" width="108" height="3" fill="#b6eb25"/>`
  return ''
}

const G = {
  tee(c, p) {
    const body = 'M130 92 Q158 72 176 62 Q200 90 224 62 Q242 72 270 92 L346 142 L316 196 L276 170 L276 418 Q200 430 124 418 L124 170 L84 196 L54 142 Z'
    return `<path d="${body}" fill="${c}" ${stroke(c)}/><path d="${body}" fill="url(#shd)"/>${folds()}<path d="M176 62 Q200 100 224 62" fill="none" stroke="${shade(c, -0.45)}" stroke-width="8" stroke-linecap="round"/>${printFor(p)}`
  },
  hoodie(c, p) {
    const body = 'M118 104 Q150 84 160 84 Q200 130 240 84 Q250 84 282 104 L352 330 L304 346 L282 196 L282 430 Q200 444 118 430 L118 196 L96 346 L48 330 Z'
    return `<path d="M146 88 Q200 6 254 88 Q250 122 200 130 Q150 122 146 88Z" fill="${shade(c, -0.28)}" ${stroke(c)}/><path d="${body}" fill="${c}" ${stroke(c)}/><path d="${body}" fill="url(#shd)"/><ellipse cx="200" cy="104" rx="40" ry="22" fill="#050505" fill-opacity=".72"/>${folds()}
      <path d="M148 330 L252 330 L278 396 L122 396 Z" fill="${shade(c, -0.1)}" ${stroke(c)}/><rect x="118" y="418" width="164" height="22" rx="6" fill="${shade(c, -0.22)}"/>
      <g stroke="#e8e8e8" stroke-width="3" stroke-linecap="round"><path d="M185 124 L181 188"/><path d="M215 124 L219 188"/></g><circle cx="181" cy="190" r="4" fill="#e8e8e8"/><circle cx="219" cy="190" r="4" fill="#e8e8e8"/>${printFor(p, 250)}`
  },
  shirt(c, p) {
    const body = 'M128 96 L176 68 L200 112 L224 68 L272 96 L344 282 L308 298 L280 184 L280 396 L120 396 L120 184 L92 298 L56 282 Z'
    let plaid = ''
    if (p && p.startsWith('plaid')) {
      let h = '', v = ''
      for (let y = 100; y < 400; y += 28) h += `<rect x="50" y="${y}" width="300" height="9" fill="#fff" fill-opacity=".16"/><rect x="50" y="${y + 13}" width="300" height="3" fill="#000" fill-opacity=".25"/>`
      for (let x = 56; x < 345; x += 28) v += `<rect x="${x}" y="60" width="9" height="380" fill="#fff" fill-opacity=".16"/><rect x="${x + 13}" y="60" width="3" height="380" fill="#000" fill-opacity=".25"/>`
      plaid = `<clipPath id="pc"><path d="${body}"/></clipPath><g clip-path="url(#pc)">${h}${v}</g>`
    }
    let btn = ''; for (let y = 150; y < 390; y += 38) btn += `<circle cx="200" cy="${y}" r="3.4" fill="${shade(c, 0.35)}"/>`
    return `<path d="${body}" fill="${c}" ${stroke(c)}/>${plaid}<path d="${body}" fill="url(#shd)"/>${folds()}<path d="M200 112 L200 396" stroke="#000" stroke-opacity=".3"/>${btn}
      <path d="M176 68 L200 112 L158 116 L148 90 Z" fill="${shade(c, 0.12)}" ${stroke(c)}/><path d="M224 68 L200 112 L242 116 L252 90 Z" fill="${shade(c, 0.12)}" ${stroke(c)}/>
      <path d="M222 190 L266 190 L266 234 L244 244 L222 234 Z" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>`
  },
  pants(c, p) {
    const legs = 'M112 96 L288 96 L322 448 L226 448 L200 196 L174 448 L78 448 Z'
    return `<path d="${legs}" fill="${c}" ${stroke(c)}/><path d="${legs}" fill="url(#shd)"/><path d="M118 54 L282 54 L288 96 L112 96 Z" fill="${shade(c, -0.15)}" ${stroke(c)}/>
      <g fill="${shade(c, -0.25)}"><rect x="134" y="48" width="9" height="20" rx="2"/><rect x="176" y="48" width="9" height="20" rx="2"/><rect x="215" y="48" width="9" height="20" rx="2"/><rect x="257" y="48" width="9" height="20" rx="2"/></g>
      <path d="M200 96 L200 196" stroke="#000" stroke-opacity=".35" stroke-width="2"/><circle cx="200" cy="106" r="5" fill="${shade(c, 0.3)}"/>
      <g fill="${shade(c, -0.08)}" stroke="#000" stroke-opacity=".35" stroke-width="2"><path d="M100 262 L158 262 L162 332 L96 332 Z"/><path d="M242 262 L300 262 L304 332 L238 332 Z"/></g>
      <g stroke="#000" stroke-opacity=".3" stroke-width="2"><path d="M100 282 L160 282"/><path d="M240 282 L302 282"/></g>
      <g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="12" stroke-linecap="round"><path d="M140 340 Q130 400 124 440"/><path d="M262 340 Q270 400 276 440"/></g>`
  },
  shoe(c, p) {
    return `<ellipse cx="206" cy="362" rx="170" ry="14" fill="#000" fill-opacity=".45"/>
      <path d="M52 304 L58 244 Q70 196 128 176 L176 150 Q206 196 270 220 Q336 240 368 304 Z" fill="${c}" ${stroke(c)}/>
      <path d="M52 304 L58 244 Q70 196 128 176 L176 150 Q206 196 270 220 Q336 240 368 304 Z" fill="url(#shd)"/>
      <path d="M286 224 Q336 242 368 304 L300 304 Q300 262 270 220Z" fill="${shade(c, -0.2)}"/>
      <path d="M128 176 L150 116 Q178 112 190 148 L176 150 Z" fill="${shade(c, -0.12)}" ${stroke(c)}/>
      <ellipse cx="96" cy="206" rx="34" ry="12" fill="#050505" fill-opacity=".65" transform="rotate(-24 96 206)"/>
      <g stroke="#f4f4f4" stroke-width="5" stroke-linecap="round"><path d="M170 196 L214 178"/><path d="M186 214 L230 196"/><path d="M204 232 L248 214"/></g>
      <path d="M44 318 Q40 346 66 352 L342 352 Q372 348 368 322 L368 304 L44 304 Z" fill="#f1f1f1" ${stroke('#f1f1f1')}/><path d="M52 330 L362 330" stroke="#b6eb25" stroke-width="4"/>
      <path d="M52 250 L44 226 L72 232 Z" fill="${shade(c, -0.25)}"/>`
  },
}

export function demoArt(spec) {
  const [, type = 'tee', ck = 'black', ...rest] = String(spec).split(':')
  const print = rest.join(':')
  const c = COLORS[ck] || (ck.startsWith('#') ? ck : COLORS.black)
  const light = parseInt(c.slice(1), 16) > 0xb0b0b0
  let inner
  if (type === 'combo') {
    inner = `<g transform="translate(-30 74) rotate(-8 200 250) scale(.66)">${G.tee(c, print || 'scribble')}</g><g transform="translate(112 52) rotate(7 200 250) scale(.66)">${G.pants(COLORS.olive)}</g>`
  } else inner = (G[type] || G.tee)(c, print)
  const scale = type === 'shoe' ? 'translate(0 14)' : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
<defs><radialGradient id="bg" cx="50%" cy="38%" r="85%"><stop offset="0" stop-color="${light ? '#3a3a3a' : '#2b2b2b'}"/><stop offset="1" stop-color="#101010"/></radialGradient>
<linearGradient id="shd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" fill-opacity=".05"/></pattern></defs>
<rect width="400" height="500" fill="url(#bg)"/><rect width="400" height="500" fill="url(#dots)"/>
<path d="M300 0 L400 0 L400 120 Z" fill="#b6eb25" fill-opacity=".9"/><circle cx="70" cy="430" r="90" fill="#b6eb25" fill-opacity=".06"/>
<g transform="${scale}">${inner}</g>
<text x="16" y="486" ${IMPACT} font-size="12" fill="#fff" fill-opacity=".35" letter-spacing="3" font-style="italic">BOYZZ ADDA.</text></svg>`
  return svg
}
const cache = new Map()
export function demoUrl(spec) {
  if (!cache.has(spec)) cache.set(spec, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(demoArt(spec)))
  return cache.get(spec)
}
export const DEMO_TYPES = ['tee', 'shirt', 'hoodie', 'pants', 'shoe', 'combo']
export const DEMO_COLORS = Object.keys(COLORS)
