import { useState } from 'react'
import { useSoumission } from '../hooks/useSoumission'
import { dateCourte, estCommence, heureCourte } from '../utils/format'
import { Alerte } from './Alerte'
import { Ecusson } from './Ecusson'
import { FormulaireMatch } from './FormulaireMatch'
import { FormulaireResultat } from './FormulaireResultat'

// Onglet "Matchs" de la page admin : créer, modifier, supprimer et clôturer les matchs non terminés.
export function OngletMatchs({ adminMatchs, clubs, divisions }) {
  // null = aucun formulaire ouvert, 'nouveau' = création, sinon l'id du match en cours de modification.
  const [edition, setEdition] = useState(null)
  // null = aucune clôture en cours, sinon l'id du match dont on saisit le résultat.
  const [cloture, setCloture] = useState(null)
  const { matchs, chargement, erreur, recharger, creer, modifier, supprimer, cloturer } = adminMatchs

  // Le back renvoie tous les matchs non terminés ; on les classe ici selon l'heure actuelle.
  const aCloturer = matchs.filter(estCommence)
  const aVenir = matchs.filter((match) => !estCommence(match))
  // Ce dont les deux listes ont besoin, regroupé pour ne pas le répéter deux fois.
  const propsListe = { edition, setEdition, cloture, setCloture, clubs, divisions, modifier, supprimer, cloturer }

  return (
    <div className="pile">
      {edition === 'nouveau' ? (
        <section className="bloc">
          <h2>Nouveau match</h2>
          <FormulaireMatch
            clubs={clubs}
            divisions={divisions}
            onValider={async (valeurs) => {
              await creer(valeurs)
              setEdition(null)
            }}
            onAnnuler={() => setEdition(null)}
          />
        </section>
      ) : (
        <button type="button" className="bouton" onClick={() => setEdition('nouveau')}>
          + Nouveau match
        </button>
      )}

      {chargement && <p>Chargement des matchs…</p>}
      {erreur && (
        <div className="pile">
          <Alerte>{erreur}</Alerte>
          <button type="button" className="bouton bouton--secondaire" onClick={recharger}>
            Réessayer
          </button>
        </div>
      )}

      {/* Section affichée seulement s'il y a des matchs dont le coup d'envoi est passé. */}
      {aCloturer.length > 0 && (
        <>
          <h2>À clôturer</h2>
          <ListeMatchsAdmin matchs={aCloturer} {...propsListe} />
        </>
      )}

      <h2>Matchs à venir</h2>
      {!chargement && !erreur && aVenir.length === 0 && <p className="etat-vide">Aucun match à venir.</p>}
      <ListeMatchsAdmin matchs={aVenir} {...propsListe} />
    </div>
  )
}

// Une liste de matchs admin. Chaque match s'affiche, au choix :
//   - en formulaire de modification (date, clubs...) s'il est en cours de modification,
//   - en formulaire de résultat s'il est en cours de clôture,
//   - sinon en carte.
// Extraite pour être réutilisée par les deux sections sans copier-coller le .map.
function ListeMatchsAdmin({
  matchs,
  edition,
  setEdition,
  cloture,
  setCloture,
  clubs,
  divisions,
  modifier,
  supprimer,
  cloturer,
}) {
  // Un seul formulaire ouvert à la fois : ouvrir l'un ferme l'autre.
  function ouvrirModification(idMatch) {
    setCloture(null)
    setEdition(idMatch)
  }
  function ouvrirCloture(idMatch) {
    setEdition(null)
    setCloture(idMatch)
  }

  return (
    <ul className="liste-matchs">
      {matchs.map((match) => {
        if (edition === match.id) {
          return (
            <li key={match.id} className="bloc">
              <h2>Modifier le match</h2>
              <FormulaireMatch
                match={match}
                clubs={clubs}
                divisions={divisions}
                onValider={async (valeurs) => {
                  await modifier(match.id, valeurs)
                  setEdition(null)
                }}
                onAnnuler={() => setEdition(null)}
              />
            </li>
          )
        }

        if (cloture === match.id) {
          return (
            <li key={match.id} className="bloc">
              <h2>
                Résultat : {match.domicile.nom} – {match.exterieur.nom}
              </h2>
              <FormulaireResultat
                match={match}
                onValider={async (resultat) => {
                  await cloturer(match.id, resultat)
                  setCloture(null)
                }}
                onAnnuler={() => setCloture(null)}
              />
            </li>
          )
        }

        return (
          <li key={match.id}>
            <CarteMatchAdmin
              match={match}
              onModifier={() => ouvrirModification(match.id)}
              // Pas de bouton de clôture tant que le coup d'envoi n'est pas passé
              onCloturer={estCommence(match) ? () => ouvrirCloture(match.id) : null}
              onSupprimer={supprimer}
            />
          </li>
        )
      })}
    </ul>
  )
}

function CarteMatchAdmin({ match, onModifier, onCloturer, onSupprimer }) {
  const suppression = useSoumission(async () => {
    if (!window.confirm(`Supprimer le match ${match.domicile.nom} – ${match.exterieur.nom} ?`)) return
    await onSupprimer(match.id)
  })

  return (
    <article className="carte-admin">
      <div className="carte-admin__haut">
        <span className="carte-admin__quand">
          {dateCourte(match.date)} · {heureCourte(match.heure)}
        </span>
        {match.division && <span className="badge badge--neutre">{match.division}</span>}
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

      <Alerte>{suppression.erreur}</Alerte>

      {onCloturer && (
        <button type="button" className="bouton" onClick={onCloturer}>
          Saisir le résultat
        </button>
      )}

      <div className="carte-admin__actions">
        <button type="button" className="bouton bouton--secondaire" onClick={onModifier}>
          Modifier
        </button>
        <form onSubmit={suppression.soumettre}>
          <button type="submit" className="bouton bouton--danger" disabled={suppression.enCours}>
            {suppression.enCours ? 'Suppression…' : 'Supprimer'}
          </button>
        </form>
      </div>
    </article>
  )
}
