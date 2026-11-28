// Demo content. The admin panel starts from public/data/site.json (generated from this file) and edits it.
const D = 86400000
const now = Date.now()
let n = 0
const P = (name, category, price, oldPrice, art, o = {}) => ({
  id: 'p' + (++n), slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, category, price, oldPrice: oldPrice || 0,
  desc: o.desc || '', sizes: o.sizes || ['S', 'M', 'L', 'XL'], colors: o.colors || [], images: o.images || [art], tags: o.tags || [],
  flags: { trending: !!o.trending, newArrival: !!o.isNew }, badge: o.badge || '', visible: true, createdAt: now - (o.age ?? n) * D,
})
const TEE = 'Soft, heavy-weight cotton with a relaxed oversized fit. Pre-shrunk, colour-fast print. Made for everyday wear.'
const SHIRT = 'Smart yet relaxed. Breathable fabric, clean stitching and a fit that works with sneakers or sandals.'
const HOOD = 'Thick fleece inside, boxy streetwear fit, ribbed cuffs and hem. Stay cozy without losing the vibe.'
const PANTS = 'Relaxed fit with durable fabric and roomy pockets. Pair with a tee or hoodie for an instant fit.'
const SHOE = 'Chunky cushioned sole, lightweight upper and all-day comfort. Step out in style.'
const COMBO = 'Two-piece or multi-pack combo picked to look good together, at a better price than buying separately.'
const c = (name, hex) => ({ name, hex })

export const seed = {
  version: 1,
  updatedAt: now,
  brand: { name: 'Boyzz Adda', tagline: 'Your Style. Your Rules.' },
  announcement: { enabled: true, text: 'Fresh drops every week. Visit the store or DM us on WhatsApp to grab yours.' },
  hero: {
    eyebrow: 'MEN\'S FASHION • NEW DROP',
    line1: 'Own your', line2: 'Everyday style.',
    sub: 'Fresh fits. Better combos. Affordable prices.',
    cta: { label: 'Shop the collection', link: '/shop' },
    strip: ['Men\'s Fashion', 'Style without limits'],
    posters: ['demo:tee:black:scribble', 'demo:shirt:cream', 'demo:hoodie:black:dream'],
    background: '',
  },
  marquee: ['Fresh fits', 'Better combos', 'No limits', 'Affordable prices', 'Gen-Z approved', 'Own your style'],
  statement: 'We don\'t follow trends. We drop them.',
  combo: { title: 'Combo Zone', sub: 'More Style. Less Price.', cta: 'Grab combos', link: '/c/combo-offers', image: 'demo:combo:black:scribble' },
  stats: [{ value: 24, suffix: '+', label: 'Styles in store' }, { value: 6, suffix: '', label: 'Categories' }, { value: 10, suffix: 'K+', label: 'Fits sold' }, { value: 100, suffix: '%', label: 'Gen-Z approved' }],
  banner: { title: 'Style without limits', sub: 'Join the Boyzz Adda movement.', cta: 'Explore now', link: '/shop', image: '' },
  categories: [
    { id: 'c1', slug: 'combo-offers', name: 'Combo Offers', tagline: 'Best Value Deals', image: 'demo:combo:black:scribble', order: 1, visible: true },
    { id: 'c2', slug: 't-shirts', name: 'T-Shirts', tagline: 'Cool & Casual', image: 'demo:tee:black:scribble', order: 2, visible: true },
    { id: 'c3', slug: 'shirts', name: 'Shirts', tagline: 'Smart & Stylish', image: 'demo:shirt:forest:plaid', order: 3, visible: true },
    { id: 'c4', slug: 'hoodies', name: 'Hoodies', tagline: 'Stay Cozy', image: 'demo:hoodie:black', order: 4, visible: true },
    { id: 'c5', slug: 'pants', name: 'Pants', tagline: 'Cargos & More', image: 'demo:pants:olive', order: 5, visible: true },
    { id: 'c6', slug: 'footwear', name: 'Footwear', tagline: 'Step in Style', image: 'demo:shoe:white', order: 6, visible: true },
  ],
  products: [
    P('Oversized Graphic Tee', 't-shirts', 799, 999, 'demo:tee:black:scribble', { desc: TEE, trending: true, isNew: true, age: 1, colors: [c('Black', '#181818'), c('White', '#ececec')], images: ['demo:tee:black:scribble', 'demo:tee:white:scribble'] }),
    P('Boyzz Logo Tee', 't-shirts', 599, 799, 'demo:tee:white:boyzz', { desc: TEE, isNew: true, age: 2, colors: [c('White', '#ececec'), c('Black', '#181818')], images: ['demo:tee:white:boyzz', 'demo:tee:black:boyzz'] }),
    P('Los Angeles Tee', 't-shirts', 699, 899, 'demo:tee:white:text=LOS ANGELES', { desc: TEE, isNew: true, age: 3 }),
    P('Acid Grey Tee', 't-shirts', 749, 949, 'demo:tee:grey:scribble', { desc: TEE, age: 12 }),
    P('Drop Shoulder Tee', 't-shirts', 649, 849, 'demo:tee:olive:boyzz', { desc: TEE, age: 14 }),
    P('Casual Linen Shirt', 'shirts', 849, 999, 'demo:shirt:cream', { desc: SHIRT, trending: true, isNew: true, age: 4, colors: [c('Cream', '#e4d9c0'), c('Sand', '#c9b48a')] }),
    P('Checked Flannel Shirt', 'shirts', 999, 1299, 'demo:shirt:blue:plaid', { desc: SHIRT, isNew: true, age: 5 }),
    P('Forest Check Shirt', 'shirts', 949, 1199, 'demo:shirt:forest:plaid', { desc: SHIRT, age: 15 }),
    P('Cuban Collar Shirt', 'shirts', 899, 1099, 'demo:shirt:black', { desc: SHIRT, age: 16 }),
    P('Streetwear Hoodie', 'hoodies', 1199, 1599, 'demo:hoodie:black', { desc: HOOD, trending: true, isNew: true, age: 6, colors: [c('Black', '#181818'), c('Cream', '#e4d9c0'), c('Maroon', '#6b1f2a')] }),
    P('Dream Big Hoodie', 'hoodies', 1249, 1599, 'demo:hoodie:black:dream', { desc: HOOD, age: 17 }),
    P('Cream Pullover Hoodie', 'hoodies', 1299, 1699, 'demo:hoodie:cream', { desc: HOOD, isNew: true, age: 7 }),
    P('Maroon Hoodie', 'hoodies', 1149, 1499, 'demo:hoodie:maroon', { desc: HOOD, isNew: true, age: 8 }),
    P('Cargo Pants', 'pants', 999, 1249, 'demo:pants:olive', { desc: PANTS, trending: true, age: 9, sizes: ['28', '30', '32', '34', '36'], colors: [c('Olive', '#515d3a'), c('Khaki', '#b29c6c')] }),
    P('Baggy Denim', 'pants', 1099, 1399, 'demo:pants:denim', { desc: PANTS, age: 18, sizes: ['28', '30', '32', '34', '36'] }),
    P('Street Joggers', 'pants', 799, 999, 'demo:pants:black', { desc: PANTS, age: 19, sizes: ['S', 'M', 'L', 'XL'] }),
    P('Khaki Cargo Shorts', 'pants', 699, 899, 'demo:pants:khaki', { desc: PANTS, age: 20, sizes: ['28', '30', '32', '34'] }),
    P('Chunky Sneakers', 'footwear', 1799, 2299, 'demo:shoe:black', { desc: SHOE, age: 10, sizes: ['6', '7', '8', '9', '10', '11'] }),
    P('Retro Runner', 'footwear', 1999, 2499, 'demo:shoe:grey', { desc: SHOE, age: 21, sizes: ['6', '7', '8', '9', '10', '11'] }),
    P('Everyday Slides', 'footwear', 499, 699, 'demo:shoe:navy', { desc: SHOE, age: 22, sizes: ['6', '7', '8', '9', '10'] }),
    P('Tee + Cargo Combo', 'combo-offers', 1599, 1999, 'demo:combo:black:scribble', { desc: COMBO, isNew: true, trending: false, age: 11, sizes: ['S', 'M', 'L', 'XL'] }),
    P('Hoodie + Joggers Combo', 'combo-offers', 1899, 2399, 'demo:combo:maroon', { desc: COMBO, age: 23 }),
    P('3 Tee Pack', 'combo-offers', 1499, 2099, 'demo:combo:white:boyzz', { desc: COMBO, age: 24 }),
    P('Shirt + Pants Combo', 'combo-offers', 1699, 2199, 'demo:combo:cream', { desc: COMBO, age: 25 }),
  ],
  about: {
    title: 'Built for the ones who do it their way.',
    story: [
      'Boyzz Adda started with a simple idea: great street style should not cost a fortune. We pick fits that look good, feel good and stay easy on the pocket.',
      'From oversized tees and cargos to hoodies, shirts and sneakers, every piece is chosen for the Gen-Z crowd that wants to stand out without trying too hard.',
      'Walk in, try it on, and walk out with a fit you actually love. That is the Boyzz Adda way.',
    ],
    values: [{ title: 'Affordable. Always.', text: 'Honest prices and real combo deals.' }, { title: 'Fresh drops', text: 'New styles landing every week.' }, { title: 'Made for Gen-Z', text: 'Fits and cuts that match the way you dress.' }],
    image: '',
  },
  faqs: [
    { q: 'Is this an online store?', a: 'This website shows our collection. To buy, visit the store or message us on WhatsApp and we will help you out.' },
    { q: 'How do I know the price of a product?', a: 'The price shown is the store price. Tap "Enquire on WhatsApp" on any product for the latest price and sizes.' },
    { q: 'Do you have my size?', a: 'Most styles come from S to XL, pants from 28 to 36 and shoes from 6 to 11. Message us if you need something specific.' },
    { q: 'How often do you add new styles?', a: 'Every week. Check New Arrivals and follow us on Instagram for drops.' },
  ],
  contact: { phone: '+91 90000 00000', whatsapp: '919000000000', email: 'hello@boyzzadda.in', address: 'Boyzz Adda, Main Road, Your City, India', hours: 'Mon–Sun, 10:00 AM – 9:00 PM', map: '' },
  social: { instagram: 'https://instagram.com/', youtube: 'https://youtube.com/', whatsapp: '', snapchat: '' },
  footer: { blurb: 'Your Style. Your Rules.', subscribeText: 'Get drops first', subscribeButton: 'Join on WhatsApp' },
  pages: [
    { slug: 'privacy', title: 'Privacy Policy', body: ['This website is a showcase of Boyzz Adda products. We do not sell online and we do not collect payments or accounts here.', 'If you message us on WhatsApp, call or email, we only use your details to reply to you.', 'Your saved items (hearts) are stored only in your own browser and never sent to us.'] },
    { slug: 'terms', title: 'Terms & Conditions', body: ['Product photos, prices and availability on this website are for display and may change without notice.', 'Please confirm the latest price and stock with the store before visiting.', 'All brand names, logos and images belong to their respective owners.'] },
  ],
}
