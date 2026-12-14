import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import fallbackImage from '../assets/images/veranstaltungen.webp'

export default function EventList() {
	const [events, setEvents] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [attempt, setAttempt] = useState(0)
	useEffect(() => {
		const controller = new AbortController()
		fetch('/api/events', { signal: controller.signal })
			.then(async res => {
				if (!res.ok) throw new Error('Veranstaltungen konnten nicht geladen werden.')
				setEvents(await res.json())
			})
			.catch(err => { if (!controller.signal.aborted) setError(err.message) })
			.finally(() => { if (!controller.signal.aborted) setLoading(false) })
		return () => controller.abort()
	}, [attempt])

	return (
		<section className="section-padding events-section">
			<div className="container">
				<span className="section-label">Gemeinsam etwas erleben</span>
				<h2 className="section-title">Unsere Veranstaltungen</h2>
				{loading && <p role="status">Veranstaltungen werden geladen …</p>}
				{error && <div role="alert"><p>{error}</p><button className="btn btn-secondary" onClick={() => { setLoading(true); setError(''); setAttempt(value => value + 1) }}>Erneut versuchen</button></div>}
				{!loading && !error && events.length === 0 && <p>Aktuell sind keine Veranstaltungen angekündigt. Schauen Sie bald wieder vorbei!</p>}
				<div className="events-grid" style={{ '--event-columns': Math.min(events.length, 3) || 1 }}>
					{events.map(event => (
						<Link className="event-card" key={event.id} to={`/events/${event.id}`}>
							<img src={event.cover_image || fallbackImage} alt="" loading="lazy" />
							<div className="event-card-body">
								<div className="event-badges">
									{event.cancelled_at && <span className="event-badge event-badge-cancelled">Abgesagt</span>}
									{!event.cancelled_at && event.reservation_required && <span className="event-badge">Reservierung erforderlich</span>}
									{!event.cancelled_at && event.remaining_persons === 0 && <span className="event-badge event-badge-muted">Ausgebucht</span>}
								</div>
								<h3>{event.title}</h3>
								<p className="event-excerpt">{event.description}</p>
								<span className="event-card-link">Veranstaltung ansehen <span aria-hidden="true">→</span></span>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	)
}
