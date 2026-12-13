import { useState, useEffect } from 'react'

export default function Cookies() {
 const [consent, setConsent] = useState(null)

 useEffect(() => {
 const stored = localStorage.getItem('cookie-consent')
 if (stored) {
 try {
 setConsent(JSON.parse(stored))
 } catch {
 setConsent(null)
 }
 }
 }, [])

 const resetConsent = () => {
 localStorage.removeItem('cookie-consent')
 localStorage.removeItem('cookie-consent-date')
 setConsent(null)
 setTimeout(() => window.location.reload(), 500)
 }

 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src="https://www.minigolfspass.de/wp-content/uploads/2024/09/DJI_20240907135525_0156_D.jpg" alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <h1>Cookie-Richtlinie</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="prose legal-text">
 <h2>Was sind Cookies?</h2>
 <p>
 Cookies sind kleine Textdateien, die auf Ihrem Computer oder Mobilgerät gespeichert werden, wenn Sie
 eine Website besuchen. Sie werden häufig verwendet, um Websites funktionsfähig zu machen oder
 effizienter zu gestalten, sowie um den Betreibern der Website Informationen bereitzustellen.
 </p>

 <h2>Welche Cookies verwenden wir?</h2>

 <h3>Notwendige Cookies</h3>
 <p>
 Diese Cookies sind für den Betrieb der Website unerlässlich und können nicht deaktiviert werden. Sie
 werden normalerweise nur als Reaktion auf von Ihnen getätigte Aktionen gesetzt, die einer Dienstanforderung
 entsprechen, wie etwa das Festlegen Ihrer Datenschutzeinstellungen, das Anmelden oder das Ausfüllen von
 Formularen.
 </p>
 <table className="cookie-table">
 <thead>
 <tr>
 <th>Name</th>
 <th>Zweck</th>
 <th>Dauer</th>
 </tr>
 </thead>
 <tbody>
 <tr>
 <td>cookie-consent</td>
 <td>Speichert Ihre Cookie-Einstellungen</td>
 <td>1 Jahr</td>
 </tr>
 <tr>
 <td>cookie-consent-date</td>
 <td>Speichert das Datum Ihrer Einwilligung</td>
 <td>1 Jahr</td>
 </tr>
 </tbody>
 </table>

 <h3>Analyse-Cookies</h3>
 <p>
 Diese Cookies ermöglichen es uns, Besuche und Verkehrsquellen zu zählen, damit wir die Leistung unserer
 Website messen und verbessern können. Sie helfen uns zu verstehen, welche Seiten am beliebtesten und
 welche am wenigsten beliebt sind, und zu sehen, wie sich Besucher auf der Website bewegen. Alle
 Informationen, die diese Cookies sammeln, sind aggregiert und daher anonym.
 </p>
 <p>
 Aktuell verwenden wir keine Analyse-Cookies. Sollte sich dies ändern, werden wir Sie über den
 Cookie-Banner informieren und Ihre Einwilligung einholen.
 </p>

 <h3>Marketing-Cookies</h3>
 <p>
 Diese Cookies können von unseren Werbepartnern über unsere Website gesetzt werden. Sie können von
 diesen Unternehmen verwendet werden, um ein Profil Ihrer Interessen zu erstellen und Ihnen relevante
 Werbung auf anderen Websites anzuzeigen. Sie speichern keine direkten persönlichen Informationen,
 basieren jedoch auf der eindeutigen Identifizierung Ihres Browsers und Internetgeräts.
 </p>
 <p>
 Aktuell verwenden wir keine Marketing-Cookies. Sollte sich dies ändern, werden wir Sie über den
 Cookie-Banner informieren und Ihre Einwilligung einholen.
 </p>

 <h2>Ihre aktuellen Einstellungen</h2>
 {consent ? (
 <div className="cookie-status">
 <p><strong>Status:</strong> Sie haben Ihre Cookie-Einstellungen gespeichert.</p>
 <ul>
 <li>Notwendige Cookies: <span className="active">Aktiv</span></li>
 <li>Analyse-Cookies: <span className={consent.analytics ? 'active' : 'inactive'}>{consent.analytics ? 'Aktiv' : 'Inaktiv'}</span></li>
 <li>Marketing-Cookies: <span className={consent.marketing ? 'active' : 'inactive'}>{consent.marketing ? 'Aktiv' : 'Inaktiv'}</span></li>
 </ul>
 <button className="btn btn-secondary" onClick={resetConsent}>Einstellungen zurücksetzen</button>
 </div>
 ) : (
 <div className="cookie-status">
 <p><strong>Status:</strong> Sie haben noch keine Cookie-Einstellungen gespeichert.</p>
 <p>Der Cookie-Banner wird beim nächsten Besuch angezeigt.</p>
 </div>
 )}

 <h2>Wie kann ich Cookies kontrollieren?</h2>
 <p>
 Sie können Ihre Cookie-Einstellungen jederzeit über den Cookie-Banner auf unserer Website ändern.
 Darüber hinaus bieten die meisten Webbrowser Möglichkeiten, Cookies zu verwalten. Sie können Cookies
 blockieren, löschen oder eine Benachrichtigung erhalten, wenn ein Cookie gesetzt wird. Bitte beachten Sie,
 dass das Blockieren einiger Cookies die Funktionalität der Website beeinträchtigen kann.
 </p>

 <h2>Weitere Informationen</h2>
 <p>
 Für weitere Informationen darüber, wie wir Ihre Daten verarbeiten, lesen Sie bitte unsere{' '}
 <a href="/datenschutz">Datenschutzerklärung</a>.
 </p>
 <p>
 Stand: Dezember 2026
 </p>
 </div>
 </div>
 </section>
 </>
 )
}