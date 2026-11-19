import { ErreurApi, requeteApi } from './apiClient'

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
    couleur1: club.couleur1,
    couleur2: club.couleur2,
    urlImage: club.urlImage,
    codePostal: club.codePostal,
    division: club.division,
  }
}
