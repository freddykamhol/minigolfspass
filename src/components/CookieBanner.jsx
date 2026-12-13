import { useState, useEffect } from 'react'

export default function CookieBanner() {
 const [visible, setVisible] = useState(false)
 const [showDetails, setShowDetails] = useState(false)
 const [preferences, setPreferences] = useState({
 necessary: true,
 analytics: false,
 marketing: false,
 })

 useEffect(() => {
 const consent = localStorage.getItem('cookie-consent')
 if (!consent) {
 setTimeout(() => setVisible(true), 1000)
 }
 }, [])

 const acceptAll = () => {
 const all = { necessary: true, analytics: true, marketing: true }
 localStorage.setItem('cookie-consent', JSON.stringify(all))
 localStorage.setItem('cookie-consent-date', new Date().toISOString())
 setVisible(false)
 }

 const acceptNecessary = () => {
 const minimal = { necessary: true, analytics: false, marketing: false }
 localStorage.setItem('cookie-consent', JSON.stringify(minimal))
 localStorage.setItem('cookie-consent-date', new Date().toISOString())
 setVisible(false)
 }

 const savePreferences = () => {
 const final = { ...preferences, necessary: true }
 localStorage.setItem('cookie-consent', JSON.stringify(final))
 localStorage.setItem('cookie-consent-date', new Date().toISOString())
 setVisible(false)
 }

 if (!visible) return null

 return (
 <div className="cookie-banner-overlay">
 <div className="cookie-banner">
 {!showDetails ? (
 <>
 <div className="cookie-banner-content">
 <h3>Wir schätzen Ihre Privatsphäre</h3>
 <p>
 Wir verwenden Cookies, um Ihnen die bestmögliche Erfahrung auf unserer Website zu bieten.
 Einige Cookies sind für den Betrieb der Seite notwendig, während andere uns helfen, die Website
 zu verbessern und Ihnen personalisierte Inhalte anzuzeigen.
 </p>
 </div>
 <div className="cookie-banner-actions">
 <button className="btn btn-primary" onClick={acceptAll}>Alle akzeptieren</button>
 <button className="btn btn-secondary" onClick={acceptNecessary}>Nur notwendige</button>
 <button className="cookie-customize-btn" onClick={() => setShowDetails(true)}>Einstellungen anpassen</button>
 </div>
 </>
 ) : (
 <>
 <div className="cookie-banner-header">
 <h3>Cookie-Einstellungen</h3>
 <button className="cookie-back-btn" onClick={() => setShowDetails(false)}>
 ← Zurück
 </button>
 </div>
 <div className="cookie-categories">
 <label className="cookie-category">
 <input type="checkbox" checked disabled />
 <div>
 <strong>Notwendige Cookies</strong>
 <span>Erforderlich für den Betrieb der Website. Können nicht deaktiviert werden.</span>
 </div>
 </label>
 <label className="cookie-category">
 <input
 type="checkbox"
 checked={preferences.analytics}
 onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
 />
 <div>
 <strong>Analyse-Cookies</strong>
 <span>Helfen uns zu verstehen, wie Besucher unsere Website nutzen.</span>
 </div>
 </label>
 <label className="cookie-category">
 <input
 type="checkbox"
 checked={preferences.marketing}
 onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
 />
 <div>
 <strong>Marketing-Cookies</strong>
 <span>Werden verwendet, um relevante Werbung anzuzeigen.</span>
 </div>
 </label>
 </div>
 <div className="cookie-banner-actions">
 <button className="btn btn-primary" onClick={savePreferences}>Auswahl speichern</button>
 <button className="btn btn-secondary" onClick={acceptAll}>Alle akzeptieren</button>
 </div>
 </>
 )}
 <p className="cookie-banner-link">
 Weitere Informationen finden Sie in unserer{' '}
 <a href="/datenschutz">Datenschutzerklärung</a> und auf unserer{' '}
 <a href="/cookies">Cookie-Seite</a>.
 </p>
 </div>
 </div>
 )
}