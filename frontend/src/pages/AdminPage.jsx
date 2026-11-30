import { useState } from 'react'
import { Link } from 'react-router'
import { useAdminMatchs } from '../hooks/useAdminMatchs'
import { useDivisions } from '../hooks/useDivisions'
import { useListe } from '../hooks/useListe'
import { recupererTousLesClubs } from '../services/clubService'
import { OngletLigues } from '../components/OngletLigues'
import { OngletMatchs } from '../components/OngletMatchs'
import { ROUTES } from '../constants/routes'

const ONGLETS = [
  { id: 'matchs', libelle: 'Matchs' },
  { id: 'ligues', libelle: 'Ligues' },
]

// Page d'administration de l'application : http://localhost:5173/admin
// Pour ajouter une section admin plus tard : un objet dans ONGLETS + un composant Onglet<...>.
export function AdminPage() {
  const [onglet, setOnglet] = useState('matchs')

  // Chargés ici (et pas dans chaque onglet) : les ligues servent aux DEUX onglets.
  // Créer une ligue dans "Ligues" la rend donc tout de suite disponible dans le formulaire de match.
  const ligues = useDivisions()
  const adminMatchs = useAdminMatchs()
  const clubs = useListe(recupererTousLesClubs)

  return (
    <main className="page-club">
      <nav className="barre-haut">
        <h1 className="titre-admin">Administration</h1>
        <Link to={ROUTES.ACCUEIL} className="lien-retour">
          Mes clubs
        </Link>
      </nav>

      {/* Onglets accessibles : role="tablist" / "tab" + aria-selected, lus par les lecteurs d'écran. */}
      <div className="onglets" role="tablist">
        {ONGLETS.map(({ id, libelle }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={onglet === id}
            className="onglets__bouton"
            onClick={() => setOnglet(id)}
          >
            {libelle}
          </button>
        ))}
      </div>

      {onglet === 'matchs' && (
        <OngletMatchs adminMatchs={adminMatchs} clubs={clubs.elements} divisions={ligues.divisions} />
      )}
      {onglet === 'ligues' && <OngletLigues ligues={ligues} />}
    </main>
  )
}
