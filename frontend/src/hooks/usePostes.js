import { useListe } from './useListe'
import * as posteService from '../services/posteService'

// La liste des postes pour les menus déroulants (inscription, profil).
export function usePostes() {
  const liste = useListe(posteService.recupererPostes)

  return {
    postes: liste.elements,
    chargement: liste.chargement,
    erreur: liste.erreur,
  }
}
