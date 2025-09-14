import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Drill from './pages/Drill'
import History from './pages/History'
import Nav from './components/Nav'

export default function App() {
  return (
    <div className="app">
      <Nav />
      <main className="main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/drill/:id" element={<Drill />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  )
}
