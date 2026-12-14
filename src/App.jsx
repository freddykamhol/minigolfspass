import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import UnsereAnlage from './pages/UnsereAnlage'
import Galerie from './pages/Galerie'
import Spielpreise from './pages/Spielpreise'
import Speisekarte from './pages/Speisekarte'
import Platzordnung from './pages/Platzordnung'
import Spielregeln from './pages/Spielregeln'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Kontakt from './pages/Kontakt'
import Impressum from './pages/Impressum'
import Datenschutz from './pages/Datenschutz'
import Cookies from './pages/Cookies'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import './App.css'

function App() {
	return (
		<Routes>
			<Route path="/admin/login" element={<AdminLogin />} />
			<Route path="/admin/dashboard" element={<AdminDashboard />} />
			<Route path="/*" element={
				<Layout>
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/unsere-anlage" element={<UnsereAnlage />} />
						<Route path="/galerie" element={<Galerie />} />
						<Route path="/spielpreise" element={<Spielpreise />} />
						<Route path="/speisekarte" element={<Speisekarte />} />
						<Route path="/platzordnung" element={<Platzordnung />} />
						<Route path="/spielregeln" element={<Spielregeln />} />
						<Route path="/events" element={<Events />} />
						<Route path="/events/:id" element={<EventDetail />} />
						<Route path="/kontakt" element={<Kontakt />} />
						<Route path="/impressum" element={<Impressum />} />
						<Route path="/datenschutz" element={<Datenschutz />} />
						<Route path="/cookies" element={<Cookies />} />
					</Routes>
				</Layout>
			} />
		</Routes>
	)
}

export default App