import React from 'react'
import { Link } from 'react-router-dom'

export default function DrillCard({ drill }) {
  return (
    <div className="card">
      <h3 className="card-title">{drill.title}</h3>
      <p className="card-desc">{drill.description}</p>
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 12, color: '#6b7280' }}>{drill.difficulty || 'easy'}</div>
        <Link to={`/drill/${drill._id}`} style={{ fontSize: 14, color: '#2563eb', textDecoration: 'none' }}>Open</Link>
      </div>
    </div>
  )
}
