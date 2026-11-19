import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'

// Pages réservées aux utilisateurs connectés.
export function RouteProtegee() {
  const { estConnecte } = useAuth()
  const location = useLocation()

  if (!estConnecte) {
    // On mémorise la page demandée pour y revenir après la connexion.
    return <Navigate to={ROUTES.CONNEXION} replace state={{ depuis: location.pathname }} />
  }
  return <Outlet />
}
