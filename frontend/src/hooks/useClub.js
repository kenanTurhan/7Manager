import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { recupererClub } from '../services/clubService'

// Même principe que useMesClubs, mais pour un seul club (page de détail).
export function useClub(idClub) {
  const { accessToken } = useAuth()
  const [club, setClub] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    let ignorer = false

    recupererClub(accessToken, idClub)
      .then((resultat) => {
        if (ignorer) return
        setClub(resultat)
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
    // idClub dans les dépendances : si l'URL change de club, on recharge.
  }, [accessToken, idClub])

  return { club, chargement, erreur }
}
