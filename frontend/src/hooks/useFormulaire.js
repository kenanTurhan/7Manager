import { useState } from 'react'

// Chaque <input> doit avoir un `name` identique à une clé de `valeursInitiales`.
export function useFormulaire(valeursInitiales) {
  const [valeurs, setValeurs] = useState(valeursInitiales)

  function modifierChamp(evenement) {
    const { name, value } = evenement.target
    setValeurs((precedentes) => ({ ...precedentes, [name]: value }))
  }

  return { valeurs, modifierChamp }
}
