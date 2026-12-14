import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminEvents from './AdminEvents'

const ALL_DAYS = [
	{ key: 'montag', label: 'Montag' },
	{ key: 'dienstag', label: 'Dienstag' },
	{ key: 'mittwoch', label: 'Mittwoch' },
	{ key: 'donnerstag', label: 'Donnerstag' },
	{ key: 'freitag', label: 'Freitag' },
	{ key: 'samstag', label: 'Samstag' },
	{ key: 'sonntag', label: 'Sonntag' },
	{ key: 'feiertags', label: 'Feiertags' },
]

const DEFAULT_HOURS = {
	montag: { active: false, from: '', to: '' },
	dienstag: { active: false, from: '', to: '' },
	mittwoch: { active: false, from: '', to: '' },
	donnerstag: { active: false, from: '', to: '' },
	freitag: { active: true, from: '14:00', to: '18:00' },
	samstag: { active: true, from: '13:00', to: '20:00' },
	sonntag: { active: true, from: '12:00', to: '19:00' },
	feiertags: { active: true, from: '12:00', to: '19:00' },
}

function useAuth() {
	const navigate = useNavigate()
	const getToken = () => sessionStorage.getItem('admin-token')

	const authFetch = useCallback(async (url, options = {}) => {
		const token = getToken()
		if (!token) {
			navigate('/admin/login')
			throw new Error('Nicht autorisiert')
		}
		const res = await fetch(url, {
			...options,
			headers: {
				...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
				Authorization: `Bearer ${token}`,
				...options.headers,
			},
		})
		if (res.status === 401) {
			sessionStorage.removeItem('admin-token')
			navigate('/admin/login')
			throw new Error('Session abgelaufen')
		}
		return res
	}, [navigate])

	return { getToken, authFetch, navigate }
}

export default function AdminDashboard() {
	const { authFetch, navigate } = useAuth()
	const [activeTab, setActiveTab] = useState('anfragen')
	const [anfragen, setAnfragen] = useState([])
	const [categories, setCategories] = useState([])
	const [hours, setHours] = useState(DEFAULT_HOURS)
	const [validFrom, setValidFrom] = useState('')
	const [newCategory, setNewCategory] = useState('')
	const [replyText, setReplyText] = useState({})
	const [expandedAnfrage, setExpandedAnfrage] = useState(null)
	const [loading, setLoading] = useState(true)
	const [savingHours, setSavingHours] = useState(false)

	useEffect(() => {
		const token = sessionStorage.getItem('admin-token')
		if (!token) {
			navigate('/admin/login')
			return
		}
		loadData()
	}, [])

	const loadData = async () => {
		try {
			const [inquiriesRes, galleryRes, hoursRes] = await Promise.all([
				authFetch('/api/admin/inquiries'),
				authFetch('/api/gallery'),
				authFetch('/api/hours'),
			])
			if (inquiriesRes.ok) setAnfragen(await inquiriesRes.json())
			if (galleryRes.ok) setCategories(await galleryRes.json())
			if (hoursRes.ok) {
				const data = await hoursRes.json()
				setHours({ ...DEFAULT_HOURS, ...(data.hours || data) })
				setValidFrom(data.validFrom || '')
			}
		} catch (err) {
			console.error('Failed to load data:', err)
		} finally {
			setLoading(false)
		}
	}

	const handleLogout = () => {
		sessionStorage.removeItem('admin-token')
		navigate('/admin/login')
	}

	const markAsRead = async (id) => {
		try {
			await authFetch(`/api/admin/inquiries/${id}/read`, { method: 'PATCH' })
			setAnfragen(prev => prev.map(a => a.id === id ? { ...a, read: true } : a))
		} catch {}
	}

	const deleteAnfrage = async (id) => {
		try {
			await authFetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
			setAnfragen(prev => prev.filter(a => a.id !== id))
		} catch {}
	}

	const [replies, setReplies] = useState({})
	const [sendingReply, setSendingReply] = useState(null)

	const loadReplies = async (id) => {
		try {
			const res = await authFetch(`/api/admin/inquiries/${id}/replies`)
			if (res.ok) {
				const data = await res.json()
				setReplies(prev => ({ ...prev, [id]: data }))
			}
		} catch {}
	}

	const sendReply = async (id) => {
		const text = replyText[id]
		if (!text?.trim()) return
		setSendingReply(id)
		try {
			const res = await authFetch(`/api/admin/inquiries/${id}/reply`, {
				method: 'POST',
				body: JSON.stringify({ message: text }),
			})
			if (res.ok) {
				setReplyText(prev => ({ ...prev, [id]: '' }))
				markAsRead(id)
				loadReplies(id)
			} else {
				const data = await res.json()
				alert(data.error || 'Fehler beim Senden')
			}
		} catch {
			alert('Verbindungsfehler')
		} finally {
			setSendingReply(null)
		}
	}

	const addCategory = async () => {
		if (!newCategory.trim()) return
		try {
			const res = await authFetch('/api/admin/gallery/categories', {
				method: 'POST',
				body: JSON.stringify({ name: newCategory.trim() }),
			})
			const data = await res.json()
			if (res.ok) {
				setCategories(prev => [...prev, data])
				setNewCategory('')
			} else {
				alert(data.error || 'Fehler beim Erstellen')
			}
		} catch {
			alert('Verbindungsfehler')
		}
	}

	const deleteCategory = async (cat) => {
		if (!confirm(`Kategorie "${cat.name}" wirklich löschen? Alle Bilder werden entfernt.`)) return
		try {
			await authFetch(`/api/admin/gallery/categories/${cat.id}`, { method: 'DELETE' })
			setCategories(prev => prev.filter(c => c.id !== cat.id))
		} catch {}
	}

	const handleFileUpload = async (e, categoryId) => {
		const files = e.target.files
		if (!files.length) return

		const formData = new FormData()
		for (const file of files) {
			formData.append('images', file)
		}

		try {
			const token = sessionStorage.getItem('admin-token')
			const res = await fetch(`/api/admin/gallery/categories/${categoryId}/images`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
				body: formData,
			})
			const data = await res.json()
			if (res.ok) {
				setCategories(prev => prev.map(c =>
					c.id === categoryId
						? { ...c, images: [...c.images, ...data.map(img => img.url)] }
						: c
				))
			}
		} catch {
			alert('Upload fehlgeschlagen')
		}
		e.target.value = ''
	}

	const deleteImage = async (categoryId, imageUrl) => {
		setCategories(prev => prev.map(c =>
			c.id === categoryId
				? { ...c, images: c.images.filter(img => img !== imageUrl) }
				: c
		))
	}

	const saveHours = async () => {
		setSavingHours(true)
		try {
			const res = await authFetch('/api/admin/hours', {
				method: 'PUT',
				body: JSON.stringify({ hours, validFrom }),
			})
			if (res.ok) {
				alert('Öffnungszeiten gespeichert')
			} else {
				alert('Fehler beim Speichern')
			}
		} catch {
			alert('Verbindungsfehler')
		} finally {
			setSavingHours(false)
		}
	}

	const updateHour = (dayKey, field, value) => {
		setHours(prev => ({
			...prev,
			[dayKey]: { ...prev[dayKey], [field]: value }
		}))
	}

	const toggleDayActive = (dayKey) => {
		setHours(prev => ({
			...prev,
			[dayKey]: { ...prev[dayKey], active: !prev[dayKey].active }
		}))
	}

	const unreadCount = anfragen.filter(a => !a.read).length

	if (loading) {
		return (
			<div className="admin-dashboard">
				<header className="admin-header"><h1>Admin Panel</h1></header>
				<div className="admin-content"><p className="admin-empty">Laden...</p></div>
			</div>
		)
	}

	return (
		<div className="admin-dashboard">
			<header className="admin-header">
				<h1>Admin Panel</h1>
				<button onClick={handleLogout} className="btn btn-secondary">Abmelden</button>
			</header>

			<nav className="admin-tabs">
				<button className={`admin-tab ${activeTab === 'events' ? 'active' : ''}`} onClick={() => setActiveTab('events')}>
					Veranstaltungen
				</button>
				<button className={`admin-tab ${activeTab === 'anfragen' ? 'active' : ''}`} onClick={() => setActiveTab('anfragen')}>
					Anfragen {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
				</button>
				<button className={`admin-tab ${activeTab === 'galerie' ? 'active' : ''}`} onClick={() => setActiveTab('galerie')}>
					Galerie
				</button>
				<button className={`admin-tab ${activeTab === 'stunden' ? 'active' : ''}`} onClick={() => setActiveTab('stunden')}>
					Öffnungszeiten
				</button>
			</nav>

			<div className="admin-content">
				{activeTab === 'events' && <AdminEvents authFetch={authFetch} />}
				{activeTab === 'anfragen' && (
					<div className="admin-section">
						<h2>Kontaktanfragen ({anfragen.length})</h2>
						{anfragen.length === 0 ? (
							<p className="admin-empty">Keine Anfragen vorhanden.</p>
						) : (
							<div className="anfragen-list">
								{anfragen.map((anfrage) => (
									<div key={anfrage.id} className={`anfrage-card ${anfrage.read ? 'read' : 'unread'}`}>
										<div className="anfrage-header" onClick={() => {
											const newId = expandedAnfrage === anfrage.id ? null : anfrage.id
											setExpandedAnfrage(newId)
											if (newId && !replies[newId]) loadReplies(newId)
										}}>
											<div className="anfrage-meta">
												<strong>{anfrage.vorname} {anfrage.nachname}</strong>
												<span className="anfrage-email">{anfrage.email}</span>
												<span className="anfrage-date">{new Date(anfrage.created_at).toLocaleString('de-DE')}</span>
											</div>
											<div className="anfrage-subject">{anfrage.betreff}</div>
											<div className="anfrage-actions">
												{!anfrage.read && <span className="badge">Neu</span>}
												<button onClick={(e) => { e.stopPropagation(); deleteAnfrage(anfrage.id) }} className="btn-danger-sm">Löschen</button>
											</div>
										</div>
										{expandedAnfrage === anfrage.id && (
											<div className="anfrage-body">
												<p className="anfrage-message">{anfrage.nachricht}</p>
												{anfrage.rueckruf && (
													<p className="anfrage-rueckruf">📞 Rückruf gewünscht: {anfrage.datum || 'Kein Datum'} {anfrage.uhrzeit || ''}</p>
												)}
												{replies[anfrage.id] && replies[anfrage.id].length > 0 && (
													<div className="reply-history">
														<h4>Antwortverlauf ({replies[anfrage.id].length})</h4>
														{replies[anfrage.id].map((reply) => (
															<div key={reply.id} className="reply-item">
																<span className="reply-date">{new Date(reply.created_at).toLocaleString('de-DE')}</span>
																<p className="reply-text">{reply.message}</p>
															</div>
														))}
													</div>
												)}
												<div className="anfrage-reply">
													<textarea
														placeholder="Antwort verfassen..."
														value={replyText[anfrage.id] || ''}
														onChange={(e) => setReplyText({ ...replyText, [anfrage.id]: e.target.value })}
														rows={3}
													/>
													<button onClick={() => sendReply(anfrage.id)} className="btn btn-primary" disabled={sendingReply === anfrage.id}>
														{sendingReply === anfrage.id ? 'Senden...' : 'Antworten'}
													</button>
												</div>
											</div>
										)}
									</div>
								))}
							</div>
						)}
					</div>
				)}

				{activeTab === 'galerie' && (
					<div className="admin-section">
						<h2>Galerie verwalten</h2>
						<div className="admin-form-row">
							<div className="admin-form-group">
								<label>Neue Kategorie erstellen</label>
								<div className="input-with-btn">
									<input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Kategoriename" onKeyDown={(e) => e.key === 'Enter' && addCategory()} />
									<button onClick={addCategory} className="btn btn-primary">Erstellen</button>
								</div>
							</div>
						</div>
						<div className="gallery-admin-list">
							{categories.map((cat) => (
								<div key={cat.id} className="gallery-admin-category">
									<div className="gallery-cat-header">
										<h3>{cat.name} ({cat.images.length} Bilder)</h3>
										<button onClick={() => deleteCategory(cat)} className="btn-danger-sm">Kategorie löschen</button>
									</div>
									<div className="gallery-upload">
										<label className="file-upload-label">
											Bilder hochladen (Bulk)
											<input type="file" multiple accept="image/*" onChange={(e) => handleFileUpload(e, cat.id)} />
										</label>
									</div>
									<div className="gallery-images-grid">
										{cat.images.map((img, i) => (
											<div key={i} className="gallery-admin-image">
												<img src={img} alt="" />
												<button onClick={() => deleteImage(cat.id, img)} className="img-delete-btn">×</button>
											</div>
										))}
									</div>
								</div>
							))}
						</div>
						{categories.length === 0 && <p className="admin-empty">Keine Kategorien vorhanden. Erstelle eine neue Kategorie oben.</p>}
					</div>
				)}

				{activeTab === 'stunden' && (
					<div className="admin-section">
						<h2>Öffnungszeiten bearbeiten</h2>

						<div className="hours-valid-from">
							<label htmlFor="validFrom">Gültig ab (optional)</label>
							<input
								type="date"
								id="validFrom"
								value={validFrom}
								onChange={(e) => setValidFrom(e.target.value)}
							/>
							<p className="hours-hint">Wenn angegeben, wird auf der Website „Öffnungszeiten ab DD.MM.YYYY" angezeigt. Lassen Sie das Feld leer für normale Öffnungszeiten.</p>
						</div>

						<p className="hours-hint">Aktiviere Tage und gib die Öffnungszeiten ein. Sind alle Tage deaktiviert, erscheint auf der Website der Hinweis „Aktuell geschlossen".</p>

						<div className="hours-admin-list">
							{ALL_DAYS.map((day) => {
								const entry = hours[day.key] || { active: false, from: '', to: '' }
								return (
									<div key={day.key} className={`hours-admin-row ${entry.active ? 'active' : 'inactive'}`}>
										<label className="hours-toggle">
											<input type="checkbox" checked={entry.active} onChange={() => toggleDayActive(day.key)} />
											<span className="toggle-slider" />
										</label>
										<span className="hours-day-label">{day.label}</span>
										<div className="hours-time-inputs">
											<input type="time" value={entry.from} onChange={(e) => updateHour(day.key, 'from', e.target.value)} disabled={!entry.active} className="hours-time-input" />
											<span className="hours-separator">–</span>
											<input type="time" value={entry.to} onChange={(e) => updateHour(day.key, 'to', e.target.value)} disabled={!entry.active} className="hours-time-input" />
										</div>
									</div>
								)
							})}
						</div>
						<button onClick={saveHours} className="btn btn-primary" style={{ marginTop: '24px' }} disabled={savingHours}>
							{savingHours ? 'Speichern...' : 'Speichern'}
						</button>
					</div>
				)}
			</div>
		</div>
	)
}