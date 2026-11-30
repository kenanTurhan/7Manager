import { ErreurApi, requeteApi } from './apiClient'
import { versCouleur } from '../utils/format'

// Comme authService : ce fichier est la seule couche qui connaît les noms du back
// (`idClub`, `idEquipe`, `urlImage`...) et la forme de ses réponses (`{ data: [...] }`).

export async function recupererMesClubs(token) {
  // 1. Mes appartenances : { data: [{ idClub, estAdmin, estCapitaine }, ...] }
  const appartenances = await requeteApi('/equipe/mesEquipes', { token })

  // 2. Le back ne renvoie que les ids : on demande les infos de chaque club.
  //    Promise.all lance toutes les requêtes EN PARALLÈLE et attend qu'elles soient toutes finies.
  const clubs = await Promise.all(
    appartenances.data.map(async (appartenance) => {
      const club = await lireInfoClub(token, appartenance.idClub)
      // Club supprimé entre-temps : on renvoie null et on le filtre juste après.
      if (!club) return null
      return {
        ...versClub(appartenance.idClub, club),
        estAdmin: appartenance.estAdmin,
        estCapitaine: appartenance.estCapitaine,
      }
    }),
  )
  return clubs.filter(Boolean)
}

// Un seul club, pour sa page de détail.
export async function recupererClub(token, idClub) {
  const club = await lireInfoClub(token, idClub)
  if (!club) {
    throw new ErreurApi('Club introuvable', 404)
  }
  return versClub(idClub, club)
}

// Les joueurs d'un club, avec leurs rôles. Réponse du back :
// { data: [{ idJoueur, estAdmin, estCapitaine, utilisateur: { nom, prenom, poste: { poste } } }] }
export async function recupererMembres(token, idClub) {
  const reponse = await requeteApi(`/equipe/membre?${parametres({ idEquipe: idClub })}`, { token })
  return reponse.data.map((membre) => ({
    id: membre.idJoueur,
    nom: membre.utilisateur?.nom ?? '',
    prenom: membre.utilisateur?.prenom ?? '',
    poste: membre.utilisateur?.poste?.poste ?? null,
    estAdmin: membre.estAdmin,
    estCapitaine: membre.estCapitaine,
  }))
}

// Tous les clubs (id + nom) : sert à choisir un adversaire.
export function recupererTousLesClubs(token) {
  return requeteApi('/equipe/clubs', { token })
}

// Partagé par recupererMesClubs et recupererClub : renvoie les infos brutes du back, ou undefined.
async function lireInfoClub(token, idClub) {
  const info = await requeteApi(`/equipe/infoEquipe?${parametres({ idEquipe: idClub })}`, { token })
  return info.data[0]
}

export function rejoindreClub(token, codeInvitation) {
  return requeteApi('/equipe/rejoindreEquipe', {
    methode: 'POST',
    token,
    corps: { codeInvitation: Number(codeInvitation) },
  })
}

export function creerClub(token, nouveauClub) {
  return requeteApi('/equipe/creer_equipe', {
    methode: 'POST',
    token,
    corps: versCorpsClub(nouveauClub),
  })
}

// --- Réservé aux admins du club (le back vérifie le rôle) ---

export function modifierClub(token, idClub, club) {
  return requeteApi(`/equipe/modifierEquipe?${parametres({ idEquipe: idClub })}`, {
    methode: 'PATCH',
    token,
    corps: versCorpsClub(club),
  })
}

export function supprimerClub(token, idClub) {
  return requeteApi(`/equipe/supprimerEquipe?${parametres({ idEquipe: idClub })}`, {
    methode: 'DELETE',
    token,
  })
}

export function promouvoirAdmin(token, idClub, idJoueur) {
  return requeteApi(`/equipe/promouvoirAdmin?${parametres({ idEquipe: idClub, idJoueur })}`, {
    methode: 'PATCH',
    token,
  })
}

// Exclure un joueur du club. Exclure un autre admin est réservé au capitaine.
export function exclureMembre(token, idClub, idJoueur) {
  return requeteApi(`/equipe/supprimerMembre?${parametres({ idEquipe: idClub, idJoueur })}`, {
    methode: 'DELETE',
    token,
  })
}

// Réservé au capitaine actuel : il perd le brassard au profit de idJoueur.
export function transfererCapitanat(token, idClub, idJoueur) {
  return requeteApi(`/equipe/captana?${parametres({ idEquipe: idClub, idJoueur })}`, {
    methode: 'PATCH',
    token,
  })
}

// Même corps pour créer et modifier un club.
function versCorpsClub(club) {
  return {
    nom: club.nom,
    description: club.description,
    couleur1: club.couleur1,
    couleur2: club.couleur2,
    urlImage: club.urlImage,
    // Un <input> renvoie toujours une chaîne, le back attend un int.
    codePostal: Number(club.codePostal),
    division: club.division, // id de la division (clé étrangère en base)
  }
}

export function quitterClub(token, idClub) {
  return requeteApi(`/equipe/quitterEquipe?${parametres({ idEquipe: idClub })}`, {
    methode: 'DELETE',
    token,
  })
}

export async function genererCodeInvitation(token, idClub) {
  const reponse = await requeteApi('/equipe/creerCodeInvitation', {
    methode: 'POST',
    token,
    corps: { idEquipe: idClub },
  })
  return reponse.code
}

// Fabrique la partie "?cle=valeur" d'une URL en échappant les caractères spéciaux.
function parametres(objet) {
  return new URLSearchParams(objet).toString()
}

// infoEquipe ne renvoie pas l'id du club : on le passe à part.
function versClub(idClub, club) {
  return {
    id: idClub,
    nom: club.nom,
    description: club.description,
    couleur1: versCouleur(club.couleur1),
    couleur2: versCouleur(club.couleur2),
    urlImage: club.urlImage,
    codePostal: club.codePostal,
    // infoEquipe renvoie la division jointe : { id, nom }
    division: club.division?.nom,
    idDivision: club.division?.id,
  }
}
