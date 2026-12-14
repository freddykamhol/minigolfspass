import express from 'express'
import multer from 'multer'
import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import nodemailer from 'nodemailer'
import { renderEventEmail } from './eventEmail.js'
import { CANCELLATION_REASONS, alternativeDateText } from '../shared/eventCancellation.js'

export function berlinDate(now = new Date()) {
	return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

function mailTransport() {
	if (!process.env.SMTP_HOST || !process.env.SMTP_USER) throw new Error('SMTP ist nicht konfiguriert')
	return nodemailer.createTransport({
		host: process.env.SMTP_HOST,
		port: Number(process.env.SMTP_PORT || 587),
		secure: process.env.SMTP_SECURE === 'true',
		auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
		connectionTimeout: 10000,
		socketTimeout: 15000,
	})
}

export async function sendEventConfirmation(reservation, event) {
	await mailTransport().sendMail({
		from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
		to: reservation.email,
		subject: `Reservierungsbestätigung: ${event.title.replace(/[\r\n]/g, ' ')}`,
		html: renderEventEmail({
			heading: 'Ihre Reservierung ist bestätigt',
			name: `${reservation.vorname} ${reservation.nachname}`,
			title: event.title,
			message: 'Vielen Dank für Ihre Reservierung! Ihre Plätze sind für Sie reserviert.',
			highlightTitle: 'Ihre Reservierung im Überblick',
			highlightText: `Anzahl Personen: ${reservation.persons}\nReservierungsnummer: ${reservation.id}`,
			details: `Bemerkungen: ${reservation.notes || 'Keine'}`,
			closing: 'Wir freuen uns auf Ihren Besuch!',
		}),
		text: `Hallo ${reservation.vorname} ${reservation.nachname},\n\nvielen Dank für Ihre Reservierung!\n\nVeranstaltung: ${event.title}\nAnzahl Personen: ${reservation.persons}\nReservierungsnummer: ${reservation.id}\nBemerkungen: ${reservation.notes || 'Keine'}\n\nIhre Plätze sind reserviert. Bei Fragen oder Änderungen erreichen Sie uns unter info@minigolfspass.de oder +49 (0) 5273 – 3298771.\n\nWir freuen uns auf Ihren Besuch!\nIhr Team der Minigolfanlage Dreiländereck`,
	})
}

export async function sendEventCancellation(reservation, event) {
	const alternative = alternativeDateText(event)
	const eventUrl = `https://minigolfspass.de/events/${event.id}`
	await mailTransport().sendMail({
		from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
		to: reservation.email,
		subject: `Absage: ${event.title.replace(/[\r\n]/g, ' ')}`,
		text: `Hallo ${reservation.vorname} ${reservation.nachname},\n\nleider müssen wir „${event.title}“ absagen.\n\n${event.cancellation_message}\n\n${alternative}\n\nAktuelle Informationen: ${eventUrl}\n\nIhre bisherige Reservierung: #${reservation.id}, ${reservation.persons} Personen.\n\nBei Fragen erreichen Sie uns unter info@minigolfspass.de oder +49 (0) 5273 – 3298771.\n\nWir hoffen, Sie bald wieder bei uns begrüßen zu dürfen.\nIhr Team der Minigolfanlage Dreiländereck`,
		html: renderEventEmail({
			heading: 'Veranstaltung abgesagt',
			name: `${reservation.vorname} ${reservation.nachname}`,
			title: event.title,
			message: event.cancellation_message,
			highlightTitle: event.alternative_status === 'none' ? 'Ihre Reservierung' : 'Ihr Ausweichtermin',
			highlightText: alternative,
			details: `Bisherige Reservierung: #${reservation.id} · ${reservation.persons} Personen`,
			eventUrl,
			closing: 'Wir hoffen, Sie bald wieder bei uns begrüßen zu dürfen.',
		}),
	})
}

function fail(status, message) {
	return Object.assign(new Error(message), { status })
}

function textField(value, label, max, required = true) {
	if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
		throw fail(400, `${label}: Bitte einen gültigen Wert mit maximal ${max} Zeichen eingeben.`)
	}
	return value.trim()
}

export function createEventsRouter({ db, authMiddleware, uploadsDir, sendConfirmation = sendEventConfirmation, sendCancellation = sendEventCancellation, today = berlinDate }) {
	const router = express.Router()
	db.exec(`
		CREATE TABLE IF NOT EXISTS events (
			id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL,
			cover_image TEXT, reservation_required INTEGER DEFAULT 0, max_persons INTEGER DEFAULT 0,
			publish_from DATE, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		);
		CREATE TABLE IF NOT EXISTS event_reservations (
			id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER NOT NULL,
			vorname TEXT NOT NULL, nachname TEXT NOT NULL, email TEXT NOT NULL, telefon TEXT NOT NULL,
			persons INTEGER NOT NULL, notes TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
		);
	`)
	const columns = db.prepare('PRAGMA table_info(event_reservations)').all().map(column => column.name)
	for (const [name, type] of Object.entries({ consent_at: 'TEXT', consent_version: 'TEXT', request_id: 'TEXT', confirmation_status: "TEXT DEFAULT 'pending'", cancellation_status: 'TEXT' })) {
		if (!columns.includes(name)) db.exec(`ALTER TABLE event_reservations ADD COLUMN ${name} ${type}`)
	}
	db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS event_reservation_request ON event_reservations(request_id);
		CREATE INDEX IF NOT EXISTS event_reservation_event ON event_reservations(event_id);`)

	const eventColumns = db.prepare('PRAGMA table_info(events)').all().map(column => column.name)
	for (const [name, type] of Object.entries({ cancelled_at: 'TEXT', cancellation_reason: 'TEXT', cancellation_message: 'TEXT', alternative_status: 'TEXT', alternative_date: 'TEXT', alternative_time: 'TEXT' })) {
		if (!eventColumns.includes(name)) db.exec(`ALTER TABLE events ADD COLUMN ${name} ${type}`)
	}

	const selectEvents = `SELECT e.*, COALESCE((SELECT SUM(persons) FROM event_reservations WHERE event_id = e.id), 0) AS reserved_persons FROM events e`
	const getEvent = id => db.prepare(`${selectEvents} WHERE e.id = ?`).get(id)
	const serialize = event => ({ ...event, reservation_required: !!event.reservation_required,
		remaining_persons: event.max_persons > 0 ? Math.max(0, event.max_persons - event.reserved_persons) : null,
		published: !event.publish_from || event.publish_from <= today(),
	})
	const publicEvent = id => {
		const event = getEvent(id)
		if (!event || (event.publish_from && event.publish_from > today())) throw fail(404, 'Veranstaltung nicht gefunden.')
		return event
	}

	router.get('/events', (req, res) => {
		res.json(db.prepare(`${selectEvents} WHERE e.publish_from IS NULL OR e.publish_from <= ? ORDER BY e.publish_from DESC, e.id DESC`).all(today()).map(serialize))
	})
	router.get('/events/:id', (req, res) => res.json(serialize(publicEvent(req.params.id))))
	router.get('/admin/events', authMiddleware, (req, res) => {
		res.json(db.prepare(`${selectEvents} ORDER BY e.publish_from DESC, e.id DESC`).all().map(serialize))
	})
	router.get('/admin/events/:id', authMiddleware, (req, res) => {
		const event = getEvent(req.params.id)
		if (!event) throw fail(404, 'Veranstaltung nicht gefunden.')
		res.json({ ...serialize(event), reservations: db.prepare('SELECT * FROM event_reservations WHERE event_id = ? ORDER BY created_at DESC, id DESC').all(event.id) })
	})

	const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 6 } })
	const removeImage = async image => {
		if (image?.startsWith('/uploads/events/')) await fs.rm(path.join(uploadsDir, path.basename(image)), { force: true })
	}
	async function saveEvent(req, res) {
		const previous = req.params.id ? getEvent(req.params.id) : null
		if (req.params.id && !previous) throw fail(404, 'Veranstaltung nicht gefunden.')
		if (previous?.cancelled_at) throw fail(409, 'Abgesagte Veranstaltungen können nicht mehr bearbeitet werden.')
		const body = req.body || {}
		const title = textField(body.title, 'Titel', 200)
		const description = textField(body.description, 'Beschreibung', 20000)
		const maxPersons = Number(body.max_persons)
		if (!Number.isSafeInteger(maxPersons) || maxPersons < 1 || maxPersons > 100000) throw fail(400, 'Die maximale Personenanzahl muss zwischen 1 und 100.000 liegen.')
		if (!['true', 'false'].includes(body.reservation_required)) throw fail(400, 'Bitte die Reservierungspflicht auswählen.')
		const publishFrom = body.publish_from
		if (typeof publishFrom !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(publishFrom) || !Number.isFinite(Date.parse(publishFrom)) || new Date(publishFrom).toISOString().slice(0, 10) !== publishFrom) throw fail(400, 'Bitte ein gültiges Veröffentlichungsdatum angeben.')
		if (!req.file && !previous?.cover_image) throw fail(400, 'Bitte ein Titelbild hochladen.')
		let cover = previous?.cover_image
		if (req.file) {
			let buffer
			try {
				buffer = await sharp(req.file.buffer, { limitInputPixels: 40000000 }).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer()
			} catch {
				throw fail(400, 'Das Titelbild konnte nicht gelesen werden. Bitte eine gültige Bilddatei verwenden.')
			}
			await fs.mkdir(uploadsDir, { recursive: true })
			cover = `/uploads/events/${randomUUID()}.webp`
			await fs.writeFile(path.join(uploadsDir, path.basename(cover)), buffer)
		}
		let id
		try {
			id = db.transaction(() => {
				if (previous) {
					const current = getEvent(previous.id)
					if (!current) throw fail(404, 'Veranstaltung nicht gefunden.')
					if (current.cancelled_at) throw fail(409, 'Diese Veranstaltung wurde inzwischen abgesagt.')
					if (maxPersons < current.reserved_persons) throw fail(409, 'Die maximale Personenanzahl darf nicht unter der bereits reservierten Personenanzahl liegen.')
					db.prepare('UPDATE events SET title = ?, description = ?, cover_image = ?, reservation_required = ?, max_persons = ?, publish_from = ? WHERE id = ?')
						.run(title, description, cover, body.reservation_required === 'true' ? 1 : 0, maxPersons, publishFrom, previous.id)
					return previous.id
				}
				return db.prepare('INSERT INTO events (title, description, cover_image, reservation_required, max_persons, publish_from) VALUES (?, ?, ?, ?, ?, ?)')
					.run(title, description, cover, body.reservation_required === 'true' ? 1 : 0, maxPersons, publishFrom).lastInsertRowid
			}).immediate()
		} catch (error) {
			if (req.file) await removeImage(cover)
			throw error
		}
		if (req.file && previous?.cover_image !== cover) await removeImage(previous?.cover_image)
		res.status(previous ? 200 : 201).json(serialize(getEvent(id)))
	}
	router.post('/admin/events', authMiddleware, upload.single('cover'), saveEvent)
	router.put('/admin/events/:id', authMiddleware, upload.single('cover'), saveEvent)
	router.delete('/admin/events/:id', authMiddleware, async (req, res) => {
		const event = getEvent(req.params.id)
		if (!event) throw fail(404, 'Veranstaltung nicht gefunden.')
		if (db.prepare("SELECT id FROM event_reservations WHERE event_id = ? AND cancellation_status = 'pending'").get(event.id)) throw fail(409, 'Bitte warten Sie, bis die Absagemails verarbeitet wurden.')
		db.transaction(() => {
			db.prepare('DELETE FROM event_reservations WHERE event_id = ?').run(event.id)
			db.prepare('DELETE FROM events WHERE id = ?').run(event.id)
		}).immediate()
		await removeImage(event.cover_image)
		res.json({ success: true })
	})

	// Pending cancellation mails are persisted and resumed after a server restart.
	const processingCancellations = new Set()
	const confirmationDeliveries = new Map()
	async function deliverCancellation(eventId) {
		if (processingCancellations.has(eventId)) return
		processingCancellations.add(eventId)
		try {
			const event = getEvent(eventId)
			if (!event?.cancelled_at) return
			const reservations = db.prepare("SELECT * FROM event_reservations WHERE event_id = ? AND cancellation_status = 'pending'").all(eventId)
			for (const reservation of reservations) {
				await confirmationDeliveries.get(reservation.id)
				let status = 'sent'
				try { await sendCancellation(reservation, event) }
				catch { status = 'failed'; console.error(`Absagemail für Reservierung ${reservation.id} konnte nicht gesendet werden.`) }
				db.prepare('UPDATE event_reservations SET cancellation_status = ? WHERE id = ?').run(status, reservation.id)
			}
		} finally { processingCancellations.delete(eventId) }
	}
	function startCancellationDelivery(id) {
		void deliverCancellation(id).catch(error => console.error('Absageversand unterbrochen:', error.message))
	}
	for (const row of db.prepare("SELECT DISTINCT event_id FROM event_reservations WHERE cancellation_status = 'pending'").all()) startCancellationDelivery(row.event_id)

	function parseAlternative(body) {
		if (!['none', 'pending', 'scheduled'].includes(body.alternative_status)) throw fail(400, 'Bitte angeben, ob ein Ausweichtermin geplant ist.')
		let date = null, time = null
		if (body.alternative_status === 'scheduled') {
			date = body.alternative_date
			time = body.alternative_time
			if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || date < today()) throw fail(400, 'Bitte ein gültiges Datum ab heute für den Ausweichtermin angeben.')
			if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw fail(400, 'Bitte eine gültige Uhrzeit für den Ausweichtermin angeben.')
		}
		return { date, time }
	}

	router.post('/admin/events/:id/cancel', authMiddleware, (req, res) => {
		const body = req.body || {}
		if (!Object.hasOwn(CANCELLATION_REASONS, body.reason)) throw fail(400, 'Bitte einen Absagegrund auswählen.')
		const message = textField(body.message ?? CANCELLATION_REASONS[body.reason].message, 'Absagetext', 4000)
		const { date, time } = parseAlternative(body)
		const event = db.transaction(() => {
			const current = getEvent(req.params.id)
			if (!current) throw fail(404, 'Veranstaltung nicht gefunden.')
			if (!current.cancelled_at) {
				db.prepare('UPDATE events SET cancelled_at = ?, cancellation_reason = ?, cancellation_message = ?, alternative_status = ?, alternative_date = ?, alternative_time = ? WHERE id = ?')
					.run(new Date().toISOString(), body.reason, message, body.alternative_status, date, time, current.id)
				db.prepare("UPDATE event_reservations SET cancellation_status = 'pending' WHERE event_id = ?").run(current.id)
			}
			return getEvent(current.id)
		}).immediate()
		startCancellationDelivery(event.id)
		res.status(202).json(serialize(event))
	})
	router.put('/admin/events/:id/alternative', authMiddleware, (req, res) => {
		const event = getEvent(req.params.id)
		if (!event?.cancelled_at) throw fail(404, 'Keine abgesagte Veranstaltung gefunden.')
		if (db.prepare("SELECT id FROM event_reservations WHERE event_id = ? AND cancellation_status = 'pending'").get(event.id)) throw fail(409, 'Bitte warten Sie, bis die Absagemails verarbeitet wurden.')
		const { date, time } = parseAlternative(req.body || {})
		db.prepare('UPDATE events SET alternative_status = ?, alternative_date = ?, alternative_time = ? WHERE id = ?')
			.run(req.body.alternative_status, date, time, event.id)
		res.json(serialize(getEvent(event.id)))
	})

	router.post('/admin/events/:id/cancel/retry', authMiddleware, (req, res) => {
		const event = getEvent(req.params.id)
		if (!event?.cancelled_at) throw fail(404, 'Keine abgesagte Veranstaltung gefunden.')
		if (processingCancellations.has(event.id)) throw fail(409, 'Der Absageversand läuft noch. Bitte warten Sie einen Moment.')
		db.prepare("UPDATE event_reservations SET cancellation_status = 'pending' WHERE event_id = ? AND cancellation_status = 'failed'").run(event.id)
		startCancellationDelivery(event.id)
		res.status(202).json({ success: true })
	})

	const reserve = db.transaction((eventId, data) => {
		const event = publicEvent(eventId)
		if (event.cancelled_at) throw fail(409, 'Diese Veranstaltung wurde abgesagt. Reservierungen sind nicht mehr möglich.')
		const existing = db.prepare('SELECT * FROM event_reservations WHERE request_id = ?').get(data.request_id)
		if (existing) {
			if (existing.event_id !== event.id || ['vorname', 'nachname', 'email', 'telefon', 'persons', 'notes'].some(key => existing[key] !== data[key])) {
				throw fail(409, 'Diese Reservierungsanfrage wurde bereits mit anderen Angaben verarbeitet. Bitte laden Sie die Seite neu.')
			}
			return { reservation: existing, event, duplicate: true }
		}
		if (event.max_persons > 0 && data.persons > event.max_persons - event.reserved_persons) throw fail(409, 'Für diese Personenanzahl sind leider nicht mehr genügend Plätze frei.')
		const result = db.prepare(`INSERT INTO event_reservations (event_id, vorname, nachname, email, telefon, persons, notes, consent_at, consent_version, request_id)
			VALUES (@event_id, @vorname, @nachname, @email, @telefon, @persons, @notes, @consent_at, 'event-reservation-v1', @request_id)`)
			.run({ ...data, event_id: event.id, consent_at: new Date().toISOString() })
		return { reservation: { ...data, id: result.lastInsertRowid, confirmation_status: 'pending' }, event, duplicate: false }
	})
	router.post('/events/:id/reservations', async (req, res) => {
		const body = req.body || {}
		const data = {
			vorname: textField(body.vorname, 'Vorname', 100),
			nachname: textField(body.nachname, 'Nachname', 100),
			email: textField(body.email, 'E-Mail', 254),
			telefon: textField(body.telefon, 'Telefonnummer', 40),
			notes: textField(body.notes ?? '', 'Bemerkungen', 2000, false),
			persons: body.persons,
			request_id: body.request_id,
		}
		if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email)) throw fail(400, 'Bitte eine gültige E-Mail-Adresse eingeben.')
		if (!/^[+\d\s()/.-]{5,40}$/.test(data.telefon) || data.telefon.replace(/\D/g, '').length < 5) throw fail(400, 'Bitte eine gültige Telefonnummer eingeben.')
		if (!Number.isSafeInteger(data.persons) || data.persons < 1 || data.persons > 100000) throw fail(400, 'Bitte eine gültige Personenanzahl eingeben.')
		if (body.consent !== true) throw fail(400, 'Bitte der Verarbeitung Ihrer Daten für die Reservierung zustimmen.')
		if (typeof data.request_id !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(data.request_id)) throw fail(400, 'Ungültige Reservierungsanfrage. Bitte laden Sie die Seite neu.')
		const { reservation, event, duplicate } = reserve.immediate(req.params.id, data)
		let status = reservation.confirmation_status
		if (!duplicate) {
			const delivery = (async () => {
				try {
					await sendConfirmation(reservation, event)
					status = 'sent'
				} catch {
					status = 'failed'
					console.error(`Bestätigungsmail für Reservierung ${reservation.id} konnte nicht gesendet werden.`)
				}
				db.prepare('UPDATE event_reservations SET confirmation_status = ? WHERE id = ?').run(status, reservation.id)
			})()
			confirmationDeliveries.set(reservation.id, delivery)
			try { await delivery } finally { confirmationDeliveries.delete(reservation.id) }
		}
		res.status(duplicate ? 200 : 201).json({ success: true, reservation_id: reservation.id, confirmation_status: status,
			message: status === 'sent' ? 'Ihre Plätze sind reserviert. Eine Bestätigung wurde per E-Mail versendet.'
				: status === 'pending' ? 'Ihre Plätze sind reserviert. Die Bestätigungsmail wird gerade versendet.'
					: 'Ihre Plätze sind reserviert. Die Bestätigungsmail konnte leider nicht versendet werden. Bitte notieren Sie Ihre Reservierungsnummer; bei Fragen kontaktieren Sie uns.',
		})
	})
	router.use((error, req, res, next) => {
		if (res.headersSent) return next(error)
		if (error instanceof multer.MulterError) return res.status(400).json({ error: 'Bitte nur ein Titelbild mit maximal 10 MB hochladen.' })
		if (!error.status) console.error('Veranstaltungsanfrage fehlgeschlagen:', error.message)
		res.status(error.status || 500).json({ error: error.status ? error.message : 'Die Anfrage konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.' })
	})
	return router
}
