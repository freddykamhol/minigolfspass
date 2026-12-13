import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CookieBanner from './CookieBanner'
import logoImg from '../assets/images/logo.webp'

const NAV_ITEMS = [
  { label: 'Startseite', href: '/' },
  {
    label: 'Unsere Anlage',
    href: '/unsere-anlage',
    children: [
      { label: 'Galerie', href: '/galerie' },
      { label: 'Spielpreise', href: '/spielpreise' },
    ],
  },
  { label: 'Speise- und Getränkekarte', href: '/speisekarte' },
  {
    label: 'Platzordnung',
    href: '/platzordnung',
    children: [{ label: 'Spielregeln', href: '/spielregeln' }],
  },
  { label: 'Events', href: '/events' },
  { label: 'Kontakt', href: '/kontakt' },
]

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedItem, setExpandedItem] = useState(null)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setExpandedItem(null)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <a href="#content" className="skip-link">Zum Inhalt springen</a>

      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            <img
              src={logoImg}
              alt="Minigolfanlage Dreiländereck"
              width="64"
              height="64"
            />
          </Link>

          <nav className="desktop-nav">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.label} className={item.children ? 'has-children' : ''}>
                  <Link
                    to={item.href}
                    className={location.pathname === item.href ? 'active' : ''}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="submenu">
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <Link
                            to={child.href}
                            className={location.pathname === child.href ? 'active' : ''}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          </div>
      </header>

      <button
        className={`mobile-toggle ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={mobileOpen ? 'Menü schließen' : 'Menü öffnen'}
        aria-expanded={mobileOpen}
      >
        <span /><span /><span />
      </button>

      <div className={`mobile-menu ${mobileOpen ? 'mobile-menu-open' : ''}`}>
        <nav className="mobile-menu-nav">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <div className="mobile-nav-item-row">
                  <Link
                    to={item.href}
                    className={`mobile-nav-link ${location.pathname === item.href ? 'active' : ''}`}
                    onClick={() => !item.children && setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <button
                      className={`mobile-nav-expand ${expandedItem === item.label ? 'expanded' : ''}`}
                      onClick={() => setExpandedItem(expandedItem === item.label ? null : item.label)}
                      aria-label={`${item.label} Untermenü`}
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  )}
                </div>
                {item.children && (
                  <div className={`mobile-submenu ${expandedItem === item.label ? 'open' : ''}`}>
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        to={child.href}
                        className={`mobile-submenu-link ${location.pathname === child.href ? 'active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu-footer">
          <div className="mobile-menu-socials">
            <a href="https://www.facebook.com/beverungenminigolf" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="http://instagram.com/minigolfbev/" target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
          <p className="mobile-menu-contact">
            <a href="tel:+4952733298771">+49 (0) 5273 – 3298771</a>
          </p>
        </div>
      </div>

      {mobileOpen && <div className="mobile-backdrop" onClick={() => setMobileOpen(false)} />}

      <main id="content">{children}</main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <img
              src={logoImg}
              alt="Minigolfanlage Dreiländereck"
              width="80"
              height="80"
            />
            <p className="footer-tagline">Minigolfanlage Dreiländereck</p>
          </div>
          <div className="footer-links">
            <h4>Rechtliches</h4>
            <ul>
              <li><Link to="/kontakt">Kontakt</Link></li>
              <li><Link to="/platzordnung">Platzordnung</Link></li>
              <li><Link to="/impressum">Impressum</Link></li>
              <li><Link to="/datenschutz">Datenschutzerklärung</Link></li>
              <li><Link to="/cookies">Cookie-Richtlinie</Link></li>
            </ul>
          </div>
          <div className="footer-social">
            <h4>Folgen Sie uns</h4>
            <div className="footer-social-icons">
              <a href="https://www.facebook.com/beverungenminigolf" target="_blank" rel="noopener noreferrer" className="footer-social-icon" aria-label="Facebook">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href="http://instagram.com/minigolfbev/" target="_blank" rel="noopener noreferrer" className="footer-social-icon" aria-label="Instagram">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <div className="footer-divider" />
            <p>Copyright &copy; 2026 Minigolfanlage Dreiländereck<br/>Powered by <a href="https://katechnologies.de" target="_blank" rel="noopener noreferrer">KA Technologies</a></p>
          </div>
        </div>
      </footer>

      <CookieBanner />
    </>
  )
}