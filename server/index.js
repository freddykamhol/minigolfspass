import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import nodemailer from 'nodemailer'
import sharp from 'sharp'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'minigolf-admin-secret-key-change-in-production'

// Middleware
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads', 'gallery')
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true })
}

// SQLite Database setup
const db = new Database(path.join(__dirname, 'data.db'))
db.pragma('journal_mode = WAL')

// Create tables
db.exec(`
	CREATE TABLE IF NOT EXISTS admin_users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL
	);

	CREATE TABLE IF NOT EXISTS inquiries (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		vorname TEXT NOT NULL,
		nachname TEXT NOT NULL,
		email TEXT NOT NULL,
		betreff TEXT NOT NULL,
		nachricht TEXT NOT NULL,
		rueckruf INTEGER DEFAULT 0,
		datum TEXT,
		uhrzeit TEXT,
		read INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS gallery_categories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT UNIQUE NOT NULL,
		sort_order INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS gallery_images (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		category_id INTEGER NOT NULL,
		filename TEXT NOT NULL,
		original_name TEXT,
		sort_order INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (category_id) REFERENCES gallery_categories(id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS opening_hours (
		day_key TEXT PRIMARY KEY,
		active INTEGER DEFAULT 0,
		time_from TEXT,
		time_to TEXT
	);

	CREATE TABLE IF NOT EXISTS hours_settings (
		key TEXT PRIMARY KEY,
		value TEXT NOT NULL
	);
`)

// Migrate: add valid_from if missing from existing DB
try {
	db.exec(`INSERT OR IGNORE INTO hours_settings (key, value) VALUES ('valid_from', '')`)
} catch {}

// Seed default admin user if not exists
const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin')
if (!existingAdmin) {
	const hash = bcrypt.hashSync('#20MiniGolf26,!', 10)
	db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run('admin', hash)
	console.log('Default admin user created')
}

// Seed default opening hours if empty
const hoursCount = db.prepare('SELECT COUNT(*) as count FROM opening_hours').get()
if (hoursCount.count === 0) {
	const defaultHours = [
		{ key: 'montag', active: 0, from: '', to: '' },
		{ key: 'dienstag', active: 0, from: '', to: '' },
		{ key: 'mittwoch', active: 0, from: '', to: '' },
		{ key: 'donnerstag', active: 0, from: '', to: '' },
		{ key: 'freitag', active: 1, from: '14:00', to: '18:00' },
		{ key: 'samstag', active: 1, from: '13:00', to: '20:00' },
		{ key: 'sonntag', active: 1, from: '12:00', to: '19:00' },
		{ key: 'feiertags', active: 1, from: '12:00', to: '19:00' },
	]
	const insertHour = db.prepare('INSERT INTO opening_hours (day_key, active, time_from, time_to) VALUES (?, ?, ?, ?)')
	for (const h of defaultHours) {
		insertHour.run(h.key, h.active, h.from, h.to)
	}
	console.log('Default opening hours seeded')
}

// Multer config for gallery uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => cb(null, uploadsDir),
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
		const ext = path.extname(file.originalname)
		cb(null, uniqueSuffix + ext)
	}
})
const upload = multer({
	storage,
	limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
	fileFilter: (req, file, cb) => {
		const allowed = /jpeg|jpg|png|gif|webp/
		const ext = allowed.test(path.extname(file.originalname).toLowerCase())
		const mime = allowed.test(file.mimetype)
		cb(null, ext && mime)
	}
})

// Auth middleware
function authMiddleware(req, res, next) {
	const authHeader = req.headers.authorization
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({ error: 'Nicht autorisiert' })
	}
	try {
		const token = authHeader.split(' ')[1]
		const decoded = jwt.verify(token, JWT_SECRET)
		req.user = decoded
		next()
	} catch {
		return res.status(401).json({ error: 'Token ungültig oder abgelaufen' })
	}
}

// ==================== AUTH ROUTES ====================

app.post('/api/admin/login', (req, res) => {
	const { username, password } = req.body
	if (!username || !password) {
		return res.status(400).json({ error: 'Benutzername und Passwort erforderlich' })
	}
	const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username)
	if (!user || !bcrypt.compareSync(password, user.password_hash)) {
		return res.status(401).json({ error: 'Ungültige Zugangsdaten' })
	}
	const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' })
	res.json({ token, username: user.username })
})

app.get('/api/admin/me', authMiddleware, (req, res) => {
	res.json({ username: req.user.username })
})

// ==================== INQUIRIES ROUTES ====================

app.get('/api/admin/inquiries', authMiddleware, (req, res) => {
	const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all()
	res.json(inquiries.map(i => ({ ...i, read: !!i.read, rueckruf: !!i.rueckruf })))
})

app.patch('/api/admin/inquiries/:id/read', authMiddleware, (req, res) => {
	db.prepare('UPDATE inquiries SET read = 1 WHERE id = ?').run(req.params.id)
	res.json({ success: true })
})

app.delete('/api/admin/inquiries/:id', authMiddleware, (req, res) => {
	db.prepare('DELETE FROM inquiries WHERE id = ?').run(req.params.id)
	res.json({ success: true })
})

// Public: submit inquiry (also saves to DB now)
app.post('/api/contact', async (req, res) => {
	const { vorname, nachname, email, betreff, nachricht, rueckruf, datum, uhrzeit } = req.body

	if (!vorname || !nachname || !email || !betreff || !nachricht) {
		return res.status(400).json({ error: 'Alle Pflichtfelder müssen ausgefüllt werden.' })
	}

	// Save to database
	db.prepare(
		'INSERT INTO inquiries (vorname, nachname, email, betreff, nachricht, rueckruf, datum, uhrzeit) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
	).run(vorname, nachname, email, betreff, nachricht, rueckruf ? 1 : 0, datum || null, uhrzeit || null)

	// Send emails if SMTP is configured
	if (process.env.SMTP_HOST && process.env.SMTP_USER) {
		try {
			const transporter = nodemailer.createTransport({
				host: process.env.SMTP_HOST,
				port: parseInt(process.env.SMTP_PORT || '587'),
				secure: process.env.SMTP_SECURE === 'true',
				auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
			})

			await transporter.sendMail({
				from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
				to: process.env.SMTP_TO || 'info@minigolfspass.de',
				replyTo: email,
				subject: `[Kontaktformular] ${betreff}`,
				text: `Neue Kontaktanfrage von ${vorname} ${nachname}\n\nE-Mail: ${email}\nBetreff: ${betreff}\n\nNachricht:\n${nachricht}`,
			})

			await transporter.sendMail({
				from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
				to: email,
				subject: 'Ihre Anfrage bei Minigolfanlage Dreiländereck',
				text: `Sehr geehrte/r ${vorname} ${nachname},\n\nvielen Dank für Ihre Anfrage. Wir werden uns schnellstmöglich bei Ihnen melden.\n\nMit freundlichen Grüßen\nIhr Team der Minigolfanlage Dreiländereck`,
			})
		} catch (err) {
			console.error('Email sending failed:', err)
		}
	}

	res.json({ success: true, message: 'Ihre Nachricht wurde erfolgreich gesendet.' })
})

// ==================== GALLERY ROUTES ====================

// Public: get all categories with images
app.get('/api/gallery', (req, res) => {
	const categories = db.prepare('SELECT * FROM gallery_categories ORDER BY sort_order ASC, created_at ASC').all()
	const images = db.prepare('SELECT * FROM gallery_images ORDER BY sort_order ASC, created_at ASC').all()

	const result = categories.map(cat => ({
		name: cat.name,
		id: cat.id,
		images: images
			.filter(img => img.category_id === cat.id)
			.map(img => `/uploads/gallery/${img.filename}`)
	}))
	res.json(result)
})

// Admin: create category
app.post('/api/admin/gallery/categories', authMiddleware, (req, res) => {
	const { name } = req.body
	if (!name?.trim()) {
		return res.status(400).json({ error: 'Kategoriename erforderlich' })
	}
	try {
		const result = db.prepare('INSERT INTO gallery_categories (name) VALUES (?)').run(name.trim())
		res.json({ id: result.lastInsertRowid, name: name.trim(), images: [] })
	} catch (e) {
		if (e.message.includes('UNIQUE')) {
			return res.status(400).json({ error: 'Kategorie existiert bereits' })
		}
		throw e
	}
})

// Admin: delete category
app.delete('/api/admin/gallery/categories/:id', authMiddleware, (req, res) => {
	// Delete associated image files
	const images = db.prepare('SELECT filename FROM gallery_images WHERE category_id = ?').all(req.params.id)
	for (const img of images) {
		const filePath = path.join(uploadsDir, img.filename)
		if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
	}
	db.prepare('DELETE FROM gallery_categories WHERE id = ?').run(req.params.id)
	res.json({ success: true })
})

// Admin: upload images to category (auto-converts to WebP)
app.post('/api/admin/gallery/categories/:id/images', authMiddleware, upload.array('images', 50), async (req, res) => {
	const categoryId = parseInt(req.params.id)
	const cat = db.prepare('SELECT id FROM gallery_categories WHERE id = ?').get(categoryId)
	if (!cat) {
		return res.status(404).json({ error: 'Kategorie nicht gefunden' })
	}

	const insertImage = db.prepare('INSERT INTO gallery_images (category_id, filename, original_name) VALUES (?, ?, ?)')
	const inserted = []

	for (const file of req.files) {
		try {
			const webpFilename = path.parse(file.filename).name + '.webp'
			const inputPath = path.join(uploadsDir, file.filename)
			const outputPath = path.join(uploadsDir, webpFilename)

			await sharp(inputPath)
				.webp({ quality: 82, effort: 4 })
				.toFile(outputPath)

			// Originaldatei löschen
			fs.unlinkSync(inputPath)

			const result = insertImage.run(categoryId, webpFilename, file.originalname)
			inserted.push({ id: result.lastInsertRowid, url: `/uploads/gallery/${webpFilename}` })
		} catch (err) {
			console.error(`WebP conversion failed for ${file.filename}:`, err)
			// Fallback: Original behalten wenn Konvertierung fehlschlägt
			const result = insertImage.run(categoryId, file.filename, file.originalname)
			inserted.push({ id: result.lastInsertRowid, url: `/uploads/gallery/${file.filename}` })
		}
	}
	res.json(inserted)
})

// Admin: delete single image
app.delete('/api/admin/gallery/images/:id', authMiddleware, (req, res) => {
	const img = db.prepare('SELECT filename FROM gallery_images WHERE id = ?').get(req.params.id)
	if (img) {
		const filePath = path.join(uploadsDir, img.filename)
		if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
	}
	db.prepare('DELETE FROM gallery_images WHERE id = ?').run(req.params.id)
	res.json({ success: true })
})

// ==================== OPENING HOURS ROUTES ====================

// Public
app.get('/api/hours', (req, res) => {
	const hours = db.prepare('SELECT * FROM opening_hours').all()
	const result = {}
	for (const h of hours) {
		result[h.day_key] = { active: !!h.active, from: h.time_from || '', to: h.time_to || '' }
	}
	const validFromRow = db.prepare("SELECT value FROM hours_settings WHERE key = 'valid_from'").get()
	const validFrom = validFromRow?.value || ''
	res.json({ hours: result, validFrom })
})

// Admin: update all hours + valid_from
app.put('/api/admin/hours', authMiddleware, (req, res) => {
	const { hours, validFrom } = req.body
	if (!hours || typeof hours !== 'object') {
		return res.status(400).json({ error: 'Ungültiges Format' })
	}
	const upsert = db.prepare(`
		INSERT INTO opening_hours (day_key, active, time_from, time_to)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(day_key) DO UPDATE SET active = excluded.active, time_from = excluded.time_from, time_to = excluded.time_to
	`)
	const updateAll = db.transaction((data, vf) => {
		for (const [key, val] of Object.entries(data)) {
			upsert.run(key, val.active ? 1 : 0, val.from || '', val.to || '')
		}
		db.prepare(`
			INSERT INTO hours_settings (key, value) VALUES ('valid_from', ?)
			ON CONFLICT(key) DO UPDATE SET value = excluded.value
		`).run(vf || '')
	})
	updateAll(hours, validFrom)
	res.json({ success: true })
})

// Serve static frontend in production
const distPath = path.join(__dirname, '..', 'dist')
if (fs.existsSync(distPath)) {
	app.use(express.static(distPath))
	app.get('/{*path}', (req, res) => {
		res.sendFile(path.join(distPath, 'index.html'))
	})
}

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`)
})