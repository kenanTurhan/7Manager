import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { connecter } from '../services/authService'
import { enregistrerSession, lireSession, supprimerSession } from '../services/sessionStockage'

export function AuthProvider({ children }) {
  // Fonction passée à useState : la lecture du localStorage n'a lieu qu'au premier rendu.
  const [session, setSession] = useState(lireSession)

  const seConnecter = useCallback(async (identifiants) => {
    const nouvelleSession = await connecter(identifiants)
    enregistrerSession(nouvelleSession)
    setSession(nouvelleSession)
  }, [])

  const seDeconnecter = useCallback(() => {
    supprimerSession()
    setSession(null)
  }, [])

  // Après une modification du profil : on met à jour l'utilisateur gardé en session,
  // sinon le "Bonjour <prénom>" de l'accueil afficherait l'ancien prénom jusqu'à la reconnexion.
  const mettreAJourUtilisateur = useCallback((changements) => {
    setSession((precedente) => {
      if (!precedente) return precedente
      const nouvelle = { ...precedente, utilisateur: { ...precedente.utilisateur, ...changements } }
      enregistrerSession(nouvelle)
      return nouvelle
    })
  }, [])

  // Le back n'a pas de route de rafraîchissement : à l'expiration du token, on déconnecte.
  useEffect(() => {
    if (!session) return
    const minuteur = setTimeout(seDeconnecter, session.expireLe - Date.now())
    return () => clearTimeout(minuteur)
  }, [session, seDeconnecter])

  const valeur = useMemo(
    () => ({
      utilisateur: session?.utilisateur ?? null,
      accessToken: session?.accessToken ?? null,
      estConnecte: session !== null,
      seConnecter,
      seDeconnecter,
      mettreAJourUtilisateur,
    }),
    [session, seConnecter, seDeconnecter, mettreAJourUtilisateur],
  )

  return <AuthContext value={valeur}>{children}</AuthContext>
}
