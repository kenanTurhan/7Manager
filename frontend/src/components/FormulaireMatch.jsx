import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { heureCourte } from '../utils/format'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { ChampFormulaire } from './ChampFormulaire'
import { ChampSelect } from './ChampSelect'

// Formulaire de match, utilisé pour CRÉER (sans `match`) et pour MODIFIER (avec `match`).
// `clubs` et `divisions` viennent du parent : ils sont chargés une seule fois pour toute la page admin.
export function FormulaireMatch({ match, clubs, divisions, onValider, onAnnuler }) {
  const enModification = Boolean(match)

  const { valeurs, modifierChamp } = useFormulaire({
    recevant: match?.domicile.id ?? '',
    visiteur: match?.exterieur.id ?? '',
    date: match?.date ?? '',
    heure: match ? heureCourte(match.heure) : '',
    stade: match?.stade ?? '',
    division: match?.idDivision ?? '',
  })

  const { soumettre, enCours, erreur } = useSoumission(() => onValider(valeurs))

  return (
    <form onSubmit={soumettre} className="formulaire">
      <ChampSelect label="Domicile" name="recevant" value={valeurs.recevant} onChange={modifierChamp} required>
        <option value="" disabled>
          Choisir un club
        </option>
        {clubs.map((club) => (
          <option key={club.id} value={club.id}>
            {club.nom}
          </option>
        ))}
      </ChampSelect>

      <ChampSelect label="Extérieur" name="visiteur" value={valeurs.visiteur} onChange={modifierChamp} required>
        <option value="" disabled>
          Choisir un club
        </option>
        {/* On retire le club déjà choisi à domicile : un club ne joue pas contre lui-même. */}
        {clubs
          .filter((club) => club.id !== valeurs.recevant)
          .map((club) => (
            <option key={club.id} value={club.id}>
              {club.nom}
            </option>
          ))}
      </ChampSelect>

      <div className="formulaire__ligne">
        <ChampFormulaire label="Date" type="date" name="date" value={valeurs.date} onChange={modifierChamp} required />
        <ChampFormulaire label="Heure" type="time" name="heure" value={valeurs.heure} onChange={modifierChamp} required />
      </div>

      <ChampFormulaire label="Stade" name="stade" value={valeurs.stade} onChange={modifierChamp} required />

      <ChampSelect label="Ligue" name="division" value={valeurs.division} onChange={modifierChamp} required>
        <option value="" disabled>
          Choisir une ligue
        </option>
        {divisions.map((division) => (
          <option key={division.id} value={division.id}>
            {division.nom}
          </option>
        ))}
      </ChampSelect>

      <Alerte>{erreur}</Alerte>

      <div className="formulaire__actions">
        <BoutonSoumission enCours={enCours} texteEnCours="Enregistrement…">
          {enModification ? 'Enregistrer' : 'Créer le match'}
        </BoutonSoumission>
        <button type="button" className="bouton bouton--secondaire" onClick={onAnnuler}>
          Annuler
        </button>
      </div>
    </form>
  )
}
