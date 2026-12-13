import biergartenHero from '../assets/images/biergarten.webp'

export default function Speisekarte() {
 return (
 <>
 <section className="page-hero">
 <div className="page-hero-bg">
 <img src={biergartenHero} alt="" loading="eager" />
 <div className="page-hero-overlay" />
 </div>
 <div className="container">
 <span className="section-label">Erfrischungen und Stärkungen</span>
 <h1>Unser Biergarten</h1>
 </div>
 </section>

 <section className="section-padding">
 <div className="container">
 <div className="menu-highlight">
 <p>
 Genießen Sie in unserem gemütlichen Biergarten erfrischende Getränke und kleine Snacks.
 Ob ein kühles Bier, ein Eis oder eine Currywurst — für jeden Geschmack ist etwas dabei.
 </p>
 <p>
 Die aktuelle Speisekarte finden Sie vor Ort oder fragen Sie unser freundliches Team.
 </p>
 </div>
 </div>
 </section>
 </>
 )
}