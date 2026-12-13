import { useState, useEffect } from 'react'
import galerieHero from '../assets/images/galerie.webp'

export default function Galerie() {
	const [categories, setCategories] = useState([])
	const [active, setActive] = useState(null)
	const [lightbox, setLightbox] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		fetch('/api/gallery')
			.then(res => res.json())
			.then(data => {
				setCategories(data)
				if (data.length > 0) setActive(data[0].name)
			})
			.catch(err => console.error('Failed to load gallery:', err))
			.finally(() => setLoading(false))
	}, [])

	const activeImages = categories.find(c => c.name === active)?.images || []

	return (
		<>
			<section className="page-hero">
				<div className="page-hero-bg">
					<img src={galerieHero} alt="" loading="eager" />
					<div className="page-hero-overlay" />
				</div>
				<div className="container">
					<span className="section-label">Weil Bilder mehr als 1000 Worte sagen</span>
					<h1>Bilder und Videos</h1>
				</div>
			</section>

			<section className="section-padding">
				<div className="container">
					{loading ? (
						<p className="admin-empty">Laden...</p>
					) : categories.length > 0 ? (
						<>
							<div className="gallery-tabs">
								{categories.map((cat) => (
									<button
										key={cat.name}
										className={`gallery-tab ${active === cat.name ? 'active' : ''}`}
										onClick={() => setActive(cat.name)}
									>
										{cat.name}
									</button>
								))}
							</div>

							<div className="gallery-grid">
								{activeImages.map((img, i) => (
									<button
										key={i}
										className="gallery-item"
										onClick={() => setLightbox(img)}
									>
										<img src={img} alt="" loading="lazy" />
									</button>
								))}
							</div>
						</>
					) : (
						<div className="gallery-empty">
							<p>Keine Bilder vorhanden.</p>
						</div>
					)}
				</div>
			</section>

			{lightbox && (
				<div className="lightbox" onClick={() => setLightbox(null)}>
					<div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
						<img src={lightbox} alt="" />
						<button className="lightbox-close" onClick={() => setLightbox(null)}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
								<path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
							</svg>
						</button>
					</div>
				</div>
			)}
		</>
	)
}