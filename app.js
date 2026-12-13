import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DIST_DIR = path.join(__dirname, 'dist')
const INDEX_HTML = path.join(DIST_DIR, 'index.html')

// Alle Routen der Anwendung
const ROUTES = [
	'/',
	'/unsere-anlage',
	'/galerie',
	'/spielpreise',
	'/speisekarte',
	'/platzordnung',
	'/spielregeln',
	'/events',
	'/kontakt',
	'/impressum',
	'/datenschutz',
	'/cookies',
	'/admin/login',
	'/admin/dashboard',
]

if (!fs.existsSync(INDEX_HTML)) {
	console.error('❌ dist/index.html nicht gefunden. Bitte zuerst "npm run build" ausführen.')
	process.exit(1)
}

const html = fs.readFileSync(INDEX_HTML, 'utf-8')
let created = 0

for (const route of ROUTES) {
	if (route === '/') continue // index.html existiert bereits

	const filePath = path.join(DIST_DIR, route.replace(/^\//, ''), 'index.html')
	const dir = path.dirname(filePath)

	if (!fs.existsSync(dir)) {
		fs.mkdirSync(dir, { recursive: true })
	}

	fs.writeFileSync(filePath, html, 'utf-8')
	created++
	console.log(`✅ ${route} → ${path.relative(DIST_DIR, filePath)}`)
}

console.log(`\n🎉 ${created} HTML-Seiten im dist/-Ordner erstellt.`)
console.log('💡 Füge "node app.js" nach "vite build" hinzu oder nutze "npm run build:full"')