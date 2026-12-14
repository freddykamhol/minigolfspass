import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { alternativeDateText } from '../../shared/eventCancellation'
import fallbackImage from '../assets/images/veranstaltungen.webp'

export default function EventDetail() {
	const { id } = useParams()
	return <EventPage key={id} id={id} />
}

function EventPage({ id }) {
	const [event, setEvent] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [formError, setFormError] = useState('')
	const [result, setResult] = useState(null)
	const [sending, setSending] = useState(false)
	const [attempt, setAttempt] = useState(0)
	const requestId = useRef(null)
	const submitting = useRef(false)
	const resultRef = useRef(null)
	useEffect(() => {
		const controller = new AbortController()
		fetch(`/api/events/${id}`, { signal: controller.signal }).then(async res => {
			const data = await res.json()
			if (!res.ok) throw new Error(data.error || 'Veranstaltung konnte nicht geladen werden.')
			setEvent(data)
		}).catch(err => { if (!controller.signal.aborted) setError(err.message) })
			.finally(() => { if (!controller.signal.aborted) setLoading(false) })
		return () => controller.abort()
	}, [id, attempt])
	useEffect(() => { if (result) resultRef.current?.focus() }, [result])

	async function reserve(e) {
		e.preventDefault()
		if (submitting.current || result) return
		submitting.current = true
		setSending(true)
		setFormError('')
		const form = new FormData(e.currentTarget)
		requestId.current ||= crypto.randomUUID()
		try {
			const res = await fetch(`/api/events/${id}/reservations`, {
				method: 'POST', headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ ...Object.fromEntries(form), persons: Number(form.get('persons')), consent: form.get('consent') === 'on', request_id: requestId.current }),
			})
			const data = await res.json()
			if (!res.ok) {
				// Validation failures have not created a booking. Keep the key for uncertain server/network failures.
				if (res.status === 400 || res.status === 404) requestId.current = null
				if (res.status === 409) {
					const updated = await fetch(`/api/events/${id}`)
					if (updated.ok) setEvent(await updated.json())
				}
				throw new Error(data.error || 'Die Reservierung konnte nicht abgeschlossen werden.')
			}
			setResult(data)
		} catch (err) {
			setFormError(err.message || 'Verbindungsfehler. Bitte versuchen Sie es erneut.')
		} finally {
			setSending(false)
			submitting.current = false
		}
	}

	if (loading || error) return <section className="section-padding"><div className="container event-load-state">
		<Link to="/events">← Alle Veranstaltungen</Link>
		<p role={error ? 'alert' : 'status'}>{error || 'Veranstaltung wird geladen …'}</p>
		{error && <button className="btn btn-secondary" onClick={() => { setLoading(true); setError(''); setAttempt(value => value + 1) }}>Erneut versuchen</button>}
	</div></section>

	const full = event.remaining_persons === 0
	return <>
		<section className="page-hero event-hero">
			<div className="page-hero-bg"><img src={event.cover_image || fallbackImage} alt="" /><div className="page-hero-overlay" /></div>
			<div className="container"><span className="section-label">Veranstaltung im Dreiländereck</span><h1>{event.title}</h1></div>
		</section>
		<section className="section-padding"><div className="container">
			<Link className="event-back" to="/events">← Alle Veranstaltungen</Link>
			{event.cancelled_at && <div className="event-cancelled-notice"><strong>Diese Veranstaltung wurde abgesagt</strong><p>{event.cancellation_message}</p><p>{alternativeDateText(event)}</p></div>}
			{!event.cancelled_at && event.reservation_required && <div className="event-required-notice"><strong>Reservierung erforderlich</strong><p>Die Teilnahme an dieser Veranstaltung ist nur mit vorheriger Reservierung möglich. Sichern Sie sich Ihre Plätze über das Formular.</p></div>}
			<div className="event-detail-grid">
				<div><h2>Über die Veranstaltung</h2><p className="event-description">{event.description}</p></div>
				<form className="contact-form event-reservation-form" onSubmit={reserve}>
					<h2>Plätze reservieren</h2>
					{result ? <div className="event-success" role="status" tabIndex={-1} ref={resultRef}><h3>Vielen Dank für Ihre Reservierung!</h3><p>{result.message}</p><p><strong>Reservierungsnummer: {result.reservation_id}</strong></p><Link to="/kontakt">Kontakt aufnehmen</Link></div> : <>
						<p>{event.cancelled_at ? 'Für diese abgesagte Veranstaltung sind keine Reservierungen mehr möglich.' : full ? 'Diese Veranstaltung ist leider ausgebucht.' : event.remaining_persons !== null ? `Noch ${event.remaining_persons} von ${event.max_persons} Plätzen frei.` : 'Reservieren Sie hier Ihre Plätze.'}</p>
						{!event.cancelled_at && !event.reservation_required && <p>Eine Reservierung ist freiwillig. Gerne halten wir Ihnen Plätze frei.</p>}
						<fieldset disabled={sending || full || !!event.cancelled_at} className="event-form-fields">
							<div className="form-row">
								<div className="form-group"><label htmlFor="reservation-first">Vorname *</label><input id="reservation-first" name="vorname" autoComplete="given-name" maxLength={100} required /></div>
								<div className="form-group"><label htmlFor="reservation-last">Nachname *</label><input id="reservation-last" name="nachname" autoComplete="family-name" maxLength={100} required /></div>
							</div>
							<div className="form-group"><label htmlFor="reservation-email">E-Mail *</label><input id="reservation-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
							<div className="form-group"><label htmlFor="reservation-phone">Telefonnummer *</label><input id="reservation-phone" name="telefon" type="tel" autoComplete="tel" maxLength={40} required /></div>
							<div className="form-group"><label htmlFor="reservation-persons">Anzahl Personen *</label><input id="reservation-persons" name="persons" type="number" min="1" max={event.remaining_persons || 100000} step="1" defaultValue="1" required /></div>
							<div className="form-group"><label htmlFor="reservation-notes">Bemerkungen (optional)</label><textarea id="reservation-notes" name="notes" rows={4} maxLength={2000} /></div>
							<div className="form-checkbox"><input id="reservation-consent" name="consent" type="checkbox" required /><label htmlFor="reservation-consent">Ich stimme der Verarbeitung meiner Angaben zur Bearbeitung meiner Reservierung und zur Kontaktaufnahme im Zusammenhang mit dieser Veranstaltung zu. Die <Link to="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</Link> habe ich gelesen. *</label></div>
							<button className="btn btn-primary" type="submit">{sending ? 'Wird reserviert …' : event.cancelled_at ? 'Veranstaltung abgesagt' : full ? 'Ausgebucht' : 'Reservieren'}</button>
						</fieldset>
						{formError && <p className="form-error" role="alert">{formError}</p>}
					</>}
				</form>
			</div>
		</div></section>
	</>
}
