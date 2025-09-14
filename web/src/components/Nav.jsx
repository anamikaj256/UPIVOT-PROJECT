import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

// Backend base (dev: http://localhost:4000). You can override via Vite env VITE_API_BASE
const BACKEND = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

export default function Nav() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true

    // Check current auth state by calling backend /auth/me (expects cookie-based auth)
    fetch(`${BACKEND}/auth/me`, { credentials: 'include' })
      .then(res => {
        if (!mounted) return
        if (!res.ok) {
          setUser(null)
          return null
        }
        return res.json()
      })
      .then(data => {
        if (!mounted) return
        if (data && data.user) setUser(data.user)
      })
      .catch(() => {
        if (!mounted) return
        setUser(null)
      })

    return () => { mounted = false }
  }, [])

  const handleLogout = async () => {
    try {
      // call backend logout which should clear the auth cookie
      await fetch(`${BACKEND}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      })
    } catch (e) {
      // ignore network errors; still proceed to clear client state
      console.error('Logout request failed', e)
    }

    setUser(null)
    // go to landing page
    navigate('/')
  }

  const handleBrandClick = (e) => {
    if (user) {
      // prevent going to landing when logged in
      e.preventDefault()
    }
    // if not logged in, let the Link behave normally and go to "/"
  }

  return (
    <header className="header">
      <div className="nav-container">
        <Link to="/" className="brand" onClick={handleBrandClick} >Upivot</Link>
        <nav className="nav-links" aria-label="Main navigation">
          {/* only show dashboard/history when a user is signed in */}
          {user && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/history">History</Link>
            </>
          )}

          {/* Keep the existing visual spot for sign-in; show a logout button when signed in */}
          {user ? (
            <button onClick={handleLogout} className="signin">Logout</button>
          ) : (
            // use absolute backend URL so the browser navigates to your server (port 4000) to start OAuth
            <a href={`${BACKEND}/auth/google`} className="signin">Sign in</a>
          )}
        </nav>
      </div>
    </header>
  )
}
