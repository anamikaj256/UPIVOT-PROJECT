import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import DrillCard from '../components/DrillCard'

export default function Dashboard() {
  const [drills, setDrills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    api.getDrills().then(data => {
      if (!mounted) return
      setDrills(data?.data || [])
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
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>Drills</h2>

      {loading && <div className="muted">Loading drills…</div>}
      {error && <div className="error">Failed to load drills: {String(error.message || error)}</div>}

      {!loading && !error && (
        <div className="grid">
          {drills.length === 0 ? (
            <div className="muted">No drills found.</div>
          ) : (
            drills.map(d => <DrillCard key={d._id} drill={d} />)
          )}
        </div>
      )}
    </div>
  )
}
