import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { recupererProchainsMatchs } from '../services/matchService'

// Les matchs à venir d'un club. `recharger` sert après la création d'un match.
export function useProchainsMatchs(idClub) {
  const { accessToken } = useAuth()
  const [matchs, setMatchs] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  // Même astuce que useMesClubs : incrémenter ce compteur relance l'effet.
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignorer = false

    recupererProchainsMatchs(accessToken, idClub)
      .then((resultat) => {
        if (ignorer) return
        setMatchs(resultat)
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
  }, [accessToken, idClub, version])

  function recharger() {
    setChargement(true)
    setVersion((v) => v + 1)
  }

  return { matchs, chargement, erreur, recharger }
}
