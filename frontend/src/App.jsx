import { Navigate, Route, Routes } from 'react-router'
import { RouteProtegee } from './components/RouteProtegee'
import { RouteVisiteur } from './components/RouteVisiteur'
import { ConnexionPage } from './pages/ConnexionPage'
import { InscriptionPage } from './pages/InscriptionPage'
import { MesClubsPage } from './pages/MesClubsPage'
import { ROUTES } from './constants/routes'

export function App() {
  return (
    <Routes>
      <Route element={<RouteVisiteur />}>
        <Route path={ROUTES.CONNEXION} element={<ConnexionPage />} />
        <Route path={ROUTES.INSCRIPTION} element={<InscriptionPage />} />
      </Route>

      <Route element={<RouteProtegee />}>
        {/* La page d'accueil d'un utilisateur connecté, c'est la liste de ses clubs. */}
        <Route path={ROUTES.ACCUEIL} element={<MesClubsPage />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.ACCUEIL} replace />} />
    </Routes>
  )
}
