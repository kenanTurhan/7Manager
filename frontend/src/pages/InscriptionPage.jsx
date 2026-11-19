import { Link, useNavigate } from 'react-router'
import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { inscrire } from '../services/authService'
import { Alerte } from '../components/Alerte'
import { BoutonSoumission } from '../components/BoutonSoumission'
import { CarteAuth } from '../components/CarteAuth'
import { ChampFormulaire } from '../components/ChampFormulaire'
import { ROUTES } from '../constants/routes'

const NOUVEL_UTILISATEUR_VIDE = {
  email: '',
  motPasse: '',
  prenom: '',
  nom: '',
  dateNaissance: '',
  postePrefere: '',
  tailleCm: '',
  poidsKg: '',
}

export function InscriptionPage() {
  const navigate = useNavigate()
  const { valeurs, modifierChamp } = useFormulaire(NOUVEL_UTILISATEUR_VIDE)
  const { soumettre, enCours, erreur } = useSoumission(async () => {
    await inscrire(valeurs)
    navigate(ROUTES.CONNEXION, {
      state: { message: 'Compte créé ! Confirme ton email si besoin, puis connecte-toi.' },
    })
  })

  return (
    <CarteAuth
      titre="Inscription"
      pied={
        <>
          Déjà un compte ? <Link to={ROUTES.CONNEXION}>Connecte-toi</Link>
        </>
      }
    >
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
          autoComplete="new-password"
          minLength={6}
          value={valeurs.motPasse}
          onChange={modifierChamp}
          required
        />

        <div className="formulaire__ligne">
          <ChampFormulaire
            label="Prénom"
            name="prenom"
            autoComplete="given-name"
            value={valeurs.prenom}
            onChange={modifierChamp}
            required
          />
          <ChampFormulaire
            label="Nom"
            name="nom"
            autoComplete="family-name"
            value={valeurs.nom}
            onChange={modifierChamp}
            required
          />
        </div>

        <ChampFormulaire
          label="Date de naissance"
          type="date"
          name="dateNaissance"
          autoComplete="bday"
          value={valeurs.dateNaissance}
          onChange={modifierChamp}
          required
        />
        <ChampFormulaire
          label="Poste préféré"
          name="postePrefere"
          value={valeurs.postePrefere}
          onChange={modifierChamp}
          required
        />

        <div className="formulaire__ligne">
          <ChampFormulaire
            label="Taille (cm)"
            type="number"
            name="tailleCm"
            min={100}
            max={250}
            value={valeurs.tailleCm}
            onChange={modifierChamp}
            required
          />
          <ChampFormulaire
            label="Poids (kg)"
            type="number"
            name="poidsKg"
            min={30}
            max={200}
            value={valeurs.poidsKg}
            onChange={modifierChamp}
            required
          />
        </div>

        <Alerte>{erreur}</Alerte>

        <BoutonSoumission enCours={enCours} texteEnCours="Création du compte…">
          S’inscrire
        </BoutonSoumission>
      </form>
    </CarteAuth>
  )
}
