import { requeteApi } from './apiClient'

// Route publique : pas besoin de token (utilisée aussi à l'inscription).
// Renvoie [{ uuid, poste }] trié par nom.
export function recupererPostes() {
  return requeteApi('/postes')
}
