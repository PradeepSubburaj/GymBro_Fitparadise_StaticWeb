import { createContext, useContext, useMemo, useState } from 'react'
import { authApi, type LoginPayload, type RegisterPayload } from '../services/gym-api'
import { getStoredSession, setStoredSession, type AuthSession } from '../lib/auth-storage'

interface AuthContextValue {
  session: AuthSession | null
  isAuthenticated: boolean
  role: string | null
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession())

  const login = async (payload: LoginPayload): Promise<void> => {
    const result = await authApi.login(payload)
    setStoredSession(result)
    setSession(result)
  }

  const register = async (payload: RegisterPayload): Promise<void> => {
    const result = await authApi.register(payload)
    setStoredSession(result)
    setSession(result)
  }

  const logout = async (): Promise<void> => {
    try {
      if (session?.refreshToken) {
        await authApi.logout(session.refreshToken)
      }
    } finally {
      setStoredSession(null)
      setSession(null)
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session?.accessToken),
      role: session?.user.roleName ?? null,
      login,
      register,
      logout,
    }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}

