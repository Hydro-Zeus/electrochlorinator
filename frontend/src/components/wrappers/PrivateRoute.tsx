import { useAuth } from '@/context/AuthContext'
import { Navigate } from 'react-router-dom'

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>

  return user ? children : <Navigate to="/auth/login" replace />
}

export default PrivateRoute
