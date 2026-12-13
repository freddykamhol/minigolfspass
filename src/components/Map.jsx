import { useEffect, useRef } from 'react'

const BEVERUNGEN_COORDS = [51.6599672, 9.3756660]

export default function Map({ height = '100%', className = '' }) {
	const mapRef = useRef(null)
	const mapInstanceRef = useRef(null)

	useEffect(() => {
		if (!mapRef.current || mapInstanceRef.current) return

		const initMap = async () => {
			try {
				const L = await import('leaflet')
				await import('leaflet/dist/leaflet.css')

				delete L.Icon.Default.prototype._getIconUrl
				L.Icon.Default.mergeOptions({
					iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
					iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
					shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
				})

				const map = L.map(mapRef.current, {
					center: BEVERUNGEN_COORDS,
					zoom: 15,
					scrollWheelZoom: false,
				})

				L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
					attribution: '&copy; OpenStreetMap contributors',
					maxZoom: 19,
				}).addTo(map)

				L.marker(BEVERUNGEN_COORDS)
					.addTo(map)
					.bindPopup('<strong>Minigolfanlage Dreiländereck</strong><br>Am Hakel / Weserwiesen<br>37688 Beverungen')

				mapInstanceRef.current = map
			} catch (err) {
				console.error('Failed to initialize Leaflet map:', err)
			}
		}

		initMap()

		return () => {
			if (mapInstanceRef.current) {
				mapInstanceRef.current.remove()
				mapInstanceRef.current = null
			}
		}
	}, [])

	const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${BEVERUNGEN_COORDS[0]},${BEVERUNGEN_COORDS[1]}`

	return (
		<>
			<div ref={mapRef} className={`leaflet-map ${className}`} style={{ height }} />
			<a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="map-nav-btn">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="M3 11l19-9-9 19-2-8-8-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
				</svg>
				Route planen
			</a>
		</>
	)
}