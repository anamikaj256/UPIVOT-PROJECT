const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

async function request(path, opts = {}) {
  const url = `${BASE}${path}`
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts
  })

  const text = await res.text()
  let data
  try { data = text ? JSON.parse(text) : null } catch (e) { data = text }

  if (!res.ok) {
    const err = new Error(data?.error || res.statusText || 'API error')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const api = {
  getDrills: (q = '') => request(`/api/drills${q ? '?' + q : ''}`),
  getDrill: (id) => request(`/api/drills/${id}`),
  postAttempt: (payload) => request('/api/attempts', { method: 'POST', body: JSON.stringify(payload) }),
  getAttempts: (query = '') => request(`/api/attempts${query ? '?' + query : ''}`),
  getMe: () => request('/api/me')
}
