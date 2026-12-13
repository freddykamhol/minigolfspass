import Map from '../components/Map'
import anlageHero from '../assets/images/anlage.webp'

export default function Kontakt() {
	return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={anlageHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Wie können wir helfen?</span>
 <h1>Kontakt</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="contact-grid">
 <div className="contact-info">
 <h2>Minigolfanlage Dreiländereck</h2>
 <div className="contact-details">
 <div className="contact-item">
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
 <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
 </svg>
 <div>
 <strong>Adresse</strong>
 <p>Am Hakel / Weserwiesen<br/>37688 Beverungen</p>
 </div>
 </div>
 <div className="contact-item">
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="currentColor" strokeWidth="2"/>
 </svg>
 <div>
 <strong>Telefon</strong>
 <p><a href="tel:+4952733298771">+49 (0) 5273 – 3298771</a></p>
 </div>
 </div>
 <div className="contact-item">
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2"/>
 <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="2"/>
 </svg>
 <div>
 <strong>E-Mail</strong>
 <p><a href="mailto:info@minigolfspass.de">info@minigolfspass.de</a></p>
 </div>
 </div>
 <div className="contact-item">
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
 <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2"/>
 <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2"/>
 </svg>
 <div>
 <strong>Telefax</strong>
 <p>+49 (0) 5273 – 3298770</p>
 </div>
 </div>
 </div>
 <div className="contact-map">
 <Map height="300px" />
 </div>
 </div>

 <form className="contact-form" onSubmit={async (e) => {
 e.preventDefault()
 const form = e.target
 const btn = form.querySelector('button[type="submit"]')
 const originalText = btn.textContent
 btn.disabled = true
 btn.textContent = 'Wird gesendet...'
 try {
 const formData = new FormData(form)
 const data = Object.fromEntries(formData)
 data.rueckruf = formData.get('rueckruf') === 'on'
 data.einverstanden = formData.get('einverstanden') === 'on'

 const res = await fetch('/api/contact', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify(data),
 })
 const result = await res.json()
 if (res.ok) {
 form.reset()
 btn.textContent = 'Gesendet!'
 setTimeout(() => { btn.textContent = originalText; btn.disabled = false }, 3000)
 } else {
 alert(result.error || 'Fehler beim Senden')
 btn.textContent = originalText
 btn.disabled = false
 }
 } catch {
 alert('Netzwerkfehler. Bitte versuchen Sie es später erneut.')
 btn.textContent = originalText
 btn.disabled = false
 }
 }}>
 <h2>Nachricht schreiben</h2>
 <div className="form-row">
 <div className="form-group">
 <label htmlFor="vorname">Vorname</label>
 <input type="text" id="vorname" name="vorname" required />
 </div>
 <div className="form-group">
 <label htmlFor="nachname">Nachname</label>
 <input type="text" id="nachname" name="nachname" required />
 </div>
 </div>
 <div className="form-group">
 <label htmlFor="email">E-Mail</label>
 <input type="email" id="email" name="email" required />
 </div>
 <div className="form-group">
 <label htmlFor="betreff">Betreff Ihrer Anfrage</label>
 <input type="text" id="betreff" name="betreff" required />
 </div>
 <div className="form-group">
 <label htmlFor="nachricht">Nachricht</label>
 <textarea id="nachricht" name="nachricht" rows="5" required></textarea>
 </div>
 <fieldset className="form-fieldset">
 <legend>Rückrufwunsch</legend>
 <div className="form-checkbox">
 <input type="checkbox" id="rueckruf" name="rueckruf" />
 <label htmlFor="rueckruf">Möchten Sie einen Rückruf?</label>
 </div>
 <div className="form-row">
 <div className="form-group">
 <label htmlFor="datum">Datum</label>
 <input type="date" id="datum" name="datum" />
 </div>
 <div className="form-group">
 <label htmlFor="uhrzeit">Uhrzeit</label>
 <input type="time" id="uhrzeit" name="uhrzeit" />
 </div>
 </div>
 </fieldset>
 <div className="form-checkbox">
 <input type="checkbox" id="einverstanden" name="einverstanden" required />
 <label htmlFor="einverstanden">Ich bin damit einverstanden, dass meine Angaben zur Kontaktaufnahme und für Rückfragen dauerhaft gespeichert werden.</label>
 </div>
 <button type="submit" className="btn btn-primary">Nachricht senden</button>
 </form>
 </div>
 </div>
 </section>
 </>
	)
}