import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { recupererMatch } from '../services/matchService'

export function useMatch(idMatch) {
  const { accessToken } = useAuth()
  const [match, setMatch] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    let ignorer = false

    recupererMatch(accessToken, idMatch)
      .then((resultat) => {
        if (ignorer) return
        setMatch(resultat)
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
  }, [accessToken, idMatch])

  return { match, chargement, erreur }
}
