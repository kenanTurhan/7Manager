import { useAuth } from '../hooks/useAuth'

export function AccueilPage() {
  const { utilisateur, seDeconnecter } = useAuth()

  return (
    <main className="page-accueil">
      <h1>Bonjour {utilisateur.prenom}</h1>
      <p>Poste préféré : {utilisateur.postePrefere}</p>
      <button type="button" className="bouton bouton--secondaire" onClick={seDeconnecter}>
        Se déconnecter
      </button>
    </main>
  )
}
