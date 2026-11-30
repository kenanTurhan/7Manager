import { Link } from 'react-router'
import { cheminMatch } from '../constants/routes'
import { dateCourte, estAujourdhui, heureCourte } from '../utils/format'
import { Alerte } from './Alerte'
import { Ecusson } from './Ecusson'
import { IconeChevron } from './Icones'

export function ListeProchainsMatchs({ matchs, chargement, erreur, onReessayer }) {
  if (chargement) return <p>Chargement des matchs…</p>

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
    return <p className="etat-vide">Aucun match prévu pour l’instant.</p>
  }

  return (
    <ul className="liste-matchs">
      {matchs.map((match) => (
        <li key={match.id}>
          {/* Toute la carte est un lien : ici pas de bouton à l'intérieur, donc pas besoin d'astuce CSS. */}
          <Link to={cheminMatch(match.id)} className="carte-match">
            <div className="carte-match__quand">
              <span className="carte-match__jour">{estAujourdhui(match.date) ? 'Aujourd’hui' : dateCourte(match.date)}</span>
              <span className="carte-match__heure">{heureCourte(match.heure)}</span>
            </div>

            <div className="carte-match__equipes">
              <span className="carte-match__equipe">
                <Ecusson equipe={match.domicile} taille="petit" />
                <span className="carte-match__nom">{match.domicile.nom}</span>
              </span>
              <span className="carte-match__equipe">
                <Ecusson equipe={match.exterieur} taille="petit" />
                <span className="carte-match__nom">{match.exterieur.nom}</span>
              </span>
              {match.stade && <span className="carte-match__stade">{match.stade}</span>}
            </div>

            <span className="carte-match__fleche">
              <IconeChevron />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
