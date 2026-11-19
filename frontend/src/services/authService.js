import { requeteApi } from './apiClient'

// Ce fichier est la seule couche qui connaît les noms de champs du back (snake_case, `mail`...).
// Le reste du front ne manipule que des objets en camelCase.

export function inscrire(nouvelUtilisateur) {
  return requeteApi('/auth/inscription', {
    methode: 'POST',
    corps: {
      mail: nouvelUtilisateur.email,
      motPasse: nouvelUtilisateur.motPasse,
      nom: nouvelUtilisateur.nom,
      prenom: nouvelUtilisateur.prenom,
      date_naissance: nouvelUtilisateur.dateNaissance,
      poste_prefere: nouvelUtilisateur.postePrefere,
      taille_cm: Number(nouvelUtilisateur.tailleCm),
      poids_kg: Number(nouvelUtilisateur.poidsKg),
    },
  })
}

export async function connecter(identifiants) {
  const reponse = await requeteApi('/auth/connexion', {
    methode: 'POST',
    corps: {
      email: identifiants.email,
      motPasse: identifiants.motPasse,
    },
  })
  return versSession(reponse)
}

function versSession(reponse) {
  return {
    accessToken: reponse.access_token,
    refreshToken: reponse.refresh_token,
    expireLe: Date.now() + reponse.expires_in * 1000,
    utilisateur: versUtilisateur(reponse.utilisateur),
  }
}

function versUtilisateur(utilisateur) {
  return {
    id: utilisateur.id,
    email: utilisateur.email,
    nom: utilisateur.nom,
    prenom: utilisateur.prenom,
    dateNaissance: utilisateur.date_naissance,
    postePrefere: utilisateur.poste_prefere,
    tailleCm: utilisateur.taille_cm,
    poidsKg: utilisateur.poid_kg,
    role: utilisateur.role,
    profilComplet: utilisateur.profil_complet,
    admin: utilisateur.admin,
  }
}
