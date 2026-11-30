import { useState } from 'react'
import { FormulaireClub } from './FormulaireClub'

// Un bouton qui, une fois cliqué, déplie le formulaire de création de club.
export function FormulaireCreerClub({ onCreer }) {
  const [ouvert, setOuvert] = useState(false)

  if (!ouvert) {
    return (
      <button type="button" className="bouton" onClick={() => setOuvert(true)}>
        + Créer un club
      </button>
    )
  }

  return (
    <section className="bloc">
      <h2>Créer un club</h2>
      <FormulaireClub
        onValider={async (club) => {
          await onCreer(club)
          // On n'arrive ici que si onCreer n'a pas levé d'erreur. Fermer le formulaire
          // le démonte : ses champs repartiront de zéro à la prochaine ouverture.
          setOuvert(false)
        }}
        onAnnuler={() => setOuvert(false)}
      />
    </section>
  )
}
