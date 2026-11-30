import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'

// Pages réservées aux admins de l'application.
// C'est du confort : la vraie sécurité est dans le back, qui revérifie le rôle à chaque requête.
export function RouteAdmin() {
  const { utilisateur } = useAuth()

  if (!utilisateur?.admin) {
    return <Navigate to={ROUTES.ACCUEIL} replace />
  }
  return <Outlet />
}
