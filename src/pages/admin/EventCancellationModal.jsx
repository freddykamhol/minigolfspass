import { useEffect, useRef, useState } from 'react'
import { CANCELLATION_REASONS, alternativeDateText } from '../../../shared/eventCancellation'

export default function EventCancellationModal({ event, onCancel, onClose, returnFocus, alternativeOnly = false }) {
	const dialog = useRef(null)
	const busy = useRef(false)
	const [reason, setReason] = useState(event.cancellation_reason || 'weather')
	const [message, setMessage] = useState(event.cancellation_message || CANCELLATION_REASONS.weather.message)
	const [alternative, setAlternative] = useState(event.alternative_status && event.alternative_status !== 'none' ? 'yes' : 'no')
	const [datePending, setDatePending] = useState(event.alternative_status === 'scheduled' ? 'no' : 'yes')
	const [date, setDate] = useState(event.alternative_date || '')
	const [time, setTime] = useState(event.alternative_time || '')
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [today] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()))
	useEffect(() => {
		const element = dialog.current
		const trigger = returnFocus.current
		element.showModal()
		return () => { element.close(); queueMicrotask(() => trigger?.focus()) }
	}, [returnFocus])
	const status = alternative === 'no' ? 'none' : datePending === 'yes' ? 'pending' : 'scheduled'
	const payload = { reason, message, alternative_status: status, alternative_date: date, alternative_time: time }
	async function submit(e) {
		e.preventDefault()
		if (busy.current) return
		busy.current = true
		setSaving(true)
		setError('')
		try { await onCancel(payload) }
		catch (err) { setError(err.message); setSaving(false); busy.current = false }
	}
	return <dialog ref={dialog} className="event-contact-modal event-cancel-modal" aria-labelledby="event-cancel-title" onCancel={e => { e.preventDefault(); if (!saving) onClose() }}>
		<form className="event-modal-content" onSubmit={submit}>
			<h2 id="event-cancel-title">{alternativeOnly ? 'Ausweichtermin aktualisieren' : 'Veranstaltung absagen'}</h2>
			<p><strong>{event.title}</strong></p>
			{alternativeOnly ? <p>Der Ausweichtermin wird auf der Veranstaltungsseite veröffentlicht. Es werden keine weiteren E-Mails verschickt.</p> : <p>Die Veranstaltung wird als abgesagt gekennzeichnet. Die {event.reservations.length} vorhandenen Reservierungen ({event.reserved_persons} Personen) erhalten jeweils eine Absagemail.</p>}
			<fieldset disabled={saving} className="event-form-fields">
				{!alternativeOnly && <><div className="form-group"><label htmlFor="cancellation-reason">Grund der Absage</label><select id="cancellation-reason" value={reason} onChange={e => { setReason(e.target.value); setMessage(CANCELLATION_REASONS[e.target.value].message) }}>{Object.entries(CANCELLATION_REASONS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></div>
				<div className="form-group"><label htmlFor="cancellation-message">Nachricht an Ihre Gäste</label><textarea id="cancellation-message" rows={6} maxLength={4000} value={message} onChange={e => setMessage(e.target.value)} required /><small>Der Standardtext kann angepasst werden. Dieser Text erscheint auch auf der Veranstaltungsseite.</small></div></>}
				<div className="form-group"><label htmlFor="cancellation-alternative">Ausweichtermin geplant?</label><select id="cancellation-alternative" value={alternative} onChange={e => setAlternative(e.target.value)}><option value="no">Nein</option><option value="yes">Ja</option></select></div>
				{alternative === 'yes' && <div className="form-group"><label htmlFor="cancellation-pending">Stand des Ausweichtermins</label><select id="cancellation-pending" value={datePending} onChange={e => setDatePending(e.target.value)}><option value="yes">Wird noch bekannt gegeben</option><option value="no">Ist schon bekannt</option></select></div>}
				{status === 'scheduled' && <div className="form-row">
					<div className="form-group"><label htmlFor="cancellation-date">Datum des Ausweichtermins *</label><input id="cancellation-date" type="date" min={today} value={date} onChange={e => setDate(e.target.value)} required /></div>
					<div className="form-group"><label htmlFor="cancellation-time">Uhrzeit *</label><input id="cancellation-time" type="time" value={time} onChange={e => setTime(e.target.value)} required /></div>
				</div>}
				<div className="event-alternative-preview"><strong>{alternativeOnly ? 'Vorschau auf der Veranstaltungsseite' : status === 'none' ? 'Hinweis in der E-Mail' : 'Ausweichtermin in der E-Mail'}</strong><p>{status !== 'scheduled' || (date && time) ? alternativeDateText(payload) : 'Bitte Datum und Uhrzeit auswählen.'}</p></div>
				{!alternativeOnly && <p>Die Absage kann nicht rückgängig gemacht werden. Neue Reservierungen sind danach gesperrt.</p>}
				<div className="event-actions"><button className="btn event-cancel-button" type="submit">{saving ? 'Wird gespeichert …' : alternativeOnly ? 'Ausweichtermin speichern' : 'Absagen & Gäste informieren'}</button><button className="btn btn-secondary" type="button" onClick={onClose}>Abbrechen</button></div>
			</fieldset>
			{error && <p className="form-error" role="alert">{error}</p>}
		</form>
	</dialog>
}
