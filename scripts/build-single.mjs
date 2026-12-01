// Butun saytni bitta SHIRINLIK-demo.html fayliga yigʻadi (fayl sifatida ochish, Telegram/Drive orqali yuborish uchun).
import { build } from 'vite'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const root = process.cwd(), out = root + '/dist-single/'
await build({ root, configFile: false, base: './', logLevel: 'warn',
  plugins: [(await import('@vitejs/plugin-react')).default(), (await import('@tailwindcss/vite')).default()],
  build: { outDir: out, emptyOutDir: true, assetsInlineLimit: 10_000_000, cssCodeSplit: false, modulePreload: false, target: 'chrome87',
    rolldownOptions: { output: { format: 'iife', codeSplitting: false } } } })
const files = readdirSync(out + 'assets')
const js = files.filter(f => f.endsWith('.js')); if (js.length !== 1) throw new Error('chunks: ' + files)
const code = readFileSync(out + 'assets/' + js[0], 'utf8')
const css = files.filter(f => f.endsWith('.css')).map(f => readFileSync(out + 'assets/' + f, 'utf8')).join('')
const icon = 'data:image/svg+xml;base64,' + readFileSync(root + '/public/favicon.svg').toString('base64')
const safe = code.split('./favicon.svg').join(icon).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')
let html = readFileSync(out + 'index.html', 'utf8')
  .replace(/<script[^>]*src=[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, '')
  .replace('./favicon.svg', () => icon)
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace(/<\/body>\s*<\/html>\s*$/, () => `<script>${safe}</script></body></html>`)
if (!html.includes('<script>' + safe.slice(0, 40))) throw new Error('skript joylanmadi')
if (/type="module"|src="\/|href="\/assets/.test(html)) throw new Error('tashqi yoʻl qoldi')
writeFileSync(root + '/SHIRINLIK-demo.html', html)
