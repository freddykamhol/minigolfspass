import galerieHero from '../assets/images/galerie.webp'

const PRICES = [
 {
 title: 'Einzelpersonen',
 items: [
 { label: 'Erwachsene', value: '5,00 €' },
 { label: 'Kinder (bis 14 Jahre)', value: '3,50 €' },
 { label: 'Ermäßigt (Schüler, Studenten, Schwerbehinderte)', value: '4,00 €' },
 ],
 },
 {
 title: 'Gruppen (ab 10 Personen)',
 items: [
 { label: 'Erwachsene', value: '4,00 €' },
 { label: 'Kinder (bis 14 Jahre)', value: '3,00 €' },
 ],
 },
 {
 title: '10er-Karte',
 items: [
 { label: 'Erwachsene', value: '40,00 €' },
 { label: 'Kinder (bis 14 Jahre)', value: '28,00 €' },
 ],
 },
 {
 title: 'Saisonkarte',
 items: [
 { label: 'Erwachsene', value: '80,00 €' },
 { label: 'Kinder (bis 14 Jahre)', value: '55,00 €' },
 ],
 },
 {
 title: 'Leihausrüstung',
 items: [
 { label: 'Schläger + Ball', value: 'inklusive' },
 { label: 'Scorekarte', value: 'inklusive' },
 ],
 },
]

export default function Spielpreise() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={galerieHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Transparent & fair</span>
 <h1>Alle Preise auf einen Blick</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="prices-grid">
 {PRICES.map((card) => (
 <div key={card.title} className="price-card">
 <h3 className="price-card-title">{card.title}</h3>
 <div className="price-list">
 {card.items.map((item) => (
 <div key={item.label} className="price-item">
 <span className="price-label">{item.label}</span>
 <span className="price-value">{item.value}</span>
 </div>
 ))}
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>
 </>
 )
}