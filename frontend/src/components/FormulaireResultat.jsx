import { useState } from 'react'
import { useJoueursDuMatch } from '../hooks/useJoueursDuMatch'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { ChampFormulaire } from './ChampFormulaire'
import { ChampSelect } from './ChampSelect'

// Formulaire de clôture d'un match : score final + liste des buts (buteur, passeur, minute).
export function FormulaireResultat({ match, onValider, onAnnuler }) {
  const joueurs = useJoueursDuMatch(match.id)
  const [scoreDomicile, setScoreDomicile] = useState(String(match.domicile.score ?? 0))
  const [scoreExterieur, setScoreExterieur] = useState(String(match.exterieur.score ?? 0))
  const [buts, setButs] = useState([])

  function ajouterBut() {
    // `cle` sert de key React. Jamais l'index : supprimer une ligne mélangerait les champs des suivantes.
    setButs((liste) => [
      ...liste,
      { cle: crypto.randomUUID(), equipe: match.domicile.id, buteur: '', passeur: '', minute: '' },
    ])
  }

  function modifierBut(cle, champ, valeur) {
    setButs((liste) =>
      liste.map((but) => {
        if (but.cle !== cle) return but
        // Changer d'équipe invalide le buteur et le passeur déjà choisis
        return champ === 'equipe' ? { ...but, equipe: valeur, buteur: '', passeur: '' } : { ...but, [champ]: valeur }
      }),
    )
  }

  function retirerBut(cle) {
    setButs((liste) => liste.filter((but) => but.cle !== cle))
  }

  const { soumettre, enCours, erreur } = useSoumission(() =>
    onValider({ scoreDomicile: Number(scoreDomicile), scoreExterieur: Number(scoreExterieur), buts }),
  )

  if (joueurs.chargement) return <p>Chargement des joueurs…</p>

  return (
    <form onSubmit={soumettre} className="formulaire">
      <div className="formulaire__ligne">
        <ChampFormulaire
          label={match.domicile.nom}
          type="number"
          min="0"
          value={scoreDomicile}
          onChange={(e) => setScoreDomicile(e.target.value)}
          required
        />
        <ChampFormulaire
          label={match.exterieur.nom}
          type="number"
          min="0"
          value={scoreExterieur}
          onChange={(e) => setScoreExterieur(e.target.value)}
          required
        />
      </div>

      <h3>Buts</h3>
      {buts.length === 0 && <p className="etat-vide">Aucun buteur saisi (facultatif).</p>}

      {buts.map((but, index) => {
        // Seuls les joueurs de l'équipe qui marque sont proposés
        const joueursEquipe = joueurs.elements.filter((joueur) => joueur.idClub === but.equipe)
        return (
          <fieldset key={but.cle} className="ligne-but">
            <legend>But {index + 1}</legend>
            <div className="formulaire__ligne">
              <ChampSelect
                label="Équipe"
                value={but.equipe}
                onChange={(e) => modifierBut(but.cle, 'equipe', e.target.value)}
              >
                <option value={match.domicile.id}>{match.domicile.nom}</option>
                <option value={match.exterieur.id}>{match.exterieur.nom}</option>
              </ChampSelect>
              <ChampFormulaire
                label="Minute"
                type="number"
                min="0"
                max="130"
                value={but.minute}
                onChange={(e) => modifierBut(but.cle, 'minute', e.target.value)}
                required
              />
            </div>
            <div className="formulaire__ligne">
              <ChampSelect
                label="Buteur"
                value={but.buteur}
                onChange={(e) => modifierBut(but.cle, 'buteur', e.target.value)}
                required
              >
                <option value="" disabled>
                  Choisir
                </option>
                {joueursEquipe.map((joueur) => (
                  <option key={joueur.id} value={joueur.id}>
                    {joueur.nom}
                  </option>
                ))}
              </ChampSelect>
              <ChampSelect
                label="Passeur"
                value={but.passeur}
                onChange={(e) => modifierBut(but.cle, 'passeur', e.target.value)}
              >
                <option value="">Aucun</option>
                {joueursEquipe
                  .filter((joueur) => joueur.id !== but.buteur)
                  .map((joueur) => (
                    <option key={joueur.id} value={joueur.id}>
                      {joueur.nom}
                    </option>
                  ))}
              </ChampSelect>
            </div>
            <button type="button" className="bouton bouton--secondaire" onClick={() => retirerBut(but.cle)}>
              Retirer ce but
            </button>
          </fieldset>
        )
      })}

      <button type="button" className="bouton bouton--secondaire" onClick={ajouterBut}>
        + Ajouter un but
      </button>

      <Alerte>{joueurs.erreur || erreur}</Alerte>

      <div className="formulaire__actions">
        <BoutonSoumission enCours={enCours} texteEnCours="Clôture…">
          Clôturer le match
        </BoutonSoumission>
        <button type="button" className="bouton bouton--secondaire" onClick={onAnnuler}>
          Annuler
        </button>
      </div>
    </form>
  )
}
