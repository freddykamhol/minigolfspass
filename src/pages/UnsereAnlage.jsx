import { Link } from 'react-router-dom'
import anlageHero from '../assets/images/anlage.webp'
import bahn1 from '../assets/images/lanes/Bahn1.webp'
import bahn2 from '../assets/images/lanes/Bahn2.webp'
import bahn3 from '../assets/images/lanes/Bahn3.webp'
import bahn4 from '../assets/images/lanes/Bahn4.webp'
import bahn5 from '../assets/images/lanes/Bahn5.webp'
import bahn6 from '../assets/images/lanes/Bahn6.webp'
import bahn7 from '../assets/images/lanes/Bahn7.webp'
import bahn8 from '../assets/images/lanes/Bahn8.webp'
import bahn9 from '../assets/images/lanes/Bahn9.webp'
import bahn10 from '../assets/images/lanes/Bahn10.webp'
import bahn11 from '../assets/images/lanes/Bahn11.webp'
import bahn12 from '../assets/images/lanes/Bahn12.webp'
import bahn13 from '../assets/images/lanes/Bahn13.webp'
import bahn14 from '../assets/images/lanes/Bahn14.webp'
import bahn15 from '../assets/images/lanes/Bahn15.webp'
import bahn16 from '../assets/images/lanes/Bahn16.webp'
import bahn17 from '../assets/images/lanes/Bahn17.webp'
import bahn18 from '../assets/images/lanes/Bahn18.webp'

const LANES = [
 { name: '3 Pyramiden', img: bahn1 },
 { name: 'Wippe', img: bahn2 },
 { name: 'Windmühle', img: bahn3 },
 { name: 'Passagen', img: bahn4 },
 { name: 'Mittelhügel', img: bahn5 },
 { name: 'Bodenwellen', img: bahn6 },
 { name: 'Stumpfe Kegel', img: bahn7 },
 { name: 'Labyrinth', img: bahn8 },
 { name: 'Rohrhügel', img: bahn9 },
 { name: 'Wasserfall', img: bahn10 },
 { name: 'Vulkan', img: bahn11 },
 { name: 'Große Brücke', img: bahn12 },
 { name: 'Sprungschanze', img: bahn13 },
 { name: 'Salto', img: bahn14 },
 { name: 'Liegende Schleife', img: bahn15 },
 { name: 'Spitzer Winkel', img: bahn16 },
 { name: 'Sandschüssel', img: bahn17 },
 { name: 'Blitz', img: bahn18 },
]

export default function UnsereAnlage() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={anlageHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Ein wenig Geschichte</span>
 <h1>Minigolfanlage in Beverungen</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="prose">
 <p>
 Die Minigolfanlage in Beverungen existiert seit über drei Jahrzehnten. Direkt am Radweg R99 gelegen, ist sie ein beliebtes Ziel für Radfahrer und Besucher. Auf mehr als 2.900 Quadratmetern bietet die Anlage Spaß auf achtzehn Bahnen mit verschiedenen Hindernissen und Schwierigkeitsgraden.
 </p>
 <p>
 Im Frühjahr 2021 wurde eine neue Umzäunung installiert, die den alten Maschendraht- und Stacheldrahtzaun ersetzte, der deutlich in die Jahre gekommen war. Die Stadt Beverungen half bei der Anschaffung, die Montage erfolgte durch die Betreiber selbst.
 </p>
 <p>
 In den vorangegangenen Jahren fand eine umfangreiche Modernisierung statt. Im Frühjahr 2020 wurden alle Betonplatten unter den Bahnen neu verlegt, sodass sie wieder gerade liegen und Stolperfallen durch unebene Flächen beseitigt wurden.
 </p>
 <p>
 Ein häufiger Gästewunsch wurde ebenfalls erfüllt: Zwischen den einzelnen Bahnen wurden Sitzgelegenheiten geschaffen, die kurze Pausen direkt neben dem Spielfeld ermöglichen. Mehr als vierzehn Tonnen Kies wurden im Frühjahr 2020 verarbeitet, um dieses Ergebnis zu erzielen. Im Jahr zuvor gab es neue Score-Desks, eine erweiterte Sonnenterrasse und eine neu angeschaffte Toilettenanlage.
 </p>
 <p>
 Die Betreiber werden auch in den kommenden Jahren weiter ausbauen und modernisieren, damit sich Gäste stets wohlfühlen — und freuen sich auf eine tolle Saison gemeinsam mit den Besuchern.
 </p>
 </div>
 </div>
 </section>

 <section className="section-padding lanes-section">
 <div className="container">
 <div className="features-header">
 <span className="section-label">18-Facher Spielspaß</span>
 <h2 className="section-title">Unsere Minigolfbahnen</h2>
 </div>
 <div className="lanes-grid">
 {LANES.map((lane, i) => (
 <div key={lane.name} className="lane-card">
 <div className="lane-image">
 <img src={lane.img} alt={lane.name} loading="lazy" />
 <span className="lane-number">{i + 1}</span>
 </div>
 <div className="lane-body">
 <h4>{lane.name}</h4>
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>

 <section className="section-padding cta-section">
 <div className="container cta-inner">
 <h2>Lust auf eine Runde?</h2>
 <p>Kommen Sie vorbei oder planen Sie Ihren Besuch.</p>
 <div className="cta-actions">
 <Link to="/spielpreise" className="btn btn-primary">Preise ansehen</Link>
 <Link to="/kontakt" className="btn btn-secondary">Kontakt aufnehmen</Link>
 </div>
 </div>
 </section>
 </>
 )
}