import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../api/client'
import type { Me, SectionKey } from '../api/types'

interface AuthState {
  me: Me | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  canEdit: (section: SectionKey) => boolean
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    // Lädt den Login-Status und setzt dabei das XSRF-TOKEN-Cookie
    api.me().then(setMe).catch(() => setMe(null))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    try {
      const result = await api.login(username, password)
      setMe(result)
      return result.authenticated
    } catch {
      return false
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } finally {
      setMe(await api.me().catch(() => null))
    }
  }, [])

  const value = useMemo<AuthState>(() => ({
    me,
    login,
    logout,
    canEdit: (section) => !!me?.authenticated && me.sections.includes(section),
  }), [me, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth außerhalb von AuthProvider')
  return ctx
}
