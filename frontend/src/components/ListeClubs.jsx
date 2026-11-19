import { Alerte } from './Alerte'
import { CarteClub } from './CarteClub'

// Gère les 4 états d'une liste chargée depuis le back : chargement, erreur, vide, remplie.
// Des "return" successifs se lisent bien mieux que des ternaires imbriqués dans le JSX.
export function ListeClubs({ clubs, chargement, erreur, onReessayer, onQuitter, onGenererInvitation }) {
  if (chargement) {
    return <p>Chargement de tes clubs…</p>
  }

  if (erreur) {
    return (
      <div>
        <Alerte>{erreur}</Alerte>
        <button type="button" className="bouton bouton--secondaire" onClick={onReessayer}>
          Réessayer
        </button>
      </div>
    )
  }

  if (clubs.length === 0) {
    return (
      <p className="etat-vide">
        Tu n’appartiens à aucun club pour l’instant. Demande un code d’invitation à un admin de ton club.
      </p>
    )
  }

  return (
    <ul className="grille-clubs">
      {clubs.map((club) => (
        // `key` aide React à savoir quel élément a changé quand la liste bouge.
        <li key={club.id}>
          <CarteClub club={club} onQuitter={onQuitter} onGenererInvitation={onGenererInvitation} />
        </li>
      ))}
    </ul>
  )
}
