import anlageHero from '../assets/images/anlage.webp'

const RULES = [
 {
 title: 'Bahnbenutzung',
 text: 'Das Betreten der Bahnen beim Spielen ist erlaubt, während Hindernisse und nicht ebenerdige Flächen tabu sind.',
 },
 {
 title: 'Spielablauf',
 text: 'Hindernisse müssen überwunden werden, bevor vom Liegepunkt des Balls weitergespielt wird. Scheitert dies oder springt der Ball heraus, muss die Bahn von vorne an begonnen werden.',
 },
 {
 title: 'Wertung',
 text: 'Es sind maximal 6 Schläge zur Verfügung. Wird nicht eingelocht, resultiert dies in 6 + 1 = 7 notierten Schlägen als Strafe. Gewinner ist, wer die wenigsten Schläge hat.',
 },
 {
 title: 'Besondere Fälle',
 text: 'Verlässt ein Ball die Bahn, wird er an der Austrittsstelle wieder eingesetzt. Verunreinigungen sind hinzunehmen, wobei Dinge wie Blätter vor dem Schlagen des Balls von der Bahn eigenständig zu entfernen sind.',
 },
]

export default function Spielregeln() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={anlageHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Fair Play!</span>
 <h1>Spielregeln</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="game-rules-grid">
 {RULES.map((rule) => (
 <article key={rule.title} className="game-rule-card">
 <h3>{rule.title}</h3>
 <p>{rule.text}</p>
 </article>
 ))}
 </div>
 </div>
 </section>
 </>
 )
}