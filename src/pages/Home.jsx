import { Link } from 'react-router-dom'
import Map from '../components/Map'
import OpeningHours from '../components/OpeningHours'
import chilloutMain from '../assets/chilloutbay/chilloutbay.webp'
import chillout1 from '../assets/chilloutbay/chilloutbay1.webp'
import chillout2 from '../assets/chilloutbay/chilloutbay2.webp'
import heroImg from '../assets/images/hero.webp'
import anlageImg from '../assets/images/anlage.webp'
import veranstaltungenImg from '../assets/images/veranstaltungen.webp'
import rg2022Img from '../assets/images/rg2022.webp'
import rg2023Img from '../assets/images/rg2023.webp'

const FEATURES = [
  {
    title: 'Spielspaß auf 18 Bahnen',
    image: anlageImg,
    linkText: 'Unsere Anlage',
    linkHref: '/unsere-anlage',
  },
  {
    title: 'Unser Biergarten',
    image: heroImg,
    linkText: 'Zur Speisekarte',
    linkHref: '/speisekarte',
  },
  {
    title: 'Veranstaltungen',
    image: veranstaltungenImg,
    linkText: 'Ihre Veranstaltung bei uns',
    linkHref: '/events',
  },
]


export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-bg">
          <img src={heroImg} alt="" loading="eager" />
          <div className="hero-overlay" />
        </div>
        <div className="container hero-content">
          <div className="hero-text-backdrop">
            <span className="section-label hero-label">Willkommen in Beverungen</span>
            <h1>Minigolfanlage Dreiländereck</h1>
            <p className="hero-subtitle">
              Erleben Sie unvergesslichen Spaß bei einer gemütlichen Runde Minigolf auf unserer
              18-Bahnen-Minigolfanlage.
            </p>
            <div className="hero-actions">
              <a href="#anfahrt" className="btn btn-primary">Öffnungszeiten</a>
              <Link to="/kontakt" className="btn btn-outline-light">Nachricht schreiben</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding about-section">
        <div className="container">
          <div className="about-grid">
            <div className="about-content">
              <span className="section-label">Über uns</span>
              <h2 className="section-title">Genießen Sie eine gemütliche Runde in Beverungen</h2>
              <p>
                Erleben Sie unvergesslichen Spaß bei einer gemütlichen Runde Minigolf auf unserer
                18-Bahnen-Minigolfanlage. Gäste können sich vorab online einen Eindruck von unseren
                Bahnen verschaffen. Auch Nicht-Spieler sind herzlich willkommen, im Biergarten bei
                Speisen oder Getränken zu entspannen. Die Anlage ist für alle Altersgruppen geeignet —
                ob beim Spielen oder einfach nur draußen Zeit verbringen.
              </p>
              <p>
                Für Veranstaltungen wie Firmenfeiern oder Geburtstage unterstützt das Team bei der
                reibungslosen Durchführung. Von Getränken bis zur Essensauswahl wird alles organisiert,
                und externe Anbieter ermöglichen weitere Individualisierung. Sprechen Sie uns gerne an!
              </p>
              <p className="about-feedback">
                Haben Sie Anregungen oder fehlt Ihnen etwas? Dann schreiben Sie uns gerne!
              </p>
              <Link to="/kontakt" className="btn btn-secondary">Nachricht schreiben</Link>
            </div>
            <div className="about-image">
              <img src={anlageImg} alt="Minigolfanlage Dreiländereck" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding features-section">
        <div className="container">
          <div className="features-header">
            <span className="section-label">Perfekte Unterhaltung für jede Altersgruppe</span>
            <h2 className="section-title">Unser Angebot im Überblick</h2>
          </div>
          <div className="features-grid">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="feature-card">
                <div className="feature-image">
                  <img src={feature.image} alt="" loading="lazy" />
                </div>
                <div className="feature-body">
                  <h4>{feature.title}</h4>
                  <Link to={feature.linkHref} className="feature-link">
                    {feature.linkText}
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding awards-section">
        <div className="container">
          <div className="awards-layout">
            <div className="awards-text">
              <span className="section-label">Ausgezeichnet</span>
              <h2 className="section-title">Restaurant Guru Empfehlungen</h2>
              <p>
                Wir sind stolz darauf, vom Restaurant Guru für unsere hervorragende
                Gastronomie und Gastfreundschaft ausgezeichnet worden zu sein. Diese
                Anerkennung bestätigt unser Engagement für Qualität und einen
                unvergesslichen Aufenthalt.
              </p>
            </div>
            <div className="awards-badges">
              <div className="award-card">
                <img src={rg2022Img} alt="Restaurant Guru Recommended 2022" loading="lazy" />
                <span className="award-label">2022</span>
              </div>
              <div className="award-card">
                <img src={rg2023Img} alt="Restaurant Guru Recommended 2023" loading="lazy" />
                <span className="award-label">2023</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding chillout-section">
        <div className="container">
          <div className="chillout-layout">
            <div className="chillout-content">
              <span className="section-label">Neu bei uns</span>
              <h2 className="section-title">Chill out Bay</h2>
              <p>
                Unsere neue Beach-Ecke lädt zum Entspannen und Genießen ein. Direkt an der Weser
                gelegen, bietet die Chill out Bay eine einzigartige Atmosphäre für sonnige Stunden.
                Ob nach einer Runde Minigolf oder einfach nur zum Verweilen — hier finden Sie
                Ihren Platz zum Relaxen.
              </p>
              <p>
                Genießen Sie erfrischende Getränke und kleine Snacks in unserem Strandbereich mit
                gemütlichen Liegestühlen und Sonnenschirmen. Der perfekte Ort für Familien,
                Freunde und alle, die das besondere Ambiente schätzen.
              </p>
              <Link to="/kontakt" className="btn btn-primary">Mehr erfahren</Link>
            </div>
            <div className="chillout-gallery">
              <div className="chillout-image main">
                <img src={chilloutMain} alt="Chill out Bay - Beach Bereich" loading="lazy" />
              </div>
              <div className="chillout-image-grid">
                <div className="chillout-image">
                  <img src={chillout1} alt="Chill out Bay - Entspannung" loading="lazy" />
                </div>
                <div className="chillout-image">
                  <img src={chillout2} alt="Chill out Bay - Atmosphäre" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding testimonials-section">
        <div className="container">
          <div className="features-header">
            <span className="section-label">Zweite Meinung?</span>
            <h2 className="section-title">Das sagen unsere Gäste</h2>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">„Tolle Anlage, sehr gepflegt und das Personal ist super freundlich. Der Biergarten lädt zum Verweilen ein. Perfekt für einen Familientag!"</p>
              <span className="testimonial-author">— Michael S.</span>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">„Wunderschöne Minigolfanlage direkt an der Weser. Die Bahnen sind abwechslungsreich und gut gepflegt. Kommen gerne wieder!"</p>
              <span className="testimonial-author">— Sarah K.</span>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">„Ideal für Gruppen und Geburtstage. Das Team hat alles perfekt organisiert. Essen und Getränke waren top. Absolute Empfehlung!"</p>
              <span className="testimonial-author">— Thomas W.</span>
            </div>
          </div>
        </div>
      </section>

      <section id="anfahrt" className="section-padding hours-section">
        <div className="container">
          <div className="hours-grid">
            <div className="hours-content">
              <span className="section-label">Wann Sie uns antreffen</span>
              <OpeningHours />
              <p className="hours-note">
                Sie möchten die Anlage außerhalb der regulären Zeiten nutzen, auch kurzfristig? Rufen
                Sie an oder senden Sie eine Anfrage. Gemeinsam finden wir einen Weg!
              </p>
            </div>
            <div className="hours-map">
              <div className="map-container">
                <Map />
              </div>
              <p className="map-address">Am Hakel / Weserwiesen, 37688 Beverungen</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}