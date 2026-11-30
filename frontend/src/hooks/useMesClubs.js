import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import * as clubService from '../services/clubService'

// Charge les clubs de l'utilisateur connecté et expose les actions possibles dessus.
// La page n'a pas à connaître le token ni le service : elle appelle juste rejoindre(), quitter()...
export function useMesClubs() {
  const { accessToken } = useAuth()
  const [clubs, setClubs] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  // Ce compteur ne sert qu'à relancer l'effet ci-dessous : l'incrémenter = recharger la liste.
  const [versionListe, setVersionListe] = useState(0)

  useEffect(() => {
    // Si le composant disparaît (ou si l'effet est relancé) avant la réponse,
    // on ignore cette réponse pour ne pas écraser des données plus récentes.
    let ignorer = false

    clubService
      .recupererMesClubs(accessToken)
      .then((resultat) => {
        if (ignorer) return
        setClubs(resultat)
        setErreur(null)
      })
      .catch((e) => {
        if (!ignorer) setErreur(e.message)
      })
      .finally(() => {
        if (!ignorer) setChargement(false)
      })

    return () => {
      ignorer = true
    }
  }, [accessToken, versionListe])

  function recharger() {
    setChargement(true)
    setVersionListe((version) => version + 1)
  }

  async function rejoindre(codeInvitation) {
    await clubService.rejoindreClub(accessToken, codeInvitation)
    // Un nouveau club : on ne connaît pas encore ses infos, donc on recharge depuis le back.
    recharger()
  }

  async function creer(nouveauClub) {
    await clubService.creerClub(accessToken, nouveauClub)
    // Le back ne renvoie pas l'id du club créé : on recharge la liste.
    recharger()
  }

  async function quitter(idClub) {
    await clubService.quitterClub(accessToken, idClub)
    // Ici pas besoin de recharger : on sait exactement quoi retirer de la liste.
    setClubs((precedents) => precedents.filter((club) => club.id !== idClub))
  }

  function genererInvitation(idClub) {
    return clubService.genererCodeInvitation(accessToken, idClub)
  }

  return { clubs, chargement, erreur, recharger, rejoindre, creer, quitter, genererInvitation }
}
