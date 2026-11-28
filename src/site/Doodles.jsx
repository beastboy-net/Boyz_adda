export const Crown = ({ className, ...p }) => (
  <svg className={className} viewBox="0 0 120 80" fill="none" stroke="#b6eb25" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" {...p}><path className="draw" d="M12 66 L18 22 L42 46 L60 10 L78 46 L102 22 L108 66 Z" /><path className="draw" d="M14 72 L106 72" /></svg>
)
export const Smiley = ({ className, ...p }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" stroke="#b6eb25" strokeWidth="7" strokeLinecap="round" {...p}><circle cx="50" cy="50" r="40" /><path d="M32 38 L32 50 M68 38 L68 50" /><path d="M28 62 Q50 84 72 62" /></svg>
)
export const Star = ({ className, text = 'NEW', ...p }) => (
  <svg className={className} viewBox="0 0 120 120" {...p}><polygon fill="#b6eb25" points="60,2 71,22 93,12 92,36 116,40 102,60 116,80 92,84 93,108 71,98 60,118 49,98 27,108 28,84 4,80 18,60 4,40 28,36 27,12 49,22" /><text x="60" y="68" textAnchor="middle" fontFamily="Impact,Arial Black,sans-serif" fontSize="30" fill="#0b0b0b" transform="rotate(-10 60 60)">{text}</text></svg>
)
export const Squiggle = ({ className, ...p }) => (
  <svg className={className} viewBox="0 0 160 60" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 40 Q22 6 38 34 T70 30 T102 30 T134 24" /><path d="M118 8 L138 24 L116 40" /></svg>
)
export const SpinBadge = ({ text = 'COMBO ZONE • BEST VALUE • ', className }) => (
  <svg className={className} viewBox="0 0 200 200"><defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs><circle cx="100" cy="100" r="96" fill="#b6eb25" /><text fontFamily="Impact,Arial Black,sans-serif" fontSize="20" letterSpacing="3" fill="#0b0b0b"><textPath href="#circ">{text.repeat(2)}</textPath></text><path d="M78 100 L122 100 M104 82 L122 100 L104 118" stroke="#0b0b0b" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const I = (d, extra) => ({ size = 20, ...p }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>{d}{extra}</svg>
export const IArrow = I(<path d="M5 12h14M13 6l6 6-6 6" />)
export const ISearch = I(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>)
export const IHeart = ({ size = 20, filled, ...p }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#b6eb25' : 'none'} stroke={filled ? '#b6eb25' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 1 0-7.4 7.4L12 21.8l8.8-8.8a5.2 5.2 0 0 0 0-7.4z" /></svg>
export const ITruck = I(<><path d="M1 4h14v12H1zM15 9h4l4 4v3h-8z" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>)
export const IMenu = I(<path d="M3 7h18M3 12h18M3 17h18" />)
export const IClose = I(<path d="M5 5l14 14M19 5L5 19" />)
export const IChev = I(<path d="M6 9l6 6 6-6" />)
export const IPhone = I(<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />)
export const IMail = I(<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 6l-10 7L2 6" /></>)
export const IPin = I(<><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>)
export const IClock = I(<><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>)
export const IInsta = I(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>)
export const IYoutube = I(<><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></>)
export const IWhats = I(<><path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6z" /><path d="M9 9c.3 2 2.2 4.2 4.6 5l1.4-1.2 2 1c-.5 1.3-1.6 2-3 1.8C10.8 15.300 7.800 12.500 7.500 9.500c0-1.300.7-2.200 1.800-2.500z" fill="currentColor" stroke="none" /></>)
export const IGhost = I(<path d="M12 3c-3.500 0-5 2.500-5 5.500v2.500c-1 .5-2.500.5-3 1 .5 1.500 2 1.500 3 2-.5 1.500-1.500 2-3 2.500 1.500 1 3 1 4 1.500.5 1 1.500 1.500 4 1.500s3.500-.5 4-1.500c1-.5 2.500-.5 4-1.500-1.500-.5-2.500-1-3-2.500 1-.5 2.500-.5 3-2-.5-.5-2-.5-3-1V8.500C17 5.500 15.500 3 12 3z" />)
export const IPlus = I(<path d="M12 5v14M5 12h14" />)
export const ICopy = I(<><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></>)
