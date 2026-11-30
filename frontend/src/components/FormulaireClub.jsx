import { useFormulaire } from '../hooks/useFormulaire'
import { useListe } from '../hooks/useListe'
import { useSoumission } from '../hooks/useSoumission'
import { recupererDivisions } from '../services/matchService'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { ChampFormulaire } from './ChampFormulaire'
import { ChampSelect } from './ChampSelect'

// Formulaire de club, utilisé pour CRÉER (sans `club`) et pour MODIFIER (avec `club`),
// sur le même modèle que FormulaireMatch.
export function FormulaireClub({ club, onValider, onAnnuler }) {
  const enModification = Boolean(club)

  // Les divisions ne sont chargées que lorsque le formulaire est affiché.
  const divisions = useListe(recupererDivisions)

  const { valeurs, modifierChamp } = useFormulaire({
    nom: club?.nom ?? '',
    description: club?.description ?? '',
    // Un <input type="color"> exige une valeur "#rrggbb" : on met une couleur par défaut.
    couleur1: club?.couleur1 ?? '#1e40af',
    couleur2: club?.couleur2 ?? '#ffffff',
    urlImage: club?.urlImage ?? '',
    codePostal: club?.codePostal != null ? String(club.codePostal) : '',
    division: club?.idDivision ?? '',
  })

  const { soumettre, enCours, erreur } = useSoumission(() => onValider(valeurs))

  return (
    <form onSubmit={soumettre} className="formulaire">
      <ChampFormulaire label="Nom" name="nom" value={valeurs.nom} onChange={modifierChamp} required />
      <ChampFormulaire
        label="Description"
        name="description"
        value={valeurs.description}
        onChange={modifierChamp}
        required
      />
      <div className="formulaire__ligne">
        <ChampFormulaire
          label="Couleur principale"
          type="color"
          name="couleur1"
          value={valeurs.couleur1}
          onChange={modifierChamp}
        />
        <ChampFormulaire
          label="Couleur secondaire"
          type="color"
          name="couleur2"
          value={valeurs.couleur2}
          onChange={modifierChamp}
        />
      </div>
      <ChampFormulaire label="URL du logo" type="url" name="urlImage" value={valeurs.urlImage} onChange={modifierChamp} />
      {/* type="text" + pattern plutôt que type="number" : permet de taper "01000". */}
      <ChampFormulaire
        label="Code postal"
        type="text"
        inputMode="numeric"
        pattern="[0-9]{5}"
        name="codePostal"
        value={valeurs.codePostal}
        onChange={modifierChamp}
        required
      />
      {/* La division est une clé étrangère en base : on envoie son id, choisi dans une liste. */}
      <ChampSelect label="Division" name="division" value={valeurs.division} onChange={modifierChamp} required>
        <option value="" disabled>
          {divisions.chargement ? 'Chargement…' : 'Choisir une division'}
        </option>
        {divisions.elements.map((division) => (
          <option key={division.id} value={division.id}>
            {division.nom}
          </option>
        ))}
      </ChampSelect>

      <Alerte>{divisions.erreur ?? erreur}</Alerte>

      <div className="formulaire__actions">
        <BoutonSoumission enCours={enCours} texteEnCours="Enregistrement…">
          {enModification ? 'Enregistrer' : 'Créer'}
        </BoutonSoumission>
        {/* type="button" : sinon, dans un <form>, ce bouton soumettrait le formulaire. */}
        <button type="button" className="bouton bouton--secondaire" onClick={onAnnuler}>
          Annuler
        </button>
      </div>
    </form>
  )
}
