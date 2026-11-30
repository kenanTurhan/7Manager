import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import * as clubService from '../services/clubService'

// Même principe que useMesClubs, mais pour un seul club (page de détail) :
// on charge les infos du club ET ses joueurs en parallèle, et on expose les actions d'admin.
export function useClub(idClub) {
  const { accessToken } = useAuth()
  const [club, setClub] = useState(null)
  const [membres, setMembres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  // Incrémenter ce compteur relance l'effet = recharger le club depuis le back.
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignorer = false

    Promise.all([clubService.recupererClub(accessToken, idClub), clubService.recupererMembres(accessToken, idClub)])
      .then(([infosClub, listeMembres]) => {
        if (ignorer) return
        setClub(infosClub)
        setMembres(listeMembres)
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
    // idClub dans les dépendances : si l'URL change de club, on recharge.
  }, [accessToken, idClub, version])

  // Modifie un membre dans la liste locale, sans recharger tout le club.
  function majMembre(idJoueur, changements) {
    setMembres((precedents) =>
      precedents.map((membre) => (membre.id === idJoueur ? { ...membre, ...changements } : membre)),
    )
  }

  async function modifier(changements) {
    await clubService.modifierClub(accessToken, idClub, changements)
    // On recharge : le back renvoie la division jointe ({ id, nom }), pas nous.
    setVersion((v) => v + 1)
  }

  function supprimer() {
    return clubService.supprimerClub(accessToken, idClub)
  }

  async function promouvoir(idJoueur) {
    await clubService.promouvoirAdmin(accessToken, idClub, idJoueur)
    majMembre(idJoueur, { estAdmin: true })
  }

  async function exclure(idJoueur) {
    await clubService.exclureMembre(accessToken, idClub, idJoueur)
    setMembres((precedents) => precedents.filter((membre) => membre.id !== idJoueur))
  }

  // Le brassard change de bras : moi (capitaine actuel) → idJoueur.
  async function transfererCapitanat(idJoueur, monId) {
    await clubService.transfererCapitanat(accessToken, idClub, idJoueur)
    setMembres((precedents) =>
      precedents.map((membre) => {
        if (membre.id === idJoueur) return { ...membre, estCapitaine: true }
        if (membre.id === monId) return { ...membre, estCapitaine: false }
        return membre
      }),
    )
  }

  return { club, membres, chargement, erreur, modifier, supprimer, promouvoir, exclure, transfererCapitanat }
}
