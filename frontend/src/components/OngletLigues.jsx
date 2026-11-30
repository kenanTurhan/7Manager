import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { ChampFormulaire } from './ChampFormulaire'

// Onglet "Ligues" de la page admin : créer et supprimer des ligues.
export function OngletLigues({ ligues }) {
  const { divisions, chargement, erreur, recharger, creer, supprimer } = ligues
  const { valeurs, modifierChamp, reinitialiser } = useFormulaire({ nom: '' })
  const creation = useSoumission(async () => {
    await creer(valeurs.nom)
    reinitialiser()
  })

  return (
    <div className="pile">
      <section className="bloc">
        <h2>Nouvelle ligue</h2>
        <form onSubmit={creation.soumettre} className="formulaire formulaire--en-ligne">
          <ChampFormulaire
            label="Nom de la ligue"
            name="nom"
            value={valeurs.nom}
            onChange={modifierChamp}
            placeholder="Ex : Ligue 11"
            required
          />
          <BoutonSoumission enCours={creation.enCours} texteEnCours="Création…">
            Créer
          </BoutonSoumission>
        </form>
        <Alerte>{creation.erreur}</Alerte>
      </section>

      <h2>
        Ligues <span className="compteur">{divisions.length}</span>
      </h2>

      {chargement && <p>Chargement des ligues…</p>}
      {erreur && (
        <div className="pile">
          <Alerte>{erreur}</Alerte>
          <button type="button" className="bouton bouton--secondaire" onClick={recharger}>
            Réessayer
          </button>
        </div>
      )}
      {!chargement && !erreur && divisions.length === 0 && <p className="etat-vide">Aucune ligue.</p>}

      <ul className="liste-ligues">
        {divisions.map((division) => (
          <LigneLigue key={division.id} division={division} onSupprimer={supprimer} />
        ))}
      </ul>
    </div>
  )
}

function LigneLigue({ division, onSupprimer }) {
  const suppression = useSoumission(async () => {
    if (!window.confirm(`Supprimer la ligue ${division.nom} ?`)) return
    await onSupprimer(division.id)
  })

  return (
    <li className="ligne-ligue">
      <div className="ligne-ligue__haut">
        <span className="ligne-ligue__nom">{division.nom}</span>
        <form onSubmit={suppression.soumettre}>
          <button type="submit" className="bouton bouton--danger bouton--petit" disabled={suppression.enCours}>
            {suppression.enCours ? '…' : 'Supprimer'}
          </button>
        </form>
      </div>
      {/* Ex : "des clubs sont encore dans cette ligue" (renvoyé par le back) */}
      <Alerte>{suppression.erreur}</Alerte>
    </li>
  )
}
