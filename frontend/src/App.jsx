import { Navigate, Route, Routes } from 'react-router'
import { RouteAdmin } from './components/RouteAdmin'
import { RouteProtegee } from './components/RouteProtegee'
import { RouteVisiteur } from './components/RouteVisiteur'
import { AdminPage } from './pages/AdminPage'
import { ClubPage } from './pages/ClubPage'
import { HistoriquePage } from './pages/HistoriquePage'
import { ConnexionPage } from './pages/ConnexionPage'
import { InscriptionPage } from './pages/InscriptionPage'
import { MatchPage } from './pages/MatchPage'
import { MesClubsPage } from './pages/MesClubsPage'
import { ProfilPage } from './pages/ProfilPage'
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
        <Route path={ROUTES.PROFIL} element={<ProfilPage />} />
        {/* React Router donne la priorité aux chemins fixes (/connexion...) sur ce chemin dynamique. */}
        <Route path={ROUTES.CLUB} element={<ClubPage />} />
        {/* 2 segments (/match/...) : ne peut pas être confondu avec /:idClub qui n'en a qu'un. */}
        <Route path={ROUTES.MATCH} element={<MatchPage />} />
        {/* /<uuid>/historique : "match" est un segment fixe, donc /match/... reste prioritaire sur cette route. */}
        <Route path={ROUTES.HISTORIQUE} element={<HistoriquePage />} />

        {/* Route imbriquée : il faut être connecté (RouteProtegee) ET admin (RouteAdmin). */}
        <Route element={<RouteAdmin />}>
          <Route path={ROUTES.ADMIN} element={<AdminPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.ACCUEIL} replace />} />
    </Routes>
  )
}
