import { useAuth } from '../hooks/useAuth'
import { useMesClubs } from '../hooks/useMesClubs'
import { FormulaireRejoindreClub } from '../components/FormulaireRejoindreClub'
import { ListeClubs } from '../components/ListeClubs'

// Page d'accueil de l'utilisateur connecté (route "/").
// La page ne fait qu'assembler : les données viennent des hooks, l'affichage des composants.
export function MesClubsPage() {
  const { utilisateur, seDeconnecter } = useAuth()
  const { clubs, chargement, erreur, recharger, rejoindre, quitter, genererInvitation } = useMesClubs()

  return (
    <main className="page-clubs">
      <header className="page-clubs__entete">
        <div>
          <h1>Bonjour {utilisateur.prenom}</h1>
          <p className="page-clubs__sous-titre">Tes clubs</p>
        </div>
        <button type="button" className="bouton bouton--secondaire" onClick={seDeconnecter}>
          Se déconnecter
        </button>
      </header>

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
