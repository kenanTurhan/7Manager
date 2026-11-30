import { useAuth } from './useAuth'
import { useListe } from './useListe'
import * as matchService from '../services/matchService'

// Les matchs non terminés (tous clubs) et les actions admin dessus.
export function useAdminMatchs() {
  const { accessToken } = useAuth()
  const liste = useListe(matchService.recupererMatchsNonTermines)

  async function creer(match) {
    await matchService.creerMatch(accessToken, match)
    // Le back ne renvoie pas le match créé : on recharge.
    liste.recharger()
  }

  async function modifier(idMatch, match) {
    await matchService.modifierMatch(accessToken, idMatch, match)
    liste.recharger()
  }

  async function supprimer(idMatch) {
    await matchService.supprimerMatch(accessToken, idMatch)
    // Ici on sait exactement quoi retirer : pas besoin de recharger.
    liste.setElements((matchs) => matchs.filter((match) => match.id !== idMatch))
  }

  async function cloturer(idMatch, resultat) {
    await matchService.cloturerMatch(accessToken, idMatch, resultat)
    // Un match clôturé n'est plus "non terminé" : on le retire de la liste.
    liste.setElements((matchs) => matchs.filter((match) => match.id !== idMatch))
  }

  return {
    matchs: liste.elements,
    chargement: liste.chargement,
    erreur: liste.erreur,
    recharger: liste.recharger,
    creer,
    modifier,
    supprimer,
    cloturer,
  }
}
