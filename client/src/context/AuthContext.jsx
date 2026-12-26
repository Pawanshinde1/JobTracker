import { createContext, useContext, useMemo, useState } from 'react'
import api, { setAccessToken } from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)

  const acceptSession = (nextSession) => {
    setAccessToken(nextSession.token)
    setSession({ token: nextSession.token, user: nextSession.user })
  }

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    acceptSession(data)
    return data
  }

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details)
    acceptSession(data)
    return data
  }

  const logout = () => {
    setAccessToken(null)
    setSession(null)
  }

  const value = useMemo(() => ({
    user: session?.user || null,
    isAuthenticated: Boolean(session?.token),
    login,
    register,
    logout,
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
