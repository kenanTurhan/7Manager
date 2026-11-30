import { useState } from 'react'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { FormulaireClub } from './FormulaireClub'

// Section réservée aux admins du club : modifier ses infos ou le supprimer.
// Le composant ne parle pas au back : il reçoit les actions en props (comme CarteClub).
export function GestionClub({ club, onModifier, onSupprimer }) {
  const [enEdition, setEnEdition] = useState(false)

  const suppression = useSoumission(async () => {
    // Action irréversible : on fait retaper le nom plutôt qu'un simple OK.
    const saisie = window.prompt(`Supprimer définitivement ${club.nom} ? Tape le nom du club pour confirmer.`)
    if (saisie !== club.nom) return
    await onSupprimer()
  })

  if (enEdition) {
    return (
      <section className="bloc">
        <h2>Modifier le club</h2>
        <FormulaireClub
          club={club}
          onValider={async (changements) => {
            await onModifier(changements)
            setEnEdition(false)
          }}
          onAnnuler={() => setEnEdition(false)}
        />
      </section>
    )
  }

  return (
    <section className="bloc">
      <h2>Gestion du club</h2>
      <div className="formulaire__actions">
        <button type="button" className="bouton bouton--secondaire" onClick={() => setEnEdition(true)}>
          Modifier le club
        </button>
        <form onSubmit={suppression.soumettre}>
          <BoutonSoumission enCours={suppression.enCours} texteEnCours="Suppression…" variante="danger">
            Supprimer le club
          </BoutonSoumission>
        </form>
      </div>
      <Alerte>{suppression.erreur}</Alerte>
    </section>
  )
}
