import { useState, useEffect } from 'react'

const DAY_LABELS = {
	montag: 'Montag',
	dienstag: 'Dienstag',
	mittwoch: 'Mittwoch',
	donnerstag: 'Donnerstag',
	freitag: 'Freitag',
	samstag: 'Samstag',
	sonntag: 'Sonntag',
	feiertags: 'Feiertags',
}

const DAY_ORDER = ['montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonntag', 'feiertags']

export default function OpeningHours({ className = '' }) {
	const [data, setData] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		fetch('/api/hours')
			.then(res => res.json())
			.then(d => setData(d))
			.catch(err => console.error('Failed to load hours:', err))
			.finally(() => setLoading(false))
	}, [])

	if (loading) return <div className={`opening-hours ${className}`}>Laden...</div>
	if (!data) return null

	const { hours, validFrom } = data
	const activeDays = DAY_ORDER.filter(key => hours[key]?.active)
	const allClosed = activeDays.length === 0

	const formatDate = (dateStr) => {
		if (!dateStr) return ''
		const [y, m, d] = dateStr.split('-')
		return `${d}.${m}.${y}`
	}

	return (
		<div className={`opening-hours ${className}`}>
			<h3 className="opening-hours-title">
				{validFrom ? `Öffnungszeiten ab ${formatDate(validFrom)}` : 'Öffnungszeiten'}
			</h3>

			{allClosed ? (
				<div className="opening-hours-closed">
					<svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
						<path d="M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
					</svg>
					<p>Aktuell geschlossen</p>
					<span className="closed-hint">Wir öffnen bald wieder für Sie.</span>
				</div>
			) : (
				<table className="opening-hours-table">
					<tbody>
						{activeDays.map((key) => (
							<tr key={key}>
								<td className="oh-day">{DAY_LABELS[key]}</td>
								<td className="oh-time">{hours[key].from} – {hours[key].to} Uhr</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</div>
	)
}