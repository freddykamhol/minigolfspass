import { useCallback, useEffect, useRef, useState } from 'react'
import EventCancellationModal from './EventCancellationModal'
import { alternativeDateText, CANCELLATION_REASONS } from '../../../shared/eventCancellation'

function ContactModal({ reservation, onClose, returnFocus }) {
	const dialog = useRef(null)
	useEffect(() => {
		const element = dialog.current
		const trigger = returnFocus.current
		element.showModal()
		return () => { element.close(); queueMicrotask(() => trigger?.focus()) }
	}, [returnFocus])
	return <dialog ref={dialog} className="event-contact-modal" aria-labelledby="event-contact-title" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
		<div className="event-modal-content">
			<h2 id="event-contact-title">{reservation.vorname} {reservation.nachname}</h2>
			<p>Telefonnummer<br /><a href={`tel:${reservation.telefon.replace(/[^+\d]/g, '')}`}>{reservation.telefon}</a></p>
			<p>E-Mail<br /><a href={`mailto:${reservation.email}`}>{reservation.email}</a></p>
			<button className="btn btn-primary" onClick={onClose} autoFocus>Schließen</button>
		</div>
	</dialog>
}

function EventEditor({ event, onSave, onCancel, saving }) {
	const [preview, setPreview] = useState(event?.cover_image || '')
	const objectUrl = useRef(null)
	const [fileError, setFileError] = useState('')
	useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current) }, [])
	function selectFile(e) {
		if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
		const file = e.target.files[0]
		if (file?.size > 10 * 1024 * 1024) {
			setFileError('Das Titelbild darf maximal 10 MB groß sein.')
			e.target.value = ''
			setPreview(event?.cover_image || '')
			return
		}
		setFileError('')
		objectUrl.current = file ? URL.createObjectURL(file) : null
		setPreview(objectUrl.current || event?.cover_image || '')
	}
	const [today] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()))
	return <form className="contact-form event-editor" onSubmit={e => { e.preventDefault(); onSave(new FormData(e.currentTarget)) }}>
		<h2>{event ? 'Veranstaltung bearbeiten' : 'Veranstaltung erstellen'}</h2>
		<fieldset disabled={saving} className="event-form-fields">
			<div className="form-group"><label htmlFor="event-title">Titel *</label><input id="event-title" name="title" maxLength={200} defaultValue={event?.title || ''} required /></div>
			<div className="form-group"><label htmlFor="event-cover">Titelbild {event?.cover_image ? '(zum Ersetzen auswählen)' : '*'}</label><input id="event-cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required={!event?.cover_image} onChange={selectFile} /><small>JPG, PNG, WebP oder GIF · maximal 10 MB</small></div>
			{fileError && <p className="form-error" role="alert">{fileError}</p>}
			{preview && <img className="event-cover-preview" src={preview} alt="Vorschau des Titelbilds" />}
			<div className="form-row">
				<div className="form-group"><label htmlFor="event-required">Reservierungspflicht *</label><select id="event-required" name="reservation_required" defaultValue={String(!!event?.reservation_required)}><option value="false">Nein – freiwillige Reservierung</option><option value="true">Ja – Reservierung erforderlich</option></select></div>
				<div className="form-group"><label htmlFor="event-capacity">Maximale Personenanzahl *</label><input id="event-capacity" name="max_persons" type="number" min={Math.max(1, event?.reserved_persons || 0)} max="100000" step="1" defaultValue={event?.max_persons || ''} required /></div>
			</div>
			<div className="form-group"><label htmlFor="event-description">Beschreibung *</label><textarea id="event-description" name="description" rows={7} maxLength={20000} defaultValue={event?.description || ''} required /></div>
			<div className="form-group"><label htmlFor="event-publish">Veröffentlichen ab *</label><input id="event-publish" name="publish_from" type="date" defaultValue={event?.publish_from || today} required /><small>Ab diesem Datum um 00:00 Uhr (Europe/Berlin) auf der Events-Seite sichtbar. Veranstaltungsdatum und Uhrzeit bitte in der Beschreibung angeben.</small></div>
			<div className="event-actions"><button className="btn btn-primary" type="submit">{saving ? 'Wird gespeichert …' : 'Veranstaltung speichern'}</button><button className="btn btn-secondary" type="button" onClick={onCancel}>Abbrechen</button></div>
		</fieldset>
	</form>
}

export default function AdminEvents({ authFetch }) {
	const [events, setEvents] = useState([])
	const [selected, setSelected] = useState(null)
	const [editor, setEditor] = useState(null)
	const [contact, setContact] = useState(null)
	const contactTrigger = useRef(null)
	const cancellationTrigger = useRef(null)
	const [cancelling, setCancelling] = useState(false)
	const [editingAlternative, setEditingAlternative] = useState(false)
	const [loading, setLoading] = useState(true)
	const [detailLoading, setDetailLoading] = useState(false)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const busy = useRef(false)
	const detailRequest = useRef(0)

	const request = useCallback(async (url, options) => {
		const res = await authFetch(url, options)
		const data = await res.json()
		if (!res.ok) throw new Error(data.error || 'Die Anfrage ist fehlgeschlagen.')
		return data
	}, [authFetch])
	const loadEvents = useCallback(async () => {
		try { setEvents(await request('/api/admin/events')); setError('') }
		catch (err) { setError(err.message) }
		finally { setLoading(false) }
	}, [request])
	useEffect(() => {
		let active = true
		request('/api/admin/events')
			.then(data => { if (active) setEvents(data) })
			.catch(err => { if (active) setError(err.message) })
			.finally(() => { if (active) setLoading(false) })
		return () => { active = false }
	}, [request])

	const pendingCancellations = selected?.reservations.filter(reservation => reservation.cancellation_status === 'pending').length || 0
	const failedCancellations = selected?.reservations.filter(reservation => reservation.cancellation_status === 'failed').length || 0
	const selectedId = selected?.id
	useEffect(() => {
		if (!pendingCancellations || !selectedId) return
		let active = true
		const timer = setInterval(() => {
			request(`/api/admin/events/${selectedId}`)
				.then(data => { if (active) setSelected(data) })
				.catch(err => { if (active) setError(err.message) })
		}, 2000)
		return () => { active = false; clearInterval(timer) }
	}, [pendingCancellations, selectedId, request])

	async function cancelEvent(payload) {
		const event = await request(`/api/admin/events/${selected.id}/cancel`, { method: 'POST', body: JSON.stringify(payload) })
		setEvents(previous => previous.map(item => item.id === event.id ? event : item))
		setCancelling(false)
		setNotice('Veranstaltung abgesagt. Der Versand der Absagemails wurde gestartet.')
		await openEvent(event.id)
	}
	async function updateAlternative(payload) {
		const event = await request(`/api/admin/events/${selected.id}/alternative`, { method: 'PUT', body: JSON.stringify(payload) })
		setEvents(previous => previous.map(item => item.id === event.id ? event : item))
		setEditingAlternative(false)
		setNotice('Ausweichtermin auf der Veranstaltungsseite aktualisiert.')
		await openEvent(event.id)
	}

	async function retryCancellations() {
		if (busy.current) return
		busy.current = true
		setSaving(true)
		setError('')
		try {
			await request(`/api/admin/events/${selected.id}/cancel/retry`, { method: 'POST' })
			await openEvent(selected.id)
		} catch (err) { setError(err.message) }
		finally { busy.current = false; setSaving(false) }
	}

	async function openEvent(id) {
		const requestNumber = ++detailRequest.current
		setDetailLoading(true)
		setError('')
		setEditor(null)
		try {
			const data = await request(`/api/admin/events/${id}`)
			if (requestNumber === detailRequest.current) setSelected(data)
		} catch (err) { if (requestNumber === detailRequest.current) setError(err.message) }
		finally { if (requestNumber === detailRequest.current) setDetailLoading(false) }
	}
	async function saveEvent(formData) {
		if (busy.current) return
		busy.current = true
		setSaving(true)
		setError('')
		setNotice('')
		try {
			const saved = await request(`/api/admin/events${editor.id ? `/${editor.id}` : ''}`, { method: editor.id ? 'PUT' : 'POST', body: formData })
			setEvents(previous => [saved, ...previous.filter(event => event.id !== saved.id)])
			setEditor(null)
			setNotice('Veranstaltung gespeichert.')
			await openEvent(saved.id)
		} catch (err) { setError(err.message) }
		finally { setSaving(false); busy.current = false }
	}
	async function deleteEvent() {
		if (busy.current || !confirm(`„${selected.title}“ und alle zugehörigen Reservierungen endgültig löschen?`)) return
		busy.current = true
		setSaving(true)
		setError('')
		try {
			await request(`/api/admin/events/${selected.id}`, { method: 'DELETE' })
			setEvents(previous => previous.filter(event => event.id !== selected.id))
			setSelected(null)
			setNotice('Veranstaltung gelöscht.')
		} catch (err) { setError(err.message) }
		finally { setSaving(false); busy.current = false }
	}

	return <div className="admin-section admin-events">
		<div className="event-admin-heading"><h2>Veranstaltungen</h2>{!editor && !selected && <button className="btn btn-primary" disabled={detailLoading} onClick={() => { setEditor({}); setNotice(''); setError('') }}>Veranstaltung erstellen</button>}</div>
		{error && <p className="form-error" role="alert">{error}</p>}
		{notice && <p className="event-success" role="status">{notice}</p>}
		{detailLoading && <p role="status">Veranstaltung wird geladen …</p>}
		{editor ? <EventEditor key={editor.id || 'new'} event={editor.id ? editor : null} onSave={saveEvent} onCancel={() => { setEditor(null); setError('') }} saving={saving} /> : selected ? <>
			<div className="event-actions"><button className="btn btn-secondary" disabled={saving || detailLoading} onClick={() => { setSelected(null); setNotice(''); loadEvents() }}>← Alle Veranstaltungen</button>{!selected.cancelled_at && <><button className="btn btn-secondary" disabled={saving || detailLoading} onClick={() => { setEditor(selected); setNotice('') }}>Bearbeiten</button><button className="btn event-cancel-button" disabled={saving || detailLoading} onClick={e => { cancellationTrigger.current = e.currentTarget; setCancelling(true) }}>Veranstaltung absagen</button></>}<button className="btn-danger-sm" disabled={saving || detailLoading || pendingCancellations > 0} onClick={deleteEvent}>Veranstaltung löschen</button></div>
			<article className="event-admin-detail">
				{selected.cover_image && <img className="event-cover-preview" src={selected.cover_image} alt="" />}
				<h3>{selected.title}</h3>
				{selected.cancelled_at && <div className="event-cancelled-notice"><strong>Abgesagt · {CANCELLATION_REASONS[selected.cancellation_reason]?.label}</strong><p>{selected.cancellation_message}</p><p>{alternativeDateText(selected)}</p><button className="btn btn-secondary" disabled={pendingCancellations > 0} onClick={e => { cancellationTrigger.current = e.currentTarget; setEditingAlternative(true) }}>Ausweichtermin aktualisieren</button><p role="status">Absagemails: {selected.reservations.filter(reservation => reservation.cancellation_status === 'sent').length} versendet · {pendingCancellations} ausstehend · {failedCancellations} fehlgeschlagen</p>{failedCancellations > 0 && <button className="btn btn-secondary" disabled={saving || pendingCancellations > 0} onClick={retryCancellations}>Fehlgeschlagene Absagemails erneut senden</button>}</div>}
				<p>{selected.reservation_required ? 'Reservierung erforderlich' : 'Reservierung freiwillig'} · {selected.published ? 'Veröffentlicht' : 'Geplant'}{selected.publish_from && ` ab ${new Date(`${selected.publish_from}T12:00:00`).toLocaleDateString('de-DE')}`}</p>
				<p className="event-description">{selected.description}</p>
				<div className="event-admin-heading"><h3>Reservierungen: {selected.reserved_persons} / {selected.max_persons || '∞'} Personen</h3><button className="btn btn-secondary" disabled={detailLoading} onClick={() => openEvent(selected.id)}>Aktualisieren</button></div>
				{selected.reservations.length === 0 ? <p className="admin-empty">Noch keine Reservierungen vorhanden.</p> : <div className="event-table-scroll"><table className="event-reservations-table">
					<thead><tr><th scope="col">Vorname Nachname</th><th scope="col">Anzahl Personen</th><th scope="col">Bemerkung</th><th scope="col">Kontakt</th></tr></thead>
					<tbody>{selected.reservations.map(reservation => <tr key={reservation.id}>
						<td><strong>{reservation.vorname} {reservation.nachname}</strong><small>Reservierung #{reservation.id}</small>{!selected.cancelled_at && reservation.confirmation_status !== 'sent' && <small className="event-mail-warning">{reservation.confirmation_status === 'failed' ? 'Bestätigungsmail nicht versendet' : 'Bestätigungsmail ausstehend'}</small>}{selected.cancelled_at && <small className={reservation.cancellation_status === 'failed' ? 'event-mail-warning' : ''}>Absagemail: {({ sent: 'versendet', failed: 'fehlgeschlagen', pending: 'ausstehend' })[reservation.cancellation_status] || 'ausstehend'}</small>}</td>
						<td>{reservation.persons}</td><td className="event-reservation-notes">{reservation.notes || '–'}</td><td><button className="btn btn-secondary" onClick={e => { contactTrigger.current = e.currentTarget; setContact(reservation) }}>Kontakt</button></td>
					</tr>)}</tbody>
				</table></div>}
			</article>
		</> : <>
			{loading ? <p role="status">Veranstaltungen werden geladen …</p> : <>
				<button className="btn btn-secondary event-refresh" disabled={detailLoading} onClick={() => { setLoading(true); loadEvents() }}>Aktualisieren</button>
				{!error && events.length === 0 && <p className="admin-empty">Noch keine Veranstaltungen vorhanden. Erstellen Sie Ihre erste Veranstaltung.</p>}
				<div className="events-grid" style={{ '--event-columns': Math.min(events.length, 3) || 1 }}>{events.map(event => <button className="event-card event-admin-card" key={event.id} onClick={() => { setNotice(''); openEvent(event.id) }} disabled={detailLoading}>
					{event.cover_image && <img src={event.cover_image} alt="" />}
					<div className="event-card-body"><span className="event-badge event-badge-muted">{event.cancelled_at ? 'Abgesagt' : event.published ? 'Veröffentlicht' : 'Geplant'}</span><h3>{event.title}</h3><p>Reservierungen: <strong>{event.reserved_persons} / {event.max_persons || '∞'}</strong> Personen</p>{event.reservation_required && <span className="event-badge">Reservierung erforderlich</span>}<span className="event-card-link">Veranstaltung öffnen →</span></div>
				</button>)}</div>
			</>}
		</>}
		{editingAlternative && selected && <EventCancellationModal event={selected} alternativeOnly onCancel={updateAlternative} onClose={() => setEditingAlternative(false)} returnFocus={cancellationTrigger} />}
		{cancelling && selected && <EventCancellationModal event={selected} onCancel={cancelEvent} onClose={() => setCancelling(false)} returnFocus={cancellationTrigger} />}
		{contact && <ContactModal reservation={contact} returnFocus={contactTrigger} onClose={() => setContact(null)} />}
	</div>
}
