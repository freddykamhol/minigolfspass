import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin() {
	const [username, setUsername] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()

	const handleLogin = async (e) => {
		e.preventDefault()
		setError('')
		setLoading(true)
		try {
			const res = await fetch('/api/admin/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ username, password }),
			})
			const data = await res.json()
			if (res.ok && data.token) {
				sessionStorage.setItem('admin-token', data.token)
				navigate('/admin/dashboard')
			} else {
				setError(data.error || 'Ungültige Zugangsdaten')
			}
		} catch {
			setError('Verbindungsfehler. Bitte versuchen Sie es später erneut.')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="admin-login-page">
			<div className="admin-login-card">
				<h1>Admin Login</h1>
				<p>Minigolfanlage Dreiländereck</p>
				<form onSubmit={handleLogin}>
					<div className="form-group">
						<label htmlFor="username">Benutzername</label>
						<input
							type="text"
							id="username"
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							required
							disabled={loading}
						/>
					</div>
					<div className="form-group">
						<label htmlFor="password">Passwort</label>
						<input
							type="password"
							id="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							disabled={loading}
						/>
					</div>
					{error && <p className="form-error">{error}</p>}
					<button type="submit" className="btn btn-primary" disabled={loading}>
						{loading ? 'Anmeldung...' : 'Anmelden'}
					</button>
				</form>
			</div>
		</div>
	)
}