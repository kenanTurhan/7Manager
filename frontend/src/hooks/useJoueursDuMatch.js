import { useCallback } from 'react'
import { useListe } from './useListe'
import { recupererJoueursDuMatch } from '../services/matchService'

// Les joueurs des deux clubs d'un match.
export function useJoueursDuMatch(idMatch) {
  // useListe exige une fonction STABLE (voir son commentaire) : useCallback ne la recrée
  // que si idMatch change. Sans ça, une nouvelle fonction à chaque rendu = rechargement en boucle.
  const charger = useCallback((token) => recupererJoueursDuMatch(token, idMatch), [idMatch])
  return useListe(charger)
}
