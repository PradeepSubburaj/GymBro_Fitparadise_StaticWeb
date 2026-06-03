import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/auth-context'

export function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode
  roles?: string[]
}) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && role && !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

