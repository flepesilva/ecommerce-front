import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'
import { ReactNode } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'admin' | 'user'
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // El backend retorna role en mayúsculas, hacemos comparación case-insensitive
  if (requiredRole && user.role.toLowerCase() !== requiredRole && user.role.toLowerCase() !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
