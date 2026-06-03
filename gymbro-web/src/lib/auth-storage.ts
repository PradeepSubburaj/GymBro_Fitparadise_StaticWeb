export interface AuthUser {
  id: number
  fullName: string
  email: string
  roleName: string
  isWhatsAppNumber: boolean
  enableWhatsAppNotifications: boolean
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAtUtc: string
  user: AuthUser
}

const SESSION_KEY = 'gymbro.session'

export function getStoredSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

export function setStoredSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY)
    return
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}


