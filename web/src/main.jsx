import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
















/* ===================== Notes ===================== */
// - This bundle uses Tailwind CSS classes. Make sure your Vite setup includes Tailwind.
// - The API helper uses `credentials: 'include'` so cookies (upivot_sid) are sent.
// - Adjust VITE_API_BASE in your .env (Vite) if your backend runs elsewhere.
// - For production handle auth states, redirects, and protected routes properly.
