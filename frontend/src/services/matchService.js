import { requeteApi } from './apiClient'
import { versCouleur } from '../utils/format'

// Seule couche qui connaît les noms du back pour les matchs (`recevant`, `visiteur`...).

export function recupererDivisions(token) {
  return requeteApi('/match/divisions', { token })
}

// --- Réservé aux admins de l'application (le back vérifie le rôle) ---

export function creerMatch(token, match) {
  return requeteApi('/match/creerMatch', { methode: 'POST', token, corps: versCorpsMatch(match) })
}

export function modifierMatch(token, idMatch, match) {
  return requeteApi(`/match/match?${new URLSearchParams({ idMatch })}`, {
    methode: 'PATCH',
    token,
    corps: versCorpsMatch(match),
  })
}

export function supprimerMatch(token, idMatch) {
  return requeteApi(`/match/match?${new URLSearchParams({ idMatch })}`, { methode: 'DELETE', token })
}

// Tous les matchs pas encore clôturés (passés ou futurs), tous clubs confondus.
export async function recupererMatchsNonTermines(token) {
  const matchs = await requeteApi('/match/nonTermines', { token })
  return matchs.map(versMatch)
}

// Les joueurs des deux clubs d'un match (pour choisir buteurs et passeurs).
export async function recupererJoueursDuMatch(token, idMatch) {
  const joueurs = await requeteApi(`/match/joueursDuMatch?${new URLSearchParams({ idMatch })}`, { token })
  return joueurs.map((joueur) => ({
    id: joueur.idJoueur,
    idClub: joueur.idClub,
    nom: nomComplet(joueur.utilisateur) ?? 'Joueur inconnu',
  }))
}

// Enregistre le score final et les buts, et passe le match en "fini".
export function cloturerMatch(token, idMatch, resultat) {
  return requeteApi(`/match/cloturer?${new URLSearchParams({ idMatch })}`, {
    methode: 'PATCH',
    token,
    corps: {
      scoreDomicile: resultat.scoreDomicile,
      scoreVisiteur: resultat.scoreExterieur, // le front dit "extérieur", le back "visiteur"
      buts: resultat.buts.map((but) => ({
        equipe: but.equipe,
        buteur: but.buteur,
        passeur: but.passeur || null, // "" (aucun passeur choisi) → null
        minute: Number(but.minute),
      })),
    },
  })
}

export function creerDivision(token, nom) {
  return requeteApi('/match/divisions', { methode: 'POST', token, corps: { nom } })
}

export function supprimerDivision(token, idDivision) {
  return requeteApi(`/match/divisions?${new URLSearchParams({ idDivision })}`, { methode: 'DELETE', token })
}

// Forme du formulaire → forme attendue par le back (même corps pour créer et modifier).
function versCorpsMatch(match) {
  return {
    recevant: match.recevant,
    visiteur: match.visiteur,
    date: match.date, // "AAAA-MM-JJ", tel que renvoyé par <input type="date">
    heure: match.heure, // "HH:MM", tel que renvoyé par <input type="time">
    division: match.division,
    stade: match.stade,
  }
}

// --- Accessible à tous les utilisateurs connectés ---

// Les matchs à venir d'un club (aujourd'hui inclus), du plus proche au plus lointain.
export async function recupererProchainsMatchs(token, idClub) {
  const matchs = await requeteApi(`/match/prochainsMatchs?${new URLSearchParams({ idEquipe: idClub })}`, { token })
  return matchs.map(versMatch)
}

// Les matchs terminés d'un club, du plus récent au plus ancien.
export async function recupererHistorique(token, idClub) {
  const matchs = await requeteApi(`/match/historique?${new URLSearchParams({ clubId: idClub })}`, { token })
  return matchs.map(versMatch)
}

export async function recupererMatch(token, idMatch) {
  const match = await requeteApi(`/match/detail?${new URLSearchParams({ idMatch })}`, { token })
  return {
    ...versMatch(match),
    buts: match.buts.map((but) => ({
      id: but.id,
      minute: but.minute,
      buteur: nomComplet(but.buteur),
      passeur: nomComplet(but.passeur),
    })),
  }
}

// Forme du back → forme du front (camelCase, noms explicites).
function versMatch(match) {
  return {
    id: match.id,
    date: match.date_match,
    heure: match.heure_match,
    stade: match.stade,
    fini: match.fini,
    division: match.division?.nom ?? null,
    idDivision: match.division?.id ?? null,
    domicile: versEquipe(match.recevant, match.score_domicile),
    exterieur: versEquipe(match.visiteur, match.score_visiteur),
  }
}

function versEquipe(club, score) {
  return {
    id: club?.id,
    nom: club?.nom ?? 'Club inconnu',
    couleur1: versCouleur(club?.couleur1),
    couleur2: versCouleur(club?.couleur2),
    urlImage: club?.urlImage || null,
    score,
  }
}

function nomComplet(utilisateur) {
  return utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : null
}
