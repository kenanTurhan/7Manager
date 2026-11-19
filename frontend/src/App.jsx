import { Navigate, Route, Routes } from 'react-router'
import { RouteProtegee } from './components/RouteProtegee'
import { RouteVisiteur } from './components/RouteVisiteur'
import { AccueilPage } from './pages/AccueilPage'
import { ConnexionPage } from './pages/ConnexionPage'
import { InscriptionPage } from './pages/InscriptionPage'
import { ROUTES } from './constants/routes'

export function App() {
  return (
    <Routes>
      <Route element={<RouteVisiteur />}>
        <Route path={ROUTES.CONNEXION} element={<ConnexionPage />} />
        <Route path={ROUTES.INSCRIPTION} element={<InscriptionPage />} />
      </Route>

      <Route element={<RouteProtegee />}>
        <Route path={ROUTES.ACCUEIL} element={<AccueilPage />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.ACCUEIL} replace />} />
    </Routes>
  )
}
