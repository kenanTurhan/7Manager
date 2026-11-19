import { useState } from 'react'
import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from './Alerte'
import { BoutonSoumission } from './BoutonSoumission'
import { ChampFormulaire } from './ChampFormulaire'

const CODE_VIDE = { code: '' }

export function FormulaireRejoindreClub({ onRejoindre }) {
  const { valeurs, modifierChamp, reinitialiser } = useFormulaire(CODE_VIDE)
  const [succes, setSucces] = useState(null)
  const { soumettre, enCours, erreur } = useSoumission(async () => {
    setSucces(null)
    await onRejoindre(valeurs.code)
    // On n'arrive ici que si onRejoindre n'a pas levé d'erreur.
    reinitialiser()
    setSucces('Bienvenue dans ton nouveau club !')
  })

  return (
    <section className="bloc">
      <h2>Rejoindre un club</h2>
      <form onSubmit={soumettre} className="formulaire formulaire--en-ligne">
        <ChampFormulaire
          label="Code d’invitation"
          type="number"
          name="code"
          inputMode="numeric"
          min={0}
          max={9999}
          value={valeurs.code}
          onChange={modifierChamp}
          required
        />
        <BoutonSoumission enCours={enCours} texteEnCours="Vérification…">
          Rejoindre
        </BoutonSoumission>
      </form>
      <Alerte>{erreur}</Alerte>
      <Alerte type="succes">{succes}</Alerte>
    </section>
  )
}
