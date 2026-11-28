import { writeFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'
globalThis.window = { crypto: webcrypto }; globalThis.crypto ??= webcrypto
const { seed } = await import('../src/shared/seed.js')
const { makeAuth } = await import('../src/shared/sha.js')
writeFileSync('public/data/site.json', JSON.stringify(seed, null, 2))
const pw = process.argv[2] || 'Boyzz@Admin2026'
writeFileSync('public/admin/auth.json', JSON.stringify(await makeAuth(pw), null, 2))
console.log('wrote public/data/site.json and public/admin/auth.json (default password:', pw + ')')
