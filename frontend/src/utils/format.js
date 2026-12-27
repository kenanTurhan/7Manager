// Petites fonctions de mise en forme partagées par plusieurs services / composants.

// En base, les couleurs sont parfois stockées sans "#" ("622078") : le CSS en a besoin.
export function versCouleur(valeur) {
  if (!valeur) return undefined
  return valeur.startsWith('#') ? valeur : `#${valeur}`
}

// "2026-11-29" → objet Date à minuit, heure LOCALE.
// (new Date("2026-11-29") seul serait interprété en UTC et pourrait tomber la veille.)
function versDate(dateIso) {
  return new Date(`${dateIso}T00:00`)
}

// "2026-11-29" → "sam. 29 nov."
export function dateCourte(dateIso) {
  return versDate(dateIso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
}

// "2026-11-29" → "samedi 29 novembre 2026"
export function dateLongue(dateIso) {
  return versDate(dateIso).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// "2026-11-29" → "2026"
export function annee(dateIso) {
  return dateIso.slice(0, 4)
}

// "15:00:00.000" → "15:00"
export function heureCourte(heure) {
  return heure ? heure.slice(0, 5) : ''
}

// Vrai si le coup d'envoi du match est déjà passé (date + heure, heure LOCALE).
export function estCommence(match) {
  return new Date(`${match.date}T${heureCourte(match.heure)}`) < new Date()
}

// Vrai si la date est aujourd'hui (pour afficher "Aujourd'hui" plutôt que la date).
export function estAujourdhui(dateIso) {
  return versDate(dateIso).toDateString() === new Date().toDateString()
}
