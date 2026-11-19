import { Link, useParams } from 'react-router'
import { useClub } from '../hooks/useClub'
import { Alerte } from '../components/Alerte'
import { ROUTES } from '../constants/routes'

// Page de détail d'un club : http://localhost:5173/<uuid du club>
export function ClubPage() {
  // useParams lit les morceaux dynamiques de l'URL : ici le ":idClub" déclaré dans App.jsx.
  const { idClub } = useParams()
  const { club, chargement, erreur } = useClub(idClub)

  return (
    <main className="page-clubs">
      <Link to={ROUTES.ACCUEIL}>← Mes clubs</Link>

      {chargement && <p>Chargement du club…</p>}
      <Alerte>{erreur}</Alerte>
      {club && <h1>{club.nom}</h1>}
    </main>
  )
}
