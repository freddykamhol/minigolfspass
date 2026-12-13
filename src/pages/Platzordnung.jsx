import anlageHero from '../assets/images/anlage.webp'

const RULES = [
 'Das Betreten der Bahnen beim Spielen ist erlaubt, während Hindernisse und nicht ebenerdige Flächen tabu sind.',
 'Hindernisse müssen überwunden werden, bevor vom Liegepunkt des Balls weitergespielt wird. Scheitert dies oder springt der Ball heraus, muss die Bahn von vorne an begonnen werden.',
 'Es sind maximal 6 Schläge zur Verfügung. Wird nicht eingelocht, resultiert dies in 6 + 1 = 7 notierten Schlägen als Strafe. Gewinner ist, wer die wenigsten Schläge hat.',
 'Verlässt ein Ball die Bahn, wird er an der Austrittsstelle wieder eingesetzt. Verunreinigungen sind hinzunehmen, wobei Dinge wie Blätter vor dem Schlagen des Balls von der Bahn eigenständig zu entfernen sind.',
]

export default function Platzordnung() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={anlageHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Für ein gemütliches Miteinander</span>
 <h1>Unsere Platzordnung</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="rules-list">
 {RULES.map((rule, i) => (
 <div key={i} className="rule-item">
 <span className="rule-number">{i + 1}</span>
 <p>{rule}</p>
 </div>
 ))}
 </div>
 </div>
 </section>
 </>
 )
}