import { usePostes } from '../hooks/usePostes'
import { ChampSelect } from './ChampSelect'

// Menu déroulant des postes : on AFFICHE le nom, mais on ENVOIE l'uuid
// (poste_prefere est une clé étrangère vers la table poste).
export function ChampPoste(props) {
  const { postes, chargement, erreur } = usePostes()

  return (
    <ChampSelect label="Poste préféré" disabled={chargement || Boolean(erreur)} {...props}>
      <option value="" disabled>
        {chargement ? 'Chargement des postes…' : erreur ? 'Impossible de charger les postes' : 'Choisir un poste'}
      </option>
      {postes.map((poste) => (
        <option key={poste.uuid} value={poste.uuid}>
          {poste.poste}
        </option>
      ))}
    </ChampSelect>
  )
}
