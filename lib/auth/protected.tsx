import { redirect } from 'next/navigation'
import { getCurrentUser, getUserRole } from './session'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

export async function ProtectedRoute({ 
  children, 
  allowedRoles 
}: ProtectedRouteProps) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const role = await getUserRole()
    
    if (!role || !allowedRoles.includes(role)) {
      redirect('/unauthorized')
    }
  }

  return <>{children}</>
}
