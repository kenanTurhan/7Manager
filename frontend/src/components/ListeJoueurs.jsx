import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BadgesRoles } from './BadgesRoles'

// Tri : capitaine d'abord, puis admins, puis le reste par ordre alphabétique.
function comparerMembres(a, b) {
  if (a.estCapitaine !== b.estCapitaine) return a.estCapitaine ? -1 : 1
  if (a.estAdmin !== b.estAdmin) return a.estAdmin ? -1 : 1
  return `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`)
}

function initiales(membre) {
  return `${membre.prenom.charAt(0)}${membre.nom.charAt(0)}`.toUpperCase() || '?'
}

// Juste la liste : c'est le parent (le volet) qui gère le titre et le cadre.
// `monRole` (mes droits dans ce club) décide quelles actions afficher sur chaque joueur.
export function ListeJoueurs({ membres, idUtilisateur, monRole, actions }) {
  // toSorted renvoie une copie triée : on ne modifie jamais un état React directement.
  const tries = membres.toSorted(comparerMembres)

  return (
    <ul className="liste-joueurs">
      {tries.map((membre) => (
        <LigneJoueur
          key={membre.id}
          membre={membre}
          estMoi={membre.id === idUtilisateur}
          monRole={monRole}
          actions={actions}
        />
      ))}
    </ul>
  )
}

function LigneJoueur({ membre, estMoi, monRole, actions }) {
  const nom = `${membre.prenom} ${membre.nom}`

  // Mêmes règles que le back : on ne propose que ce qu'il acceptera.
  // (Le back revérifie quand même : le front ne fait que masquer les boutons inutiles.)
  const suisAdmin = Boolean(monRole?.estAdmin)
  const suisCapitaine = Boolean(monRole?.estCapitaine)
  const peutPromouvoir = suisAdmin && !estMoi && !membre.estAdmin
  const peutExclure = suisAdmin && !estMoi && (!membre.estAdmin || suisCapitaine)
  const peutDonnerBrassard = suisCapitaine && !estMoi

  const promotion = useSoumission(async () => {
    if (!window.confirm(`Nommer ${nom} admin du club ?`)) return
    await actions.promouvoir(membre.id)
  })
  const exclusion = useSoumission(async () => {
    if (!window.confirm(`Exclure ${nom} du club ?`)) return
    await actions.exclure(membre.id)
  })
  const brassard = useSoumission(async () => {
    if (!window.confirm(`Donner le brassard de capitaine à ${nom} ? Tu ne seras plus capitaine.`)) return
    await actions.transfererCapitanat(membre.id)
  })

  const aDesActions = peutPromouvoir || peutExclure || peutDonnerBrassard
  // Ex : "Le joueur est admin, seul le capitaine peut le supprimer" (renvoyé par le back)
  const erreur = promotion.erreur ?? exclusion.erreur ?? brassard.erreur

  return (
    <li className="joueur">
      <span className="joueur__avatar" aria-hidden="true">
        {initiales(membre)}
      </span>
      <div className="joueur__textes">
        <span className="joueur__nom">
          {nom}
          {estMoi && <span className="joueur__moi"> (toi)</span>}
        </span>
        {membre.poste && <span className="joueur__poste">{membre.poste}</span>}
      </div>
      <BadgesRoles estCapitaine={membre.estCapitaine} estAdmin={membre.estAdmin} />

      {aDesActions && (
        <div className="joueur__actions">
          {peutDonnerBrassard && (
            <form onSubmit={brassard.soumettre}>
              <button type="submit" className="bouton bouton--secondaire bouton--petit" disabled={brassard.enCours}>
                Donner le brassard
              </button>
            </form>
          )}
          {peutPromouvoir && (
            <form onSubmit={promotion.soumettre}>
              <button type="submit" className="bouton bouton--secondaire bouton--petit" disabled={promotion.enCours}>
                Nommer admin
              </button>
            </form>
          )}
          {peutExclure && (
            <form onSubmit={exclusion.soumettre}>
              <button type="submit" className="bouton bouton--danger bouton--petit" disabled={exclusion.enCours}>
                Exclure
              </button>
            </form>
          )}
        </div>
      )}
      {erreur && (
        <div className="joueur__erreur">
          <Alerte>{erreur}</Alerte>
        </div>
      )}
    </li>
  )
}
