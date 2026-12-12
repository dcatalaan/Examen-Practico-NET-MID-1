import { createContext, useContext } from 'react'

export function parseToken(token, now = Date.now()) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const exp = payload.exp * 1000
    return exp > now ? { email: payload.email, role: payload.role, exp } : null
  } catch {
    return null
  }
}

export const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)
