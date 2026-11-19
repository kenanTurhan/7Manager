const CLE_SESSION = '7manager.session'

export function lireSession() {
  try {
    const session = JSON.parse(localStorage.getItem(CLE_SESSION))
    if (!session || session.expireLe <= Date.now()) {
      supprimerSession()
      return null
    }
    return session
  } catch {
    return null
  }
}

export function enregistrerSession(session) {
  localStorage.setItem(CLE_SESSION, JSON.stringify(session))
}

export function supprimerSession() {
  localStorage.removeItem(CLE_SESSION)
}
