import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'

// Pages réservées aux visiteurs non connectés (connexion, inscription).
// C'est aussi elle qui redirige juste après une connexion réussie.
export function RouteVisiteur() {
  const { estConnecte } = useAuth()
  const location = useLocation()

  if (estConnecte) {
    return <Navigate to={location.state?.depuis ?? ROUTES.ACCUEIL} replace />
  }
  return <Outlet />
}
