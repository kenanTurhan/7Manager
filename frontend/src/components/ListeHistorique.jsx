import { Link } from 'react-router'
import { cheminMatch } from '../constants/routes'
import { annee, dateCourte } from '../utils/format'
import { Alerte } from './Alerte'
import { Ecusson } from './Ecusson'
import { IconeChevron } from './Icones'

// Victoire / nul / défaite, du point de vue du club dont on regarde l'historique.
function resultatPour(match, idClub) {
  const nous = match.domicile.id === idClub ? match.domicile : match.exterieur
  const eux = nous === match.domicile ? match.exterieur : match.domicile
  if (nous.score > eux.score) return { lettre: 'V', classe: 'victoire', texte: 'Victoire' }
  if (nous.score < eux.score) return { lettre: 'D', classe: 'defaite', texte: 'Défaite' }
  return { lettre: 'N', classe: 'nul', texte: 'Match nul' }
}

export function ListeHistorique({ idClub, matchs, chargement, erreur, onReessayer }) {
  if (chargement) return <p>Chargement de l’historique…</p>

  if (erreur) {
    return (
      <div className="pile">
        <Alerte>{erreur}</Alerte>
        <button type="button" className="bouton bouton--secondaire" onClick={onReessayer}>
          Réessayer
        </button>
      </div>
    )
  }

  if (matchs.length === 0) {
    return <p className="etat-vide">Aucun match joué pour l’instant.</p>
  }

  return (
    <ul className="liste-matchs">
      {matchs.map((match) => {
        const resultat = resultatPour(match, idClub)
        return (
          <li key={match.id}>
            <Link to={cheminMatch(match.id)} className="carte-match">
              <div className="carte-match__quand">
                <span className="carte-match__jour">{dateCourte(match.date)}</span>
                <span className="carte-match__annee">{annee(match.date)}</span>
              </div>

              <div className="carte-match__equipes">
                {[match.domicile, match.exterieur].map((equipe, index) => (
                  <span key={index} className="carte-match__equipe">
                    <Ecusson equipe={equipe} taille="petit" />
                    <span className="carte-match__nom">{equipe.nom}</span>
                    <span className="carte-match__score">{equipe.score}</span>
                  </span>
                ))}
                {match.division && <span className="carte-match__stade">{match.division}</span>}
              </div>

              <span className={`resultat resultat--${resultat.classe}`} title={resultat.texte} aria-label={resultat.texte}>
                {resultat.lettre}
              </span>

              <span className="carte-match__fleche">
                <IconeChevron />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
