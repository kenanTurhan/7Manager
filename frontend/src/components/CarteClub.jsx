import { useState } from 'react'
import { Link } from 'react-router'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { cheminClub } from '../constants/routes'

// Affiche un club et ses actions. Elle ne parle pas au back elle-même :
// elle reçoit les actions en props (onQuitter, onGenererInvitation) depuis la page.
//
// Carte cliquable : on ne peut pas mettre des <button> à l'intérieur d'un <a> (HTML invalide).
// Le lien est donc seulement sur le nom, et le CSS l'étire sur toute la carte
// (voir .carte-club__lien::after). Les boutons sont placés au-dessus pour rester cliquables.
export function CarteClub({ club, onQuitter, onGenererInvitation }) {
  const [codeInvitation, setCodeInvitation] = useState(null)

  // On réutilise useSoumission : chaque action a son propre état "en cours" et son erreur.
  const quitter = useSoumission(async () => {
    if (!window.confirm(`Quitter le club ${club.nom} ?`)) return
    await onQuitter(club.id)
  })
  const inviter = useSoumission(async () => {
    setCodeInvitation(await onGenererInvitation(club.id))
  })

  const infos = [club.division, club.codePostal].filter(Boolean).join(' · ')

  return (
    // Les variables CSS --couleur1/--couleur2 permettent au CSS d'utiliser les couleurs du club.
    <article className="carte-club" style={{ '--couleur1': club.couleur1, '--couleur2': club.couleur2 }}>
      <div className="carte-club__bandeau" />

      {club.urlImage && <img className="carte-club__logo" src={club.urlImage} alt="" />}

      <div className="carte-club__contenu">
        <h2>
          <Link to={cheminClub(club.id)} className="carte-club__lien">
            {club.nom}
          </Link>
        </h2>
        {infos && <p className="carte-club__infos">{infos}</p>}

        {(club.estCapitaine || club.estAdmin) && (
          <p className="carte-club__badges">
            {club.estCapitaine && <span className="badge">Capitaine</span>}
            {club.estAdmin && <span className="badge">Admin</span>}
          </p>
        )}

        {club.description && <p className="carte-club__description">{club.description}</p>}

        {codeInvitation !== null && (
          <Alerte type="succes">
            Code d’invitation : <strong>{codeInvitation}</strong>
          </Alerte>
        )}
        <Alerte>{quitter.erreur ?? inviter.erreur}</Alerte>
      </div>

      <div className="carte-club__actions">
        {club.estAdmin && (
          <form onSubmit={inviter.soumettre}>
            <BoutonSoumission enCours={inviter.enCours} texteEnCours="Génération…" variante="secondaire">
              Code d’invitation
            </BoutonSoumission>
          </form>
        )}
        <form onSubmit={quitter.soumettre}>
          <BoutonSoumission enCours={quitter.enCours} texteEnCours="Départ…" variante="danger">
            Quitter
          </BoutonSoumission>
        </form>
      </div>
    </article>
  )
}
