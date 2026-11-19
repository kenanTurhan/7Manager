import { useState } from 'react'

// Chaque <input> doit avoir un `name` identique à une clé de `valeursInitiales`.
export function useFormulaire(valeursInitiales) {
  const [valeurs, setValeurs] = useState(valeursInitiales)

  function modifierChamp(evenement) {
    const { name, value } = evenement.target
    setValeurs((precedentes) => ({ ...precedentes, [name]: value }))
  }

  // Remet tous les champs à leur valeur de départ (ex : après une soumission réussie).
  function reinitialiser() {
    setValeurs(valeursInitiales)
  }

  return { valeurs, modifierChamp, reinitialiser }
}
