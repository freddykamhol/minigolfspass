import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import express from 'express'
import Database from 'better-sqlite3'
import sharp from 'sharp'
import nodemailer from 'nodemailer'
import { CANCELLATION_REASONS, alternativeDateText } from '../shared/eventCancellation.js'
import { berlinDate, createEventsRouter, sendEventCancellation, sendEventConfirmation } from './events.js'

async function setup(t, options = {}) {
	const db = new Database(':memory:')
	const uploadsDir = await mkdtemp(path.join(tmpdir(), 'minigolf-events-'))
	const messages = []
	const cancellations = []
	const app = express()
	app.use(express.json())
	app.use('/api', createEventsRouter({ db, uploadsDir, today: () => '2026-12-14',
		authMiddleware: (req, res, next) => req.headers.authorization === 'Bearer test-admin' ? next() : res.status(401).json({ error: 'Nicht autorisiert' }),
		sendCancellation: async (reservation, event) => { cancellations.push({ reservation, event }); if (options.cancellationFails) throw new Error('SMTP unavailable') },
		sendConfirmation: async (reservation, event) => { messages.push({ reservation, event }); if (options.mailFails) throw new Error('SMTP unavailable') },
	}))
	const server = app.listen(0, '127.0.0.1')
	await once(server, 'listening')
	t.after(async () => { await new Promise(resolve => server.close(resolve)); db.close(); await rm(uploadsDir, { recursive: true, force: true }) })
	const base = `http://127.0.0.1:${server.address().port}/api`
	const request = async (url, opts = {}) => {
		const response = await fetch(base + url, opts)
		return { status: response.status, data: await response.json() }
	}
	const admin = { Authorization: 'Bearer test-admin' }
	const image = await sharp({ create: { width: 20, height: 20, channels: 3, background: '#40916c' } }).png().toBuffer()
	async function create(fields = {}, id, withImage = true) {
		const form = new FormData()
		const values = { title: 'Minigolf-Abend', description: 'Ab 18 Uhr\nFür die ganze Familie.', reservation_required: 'true', max_persons: '5', publish_from: '2026-12-14', ...fields }
		for (const [key, value] of Object.entries(values)) form.append(key, value)
		if (withImage) form.append('cover', new Blob([image], { type: 'image/png' }), 'cover.png')
		return request(`/admin/events${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', headers: admin, body: form })
	}
	const booking = fields => ({ vorname: 'Anna', nachname: 'Muster', email: 'anna@example.com', telefon: '+49 123 456789', persons: 2, notes: 'Ein Kinderstuhl', consent: true, request_id: randomUUID(), ...fields })
	const reserve = (id, fields) => request(`/events/${id}/reservations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) })
	return { db, uploadsDir, messages, cancellations, request, admin, create, booking, reserve }
}

test('publication uses Berlin calendar date, including winter and summer midnight', () => {
	assert.equal(berlinDate(new Date('2026-12-13T23:15:00Z')), '2026-12-14')
	assert.equal(berlinDate(new Date('2026-06-13T22:15:00Z')), '2026-06-14')
})

test('admin CRUD, WebP upload, future publication and private reservation data', async t => {
	const api = await setup(t)
	assert.equal((await api.request('/admin/events')).status, 401)
	assert.equal((await api.request('/admin/events/1')).status, 401)
	assert.equal((await api.request('/admin/events', { method: 'POST' })).status, 401)
	assert.equal((await api.request('/admin/events/1', { method: 'PUT' })).status, 401)
	assert.equal((await api.request('/admin/events/1', { method: 'DELETE' })).status, 401)
	const { data: event, status } = await api.create()
	assert.equal(status, 201)
	assert.match(event.cover_image, /^\/uploads\/events\/.+\.webp$/)
	assert.equal(event.reservation_required, true)
	assert.equal(event.remaining_persons, 5)
	const future = (await api.create({ publish_from: '2026-12-15' })).data
	assert.equal((await api.request('/events')).data.length, 1)
	assert.equal((await api.request(`/events/${future.id}`)).status, 404)
	assert.equal((await api.reserve(future.id, api.booking())).status, 404)
	assert.equal((await api.request('/admin/events', { headers: api.admin })).data.length, 2)
	const updated = await api.create({ title: 'Sommerabend', reservation_required: 'false' }, event.id, false)
	assert.equal(updated.data.title, 'Sommerabend')
	assert.equal(updated.data.cover_image, event.cover_image)
	const booking = await api.reserve(event.id, api.booking())
	assert.equal(booking.status, 201)
	assert.equal(booking.data.confirmation_status, 'sent')
	assert.equal(api.messages.length, 1)
	assert.equal(api.messages[0].event.title, 'Sommerabend')
	assert.equal(api.messages[0].reservation.persons, 2)
	const publicData = (await api.request(`/events/${event.id}`)).data
	assert.equal(publicData.reserved_persons, 2)
	assert.equal(publicData.remaining_persons, 3)
	assert.equal(JSON.stringify(publicData).includes('anna@example.com'), false)
	const adminData = (await api.request(`/admin/events/${event.id}`, { headers: api.admin })).data
	assert.equal(adminData.reservations[0].telefon, '+49 123 456789')
	assert.ok(adminData.reservations[0].consent_at)
	assert.equal(adminData.reservations[0].consent_version, 'event-reservation-v1')
	assert.equal((await api.create({ max_persons: '1' }, event.id, false)).status, 409)
	await api.create({}, event.id)
	assert.equal((await readdir(api.uploadsDir)).length, 2, 'old cover was removed')
	assert.equal((await api.request(`/admin/events/${event.id}`, { method: 'DELETE', headers: api.admin })).status, 200)
	assert.equal((await api.request(`/events/${event.id}`)).status, 404)
	assert.equal(api.db.prepare('SELECT COUNT(*) AS count FROM event_reservations').get().count, 0)
	assert.equal((await readdir(api.uploadsDir)).length, 1)
})

test('capacity is atomic across simultaneous reservations; retries do not duplicate bookings or mail', async t => {
	const api = await setup(t)
	const event = (await api.create({ max_persons: '3' })).data
	const data = api.booking()
	const first = await api.reserve(event.id, data)
	const duplicate = await api.reserve(event.id, data)
	assert.equal(first.data.reservation_id, duplicate.data.reservation_id)
	assert.equal(api.messages.length, 1)
	assert.equal((await api.reserve(event.id, { ...data, persons: 1 })).status, 409)
	const results = await Promise.all([api.reserve(event.id, api.booking({ persons: 1 })), api.reserve(event.id, api.booking({ persons: 1 }))])
	assert.deepEqual(results.map(result => result.status).sort(), [201, 409])
	assert.equal((await api.request(`/events/${event.id}`)).data.reserved_persons, 3)
	assert.equal((await api.reserve(event.id, api.booking())).status, 409)
	const second = (await api.create()).data
	assert.equal((await api.request(`/events/${second.id}`)).data.reserved_persons, 0)
})

test('reservation and event input validation rejects malformed requests without saving', async t => {
	const api = await setup(t)
	const event = (await api.create()).data
	for (const fields of [{ persons: 0 }, { persons: -1 }, { persons: 1.5 }, { persons: '2' }, { consent: false }, { consent: 'true' }, { email: 'invalid' }, { telefon: 'abc' }, { vorname: ' ' }, { notes: 'a'.repeat(2001) }, { request_id: 'bad' }]) {
		assert.equal((await api.reserve(event.id, api.booking(fields))).status, 400, JSON.stringify(fields))
	}
	for (const fields of [{ max_persons: '0' }, { max_persons: '-1' }, { max_persons: '1.5' }, { publish_from: '2026-02-30' }, { publish_from: '' }, { title: ' ' }, { reservation_required: 'yes' }]) {
		assert.equal((await api.create(fields)).status, 400, JSON.stringify(fields))
	}
	assert.equal((await api.create({}, undefined, false)).status, 400)
	assert.equal(api.db.prepare('SELECT COUNT(*) AS count FROM event_reservations').get().count, 0)
	assert.equal((await readdir(api.uploadsDir)).length, 1)
})

test('SMTP failure preserves reservation, reports failure and is safe to retry', async t => {
	const api = await setup(t, { mailFails: true })
	const event = (await api.create()).data
	const data = api.booking()
	const response = await api.reserve(event.id, data)
	assert.equal(response.status, 201)
	assert.equal(response.data.confirmation_status, 'failed')
	assert.match(response.data.message, /Plätze sind reserviert/)
	assert.equal((await api.reserve(event.id, data)).data.reservation_id, response.data.reservation_id)
	const detail = (await api.request(`/admin/events/${event.id}`, { headers: api.admin })).data
	assert.equal(detail.reserved_persons, 2)
	assert.equal(detail.reservations[0].confirmation_status, 'failed')
})

async function waitForCancellation(api, eventId) {
	for (let attempt = 0; attempt < 30; attempt++) {
		const event = (await api.request(`/admin/events/${eventId}`, { headers: api.admin })).data
		if (event.reservations.every(reservation => reservation.cancellation_status !== 'pending')) return event
		await new Promise(resolve => setImmediate(resolve))
	}
	assert.fail('Cancellation delivery did not finish')
}

const cancel = (api, id, fields = {}) => api.request(`/admin/events/${id}/cancel`, {
	method: 'POST', headers: { ...api.admin, 'Content-Type': 'application/json' },
	body: JSON.stringify({ reason: 'weather', alternative_status: 'none', ...fields }),
})

test('all cancellation reasons save standard texts; alternative dates are validated and bookings stop', async t => {
	const api = await setup(t)
	for (const reason of Object.keys(CANCELLATION_REASONS)) {
		const event = (await api.create()).data
		await api.reserve(event.id, api.booking())
		assert.equal((await api.request(`/admin/events/${event.id}/cancel`, { method: 'POST' })).status, 401)
		assert.equal((await cancel(api, event.id, { alternative_status: 'scheduled', alternative_date: '2026-02-30', alternative_time: '18:00' })).status, 400)
		assert.equal((await cancel(api, event.id, { alternative_status: 'scheduled', alternative_date: '2027-01-05', alternative_time: '25:00' })).status, 400)
		assert.equal((await cancel(api, event.id, { reason: 'invalid' })).status, 400)
		const fields = { reason, alternative_status: 'scheduled', alternative_date: '2027-01-05', alternative_time: '18:30' }
		assert.equal((await cancel(api, event.id, fields)).status, 202)
		const detail = await waitForCancellation(api, event.id)
		assert.ok(detail.cancelled_at)
		assert.equal(detail.cancellation_message, CANCELLATION_REASONS[reason].message)
		assert.equal(detail.reservations[0].cancellation_status, 'sent')
		assert.equal(detail.alternative_time, '18:30')
		assert.equal((await api.reserve(event.id, api.booking())).status, 409)
		assert.equal((await api.create({}, event.id, false)).status, 409)
		assert.equal((await api.request(`/events/${event.id}`)).data.cancelled_at, detail.cancelled_at)
		await cancel(api, event.id, fields)
	}
	assert.equal(api.cancellations.length, 4, 'repeating cancellation must not send duplicate mail')
})

test('cancellation failure retries only failed mails; later alternative-date edits are public without another mailing', async t => {
	const options = { cancellationFails: true }
	const api = await setup(t, options)
	const event = (await api.create()).data
	const other = (await api.create()).data
	await api.reserve(event.id, api.booking())
	await api.reserve(other.id, api.booking())
	await cancel(api, event.id, { alternative_status: 'pending' })
	let detail = await waitForCancellation(api, event.id)
	assert.equal(detail.reservations[0].cancellation_status, 'failed')
	assert.match(alternativeDateText(detail), /selbstständig/)
	assert.doesNotMatch(alternativeDateText(detail), /Wir informieren/)
	options.cancellationFails = false
	await api.request(`/admin/events/${event.id}/cancel/retry`, { method: 'POST', headers: api.admin })
	detail = await waitForCancellation(api, event.id)
	assert.equal(detail.reservations[0].cancellation_status, 'sent')
	await api.request(`/admin/events/${event.id}/cancel/retry`, { method: 'POST', headers: api.admin })
	assert.equal(api.cancellations.length, 2)
	const update = await api.request(`/admin/events/${event.id}/alternative`, { method: 'PUT', headers: { ...api.admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ alternative_status: 'scheduled', alternative_date: '2027-01-08', alternative_time: '17:00' }) })
	assert.equal(update.status, 200)
	assert.equal((await api.request(`/events/${event.id}`)).data.alternative_time, '17:00')
	assert.equal(api.cancellations.length, 2, 'updating the public replacement date does not mail guests again')
	assert.equal((await api.request(`/events/${other.id}`)).data.cancelled_at, null)
	assert.equal((await api.request(`/admin/events/${other.id}`, { headers: api.admin })).data.reservations[0].cancellation_status, null)
})

test('cancellation email contains escaped HTML, reason, date/time and link; pending dates prompt guests to check themselves', async t => {
	const original = { SMTP_HOST: process.env.SMTP_HOST, SMTP_USER: process.env.SMTP_USER }
	process.env.SMTP_HOST = 'smtp.example.com'
	process.env.SMTP_USER = 'test@example.com'
	const messages = []
	const transportMock = mock.method(nodemailer, 'createTransport', () => ({ sendMail: async message => messages.push(message) }))
	t.after(() => {
		transportMock.mock.restore()
		for (const [key, value] of Object.entries(original)) { if (value === undefined) delete process.env[key]; else process.env[key] = value }
	})
	const event = { id: 8, title: '<Sommerabend>', cancellation_message: CANCELLATION_REASONS.weather.message, alternative_status: 'scheduled', alternative_date: '2027-01-05', alternative_time: '18:30' }
	await sendEventCancellation({ id: 10, vorname: '<Anna>', nachname: 'Muster', persons: 3, email: 'anna@example.com' }, event)
	assert.equal(messages[0].to, 'anna@example.com')
	assert.match(messages[0].text, /05\.01\.2027 um 18:30/)
	assert.match(messages[0].html, /&lt;Anna&gt;/)
	assert.match(messages[0].html, /https:\/\/minigolfspass.de\/events\/8/)
	assert.match(messages[0].html, /Wetterbedingungen/)
	await sendEventCancellation({ id: 10, vorname: 'Anna', nachname: 'Muster', persons: 3, email: 'anna@example.com' }, { ...event, alternative_status: 'pending' })
	assert.match(messages[1].html, /selbstständig regelmäßig/)
	assert.doesNotMatch(messages[1].html, /Wir informieren Sie/)
	await sendEventConfirmation({ id: 10, vorname: '<Anna>', nachname: 'Muster', persons: 3, notes: '<Kinderstuhl>', email: 'anna@example.com' }, event)
	assert.match(messages[2].html, /Ihre Reservierung ist bestätigt/)
	assert.match(messages[2].html, /&lt;Kinderstuhl&gt;/)
	assert.match(messages[2].html, /background-color:#1b4332/)
	assert.match(messages[2].html, /Am Hakel/)
	assert.match(messages[2].text, /Anzahl Personen: 3/)

})
