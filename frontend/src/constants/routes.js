// Chemins centralisés : on ne tape jamais une URL "en dur" dans un composant.
export const ROUTES = {
  ACCUEIL: '/',
  CONNEXION: '/connexion',
  INSCRIPTION: '/inscription',
  // Route dynamique : ":idClub" sera remplacé par l'uuid du club.
  CLUB: '/:idClub',
}

// Fabrique l'URL concrète d'un club, ex : cheminClub('1234-abcd') → '/1234-abcd'
export function cheminClub(idClub) {
  return `/${idClub}`
}
