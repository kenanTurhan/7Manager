import { useAuth } from './useAuth'
import { useListe } from './useListe'
import * as matchService from '../services/matchService'

// Les ligues (appelées "division" en base) et les actions admin dessus.
export function useDivisions() {
  const { accessToken } = useAuth()
  const liste = useListe(matchService.recupererDivisions)

  async function creer(nom) {
    const nouvelle = await matchService.creerDivision(accessToken, nom)
    // Le back renvoie la ligue créée : on l'insère et on garde l'ordre alphabétique.
    liste.setElements((divisions) => [...divisions, nouvelle].toSorted((a, b) => a.nom.localeCompare(b.nom)))
  }

  async function supprimer(idDivision) {
    await matchService.supprimerDivision(accessToken, idDivision)
    liste.setElements((divisions) => divisions.filter((division) => division.id !== idDivision))
  }

  return {
    divisions: liste.elements,
    chargement: liste.chargement,
    erreur: liste.erreur,
    recharger: liste.recharger,
    creer,
    supprimer,
  }
}
