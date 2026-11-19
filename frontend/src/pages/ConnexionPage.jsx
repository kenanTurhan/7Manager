import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { Alerte } from '../components/Alerte'
import { BoutonSoumission } from '../components/BoutonSoumission'
import { CarteAuth } from '../components/CarteAuth'
import { ChampFormulaire } from '../components/ChampFormulaire'
import { ROUTES } from '../constants/routes'

const IDENTIFIANTS_VIDES = {
  email: '',
  motPasse: '',
}

export function ConnexionPage() {
  const { seConnecter } = useAuth()
  const location = useLocation()
  const { valeurs, modifierChamp } = useFormulaire(IDENTIFIANTS_VIDES)
  // Pas de navigate() ici : une fois connecté, <RouteVisiteur> redirige tout seul.
  const { soumettre, enCours, erreur } = useSoumission(() => seConnecter(valeurs))

  return (
    <CarteAuth
      titre="Connexion"
      pied={
        <>
          Pas encore de compte ? <Link to={ROUTES.INSCRIPTION}>Inscris-toi</Link>
        </>
      }
    >
      <Alerte type="succes">{location.state?.message}</Alerte>

      <form onSubmit={soumettre} className="formulaire">
        <ChampFormulaire
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={valeurs.email}
          onChange={modifierChamp}
          required
        />
        <ChampFormulaire
          label="Mot de passe"
          type="password"
          name="motPasse"
          autoComplete="current-password"
          value={valeurs.motPasse}
          onChange={modifierChamp}
          required
        />

        <Alerte>{erreur}</Alerte>

        <BoutonSoumission enCours={enCours} texteEnCours="Connexion…">
          Se connecter
        </BoutonSoumission>
      </form>
    </CarteAuth>
  )
}
