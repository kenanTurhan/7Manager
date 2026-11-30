import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'

// Hook générique : charge une liste depuis le back avec `charger(token)`.
// `charger` doit être une fonction définie hors d'un composant (ex : un service),
// sinon elle changerait à chaque rendu et relancerait le chargement en boucle.
export function useListe(charger) {
  const { accessToken } = useAuth()
  const [elements, setElements] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignorer = false

    charger(accessToken)
      .then((resultat) => {
        if (ignorer) return
        setElements(resultat)
        setErreur(null)
      })
      .catch((e) => {
        if (!ignorer) setErreur(e.message)
      })
      .finally(() => {
        if (!ignorer) setChargement(false)
      })

    return () => {
      ignorer = true
    }
  }, [accessToken, charger, version])

  function recharger() {
    setChargement(true)
    setVersion((v) => v + 1)
  }

  // setElements est exposé pour les mises à jour locales (ex : retirer un élément supprimé).
  return { elements, setElements, chargement, erreur, recharger }
}
