import { requeteApi } from './apiClient'

// Seule couche qui connaît les noms du back pour le profil (`date_naissance`, `poid_kg`...).

export async function recupererProfil(token) {
  const utilisateur = await requeteApi('/profil/information', { token })
  return versProfil(utilisateur)
}

export function modifierProfil(token, profil) {
  return requeteApi('/profil/modifierUtilisateur', {
    methode: 'POST',
    token,
    corps: {
      nom: profil.nom,
      prenom: profil.prenom,
      date_naissance: profil.dateNaissance,
      // Un <input> renvoie toujours une chaîne, le back attend des int.
      taille_cm: Number(profil.tailleCm),
      poid_kg: Number(profil.poidsKg),
      poste_prefere: profil.postePrefere,
    },
  })
}

function versProfil(utilisateur) {
  return {
    nom: utilisateur.nom,
    prenom: utilisateur.prenom,
    dateNaissance: utilisateur.date_naissance,
    tailleCm: utilisateur.taille_cm,
    poidsKg: utilisateur.poid_kg,
    postePrefere: utilisateur.poste_prefere,
  }
}
