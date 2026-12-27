import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { recupererHistorique } from '../services/matchService'

// Les matchs terminés d'un club (même fonctionnement que useProchainsMatchs).
export function useHistorique(idClub) {
  const { accessToken } = useAuth()
  const [matchs, setMatchs] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignorer = false

    recupererHistorique(accessToken, idClub)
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
