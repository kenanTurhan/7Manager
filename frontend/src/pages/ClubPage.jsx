import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useClub } from '../hooks/useClub'
import { useProchainsMatchs } from '../hooks/useProchainsMatchs'
import { Alerte } from '../components/Alerte'
import { EnteteClub } from '../components/EnteteClub'
import { GestionClub } from '../components/GestionClub'
import { IconeAmis } from '../components/Icones'
import { ListeProchainsMatchs } from '../components/ListeProchainsMatchs'
import { VoletJoueurs } from '../components/VoletJoueurs'
import { ROUTES, cheminHistorique } from '../constants/routes'

// Page de détail d'un club : http://localhost:5173/<uuid du club>
export function ClubPage() {
  // useParams lit les morceaux dynamiques de l'URL : ici le ":idClub" déclaré dans App.jsx.
  const { idClub } = useParams()
  const navigate = useNavigate()
  const { utilisateur } = useAuth()
  const { club, membres, chargement, erreur, modifier, supprimer, promouvoir, exclure, transfererCapitanat } =
    useClub(idClub)
  const prochainsMatchs = useProchainsMatchs(idClub)
  const [voletOuvert, setVoletOuvert] = useState(false)

  // Mon rôle dans ce club : je me retrouve dans la liste des membres grâce à mon id.
  const monRole = membres.find((membre) => membre.id === utilisateur.id)

  // Actions sur les joueurs, transmises au volet puis à chaque ligne de la liste.
  const actionsJoueurs = {
    promouvoir,
    exclure,
    transfererCapitanat: (idJoueur) => transfererCapitanat(idJoueur, utilisateur.id),
  }

  async function supprimerEtQuitterLaPage() {
    await supprimer()
    // Le club n'existe plus : on revient à la liste, avec un message.
    navigate(ROUTES.ACCUEIL, { state: { message: `Le club ${club.nom} a été supprimé.` } })
  }

  return (
    <main className="page-club">
      <nav className="barre-haut">
        <button
          type="button"
          className="bouton-icone"
          onClick={() => setVoletOuvert(true)}
          aria-label={`Voir les joueurs (${membres.length})`}
          disabled={!club}
        >
          <IconeAmis />
          {membres.length > 0 && <span className="bouton-icone__pastille">{membres.length}</span>}
        </button>
        <Link to={ROUTES.ACCUEIL} className="lien-retour">
          Mes clubs
        </Link>
      </nav>

      {chargement && <p>Chargement du club…</p>}
      <Alerte>{erreur}</Alerte>

      {club && (
        <>
          <EnteteClub club={club} monRole={monRole} />

          <section className="pile">
            <div className="section-entete">
              <h2>Prochains matchs</h2>
              <Link to={cheminHistorique(idClub)} className="bouton bouton--secondaire bouton--petit">
                Historique des matchs
              </Link>
            </div>
            <ListeProchainsMatchs
              matchs={prochainsMatchs.matchs}
              chargement={prochainsMatchs.chargement}
              erreur={prochainsMatchs.erreur}
              onReessayer={prochainsMatchs.recharger}
            />
          </section>

          {monRole?.estAdmin && <GestionClub club={club} onModifier={modifier} onSupprimer={supprimerEtQuitterLaPage} />}

          <VoletJoueurs
            ouvert={voletOuvert}
            onFermer={() => setVoletOuvert(false)}
            membres={membres}
            idUtilisateur={utilisateur.id}
            monRole={monRole}
            actions={actionsJoueurs}
          />
        </>
      )}
    </main>
  )
}
