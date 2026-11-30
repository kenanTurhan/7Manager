import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useMesClubs } from '../hooks/useMesClubs'
import { Alerte } from '../components/Alerte'
import { FormulaireCreerClub } from '../components/FormulaireCreerClub'
import { FormulaireRejoindreClub } from '../components/FormulaireRejoindreClub'
import { ListeClubs } from '../components/ListeClubs'
import { ROUTES } from '../constants/routes'

// Page d'accueil de l'utilisateur connecté (route "/").
// La page ne fait qu'assembler : les données viennent des hooks, l'affichage des composants.
export function MesClubsPage() {
  const location = useLocation()
  const { utilisateur, seDeconnecter } = useAuth()
  const { clubs, chargement, erreur, recharger, rejoindre, creer, quitter, genererInvitation } = useMesClubs()

  return (
    <main className="page-clubs">
      <header className="page-clubs__entete">
        <div>
          <h1>Bonjour {utilisateur.prenom}</h1>
          <p className="page-clubs__sous-titre">Tes clubs</p>
        </div>
        <div className="page-clubs__actions">
          {/* Visible seulement pour les admins de l'application ; la route /admin est aussi protégée. */}
          {utilisateur.admin && (
            <Link to={ROUTES.ADMIN} className="bouton">
              Admin
            </Link>
          )}
          <Link to={ROUTES.PROFIL} className="bouton bouton--secondaire">
            Mon profil
          </Link>
          <button type="button" className="bouton bouton--secondaire" onClick={seDeconnecter}>
            Se déconnecter
          </button>
        </div>
      </header>

      {/* Ex : "Le club X a été supprimé." (envoyé par ClubPage via navigate) */}
      <Alerte type="succes">{location.state?.message}</Alerte>

      <FormulaireCreerClub onCreer={creer} />

      <ListeClubs
        clubs={clubs}
        chargement={chargement}
        erreur={erreur}
        onReessayer={recharger}
        onQuitter={quitter}
        onGenererInvitation={genererInvitation}
      />

      {/* En dehors de ListeClubs : le formulaire reste affiché pendant le rechargement. */}
      <FormulaireRejoindreClub onRejoindre={rejoindre} />
    </main>
  )
}
