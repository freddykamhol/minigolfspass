import EventList from '../components/EventList'
import { Link } from 'react-router-dom'
import veranstaltungenHero from '../assets/images/veranstaltungen.webp'

export default function Events() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={veranstaltungenHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Feiern Sie bei uns</span>
 <h1>Veranstaltungen & Feiern</h1>
 </div>
 </section>

 <EventList />

 <section className="section-padding">
 <div className="container">
 <div className="about-grid">
 <div className="about-content">
 <span className="section-label">Ihre Veranstaltung in Beverungen</span>
 <h2 className="section-title">Exklusiver Bereich für Ihre Gäste</h2>
 <p>
 Planen Sie eine private Veranstaltung? Ihnen steht ein separater Bereich zur Verfügung,
 der exklusiv für Sie und Ihre Gäste reserviert ist, während der Rest der Anlage geöffnet bleibt.
 </p>
 <p>
 Das Catering wird individuell gestaltet und reicht von Kaffee und Kuchen über Grillabende
 bis hin zu einem vielseitigen Buffet. Sprechen Sie uns an — wir gestalten Ihre Feier
 nach Ihren Wünschen!
 </p>
 <Link to="/kontakt" className="btn btn-primary">Kontaktformular</Link>
 </div>
 <div className="about-image">
 <img
 src={veranstaltungenHero}
 alt="Veranstaltungen Minigolfanlage Dreiländereck"
 loading="lazy"
 />
 </div>
 </div>
 </div>
 </section>
 </>
 )
}