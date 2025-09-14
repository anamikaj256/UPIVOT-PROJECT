import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function History() {
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    api.getAttempts('limit=5').then(data => {
      if (!mounted) return
      // The API returns { ok, count, data }
      setAttempts(data?.data || [])
      setLoading(false)
    }).catch(err => {
      if (!mounted) return
      setError(err)
      setLoading(false)
    })
    return () => { mounted = false }
  }, [])

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>Recent Attempts</h2>

      {loading && <div className="muted">Loading…</div>}
      {error && <div className="error">Error: {String(error.message || error)}</div>}

      {!loading && !error && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {attempts.length === 0 && <div className="muted">No attempts yet.</div>}
          {attempts.map(a => (
            <div key={a._id} className="attempt">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className="title">{a.drill?.title || 'Drill'}</div>
                  <div className="meta">{new Date(a.createdAt).toLocaleString()}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Score: {a.score}</div>
              </div>
              {a.details && (
                <details style={{ marginTop: 8 }}>
                  <summary style={{ cursor: 'pointer', fontSize: 13 }}>View details</summary>
                  <pre style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{JSON.stringify(a.details, null, 2)}</pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
