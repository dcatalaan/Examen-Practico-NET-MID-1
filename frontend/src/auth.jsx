import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { api, TOKEN_KEY } from './api'
import { AuthContext, parseToken, useAuth } from './token'

function storedToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token && parseToken(token)) return token
  localStorage.removeItem(TOKEN_KEY)
  return null
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(storedToken)
  const user = useMemo(() => (token ? parseToken(token) : null), [token])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api('/api/auth/login', { method: 'POST', body: { email, password } })
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
  }, [])

  useEffect(() => {
    if (!user) return
    const timer = setTimeout(logout, user.exp - Date.now())
    return () => clearTimeout(timer)
  }, [user, logout])

  const value = useMemo(() => ({ user, isAdmin: user?.role === 'Admin', login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function ProtectedRoute({ role }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to="/products" replace />
  return <Outlet />
}
