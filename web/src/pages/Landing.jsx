import React from 'react'
import GoogleLogo from '../assets/Google_logo.png'



export default function Landing() {
  return (
    <div style={{ maxWidth: '48rem', margin: '0 auto', textAlign: 'center', paddingTop: '5rem', paddingBottom: '5rem' }}>
      <h1 style={{ fontSize: '2.25rem', fontWeight: 700, marginBottom: '1rem' }}>Welcome to Upivot</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>Practice interview drills & track your progress.</p>

      <a
        href="http://localhost:4000/auth/google"
        className="btn ghost"
        rel="noopener noreferrer"
        style={{ display: 'inline-flex', alignItems: 'center' }}
      >
        <img src={GoogleLogo} alt="Google" style={{ width: 20, marginRight: 8 }} />
        Sign in with Google
      </a>
    </div>
  )
}   