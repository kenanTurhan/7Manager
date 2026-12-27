import { Link, useParams } from 'react-router'
import { useHistorique } from '../hooks/useHistorique'
import { ListeHistorique } from '../components/ListeHistorique'
import { cheminClub } from '../constants/routes'

// Historique des matchs d'un club : http://localhost:5173/<uuid du club>/historique
export function HistoriquePage() {
  const { idClub } = useParams()
  const { matchs, chargement, erreur, recharger } = useHistorique(idClub)

  return (
    <main className="page-club">
      <nav className="barre-haut">
        <h1 className="titre-admin">Historique des matchs</h1>
        <Link to={cheminClub(idClub)} className="lien-retour">
          Retour au club
        </Link>
      </nav>

      <ListeHistorique
        idClub={idClub}
        matchs={matchs}
        chargement={chargement}
        erreur={erreur}
        onReessayer={recharger}
      />
    </main>
  )
}
