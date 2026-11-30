import { useEffect, useRef } from 'react'
import { IconeFermer } from './Icones'
import { ListeJoueurs } from './ListeJoueurs'

// Volet latéral qui glisse depuis la gauche.
// On utilise la balise native <dialog> avec showModal() : le navigateur gère gratuitement
// le fond assombri (::backdrop), la touche Échap, et garde le focus clavier dans le volet.
export function VoletJoueurs({ ouvert, onFermer, membres, idUtilisateur, monRole, actions }) {
  const refDialog = useRef(null)

  // React ne sait pas ouvrir un <dialog> en "modal" via une prop : on synchronise à la main.
  useEffect(() => {
    const dialog = refDialog.current
    if (ouvert && !dialog.open) dialog.showModal()
    if (!ouvert && dialog.open) dialog.close()
  }, [ouvert])

  // Un clic sur le fond assombri arrive sur le <dialog> lui-même (pas sur son contenu) : on ferme.
  function clicSurFond(evenement) {
    if (evenement.target === refDialog.current) onFermer()
  }

  return (
    // onClose : déclenché aussi par la touche Échap, pour que l'état React reste à jour.
    <dialog ref={refDialog} className="volet" onClose={onFermer} onClick={clicSurFond} aria-labelledby="titre-volet">
      <div className="volet__contenu">
        <div className="volet__entete">
          <h2 id="titre-volet">
            Joueurs <span className="compteur">{membres.length}</span>
          </h2>
          <button type="button" className="bouton-icone" onClick={onFermer} aria-label="Fermer la liste des joueurs">
            <IconeFermer />
          </button>
        </div>
        <ListeJoueurs membres={membres} idUtilisateur={idUtilisateur} monRole={monRole} actions={actions} />
      </div>
    </dialog>
  )
}
