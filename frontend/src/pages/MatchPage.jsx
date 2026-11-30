import { useNavigate, useParams } from 'react-router'
import { useMatch } from '../hooks/useMatch'
import { Alerte } from '../components/Alerte'
import { Ecusson } from '../components/Ecusson'
import { ROUTES } from '../constants/routes'
import { dateLongue, heureCourte } from '../utils/format'

// Page d'un match : http://localhost:5173/match/<uuid du match>
export function MatchPage() {
  const { idMatch } = useParams()
  const { match, chargement, erreur } = useMatch(idMatch)
  const naviguer = useNavigate()

  // Retour à la page précédente (le club d'où on vient). Si on a ouvert le lien directement,
  // il n'y a pas de page précédente dans l'app : on renvoie vers l'accueil.
  function retour() {
    if (window.history.state?.idx > 0) naviguer(-1)
    else naviguer(ROUTES.ACCUEIL)
  }

  // Avant le coup d'envoi, on affiche l'heure à la place du score.
  const commence = match && (match.fini || match.domicile.score > 0 || match.exterieur.score > 0)

  return (
    <main className="page-club">
      <nav className="barre-haut">
        <button type="button" className="lien-retour lien-retour--bouton" onClick={retour}>
          ← Retour
        </button>
      </nav>

      {chargement && <p>Chargement du match…</p>}
      <Alerte>{erreur}</Alerte>

      {match && (
        <>
          <section className="tableau-score">
            {match.division && <p className="tableau-score__division">{match.division}</p>}

            <div className="tableau-score__ligne">
              <div className="tableau-score__equipe">
                <Ecusson equipe={match.domicile} taille="grand" />
                <span>{match.domicile.nom}</span>
              </div>

              <div className="tableau-score__centre">
                {commence ? (
                  <span className="tableau-score__score">
                    {match.domicile.score} – {match.exterieur.score}
                  </span>
                ) : (
                  <span className="tableau-score__heure">{heureCourte(match.heure)}</span>
                )}
                {match.fini && <span className="badge badge--neutre">Terminé</span>}
              </div>

              <div className="tableau-score__equipe">
                <Ecusson equipe={match.exterieur} taille="grand" />
                <span>{match.exterieur.nom}</span>
              </div>
            </div>
          </section>

          <section className="bloc">
            <h2>Infos</h2>
            <dl className="infos-match">
              <dt>Date</dt>
              <dd>{dateLongue(match.date)}</dd>
              <dt>Heure</dt>
              <dd>{heureCourte(match.heure)}</dd>
              {match.stade && (
                <>
                  <dt>Stade</dt>
                  <dd>{match.stade}</dd>
                </>
              )}
            </dl>
          </section>

          {match.buts.length > 0 && (
            <section className="bloc">
              <h2>Buts</h2>
              <ul className="liste-buts">
                {match.buts.map((but) => (
                  <li key={but.id}>
                    <span className="liste-buts__minute">{but.minute}’</span>
                    <span>
                      {but.buteur ?? 'Inconnu'}
                      {but.passeur && <span className="liste-buts__passe"> · passe de {but.passeur}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  )
}
