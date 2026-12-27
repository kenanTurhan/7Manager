// Chemins centralisés : on ne tape jamais une URL "en dur" dans un composant.
export const ROUTES = {
  ACCUEIL: '/',
  CONNEXION: '/connexion',
  INSCRIPTION: '/inscription',
  ADMIN: '/admin',
  PROFIL: '/profil',
  // Route dynamique : ":idClub" sera remplacé par l'uuid du club.
  CLUB: '/:idClub',
  MATCH: '/match/:idMatch',
  HISTORIQUE: '/:idClub/historique',
}

// Fabrique l'URL concrète d'un club, ex : cheminClub('1234-abcd') → '/1234-abcd'
export function cheminClub(idClub) {
  return `/${idClub}`
}

export function cheminHistorique(idClub) {
  return `/${idClub}/historique`
}

export function cheminMatch(idMatch) {
  return `/match/${idMatch}`
}
