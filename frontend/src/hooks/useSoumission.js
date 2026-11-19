import { useState } from 'react'

// Gère ce qui est commun à toute soumission de formulaire : chargement et message d'erreur.
export function useSoumission(action) {
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState(null)

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreur(null)
    setEnCours(true)

    try {
      await action()
    } catch (e) {
      setErreur(e.message)
    } finally {
      setEnCours(false)
    }
  }

  return { soumettre, enCours, erreur }
}
