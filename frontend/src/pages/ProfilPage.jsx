import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useFormulaire } from '../hooks/useFormulaire'
import { useSoumission } from '../hooks/useSoumission'
import { modifierProfil, recupererProfil } from '../services/profilService'
import { Alerte } from '../components/Alerte'
import { BoutonSoumission } from '../components/BoutonSoumission'
import { ChampFormulaire } from '../components/ChampFormulaire'
import { ChampPoste } from '../components/ChampPoste'
import { ROUTES } from '../constants/routes'

// Page "Mon profil" : http://localhost:5173/profil
export function ProfilPage() {
  const { accessToken } = useAuth()
  const [profil, setProfil] = useState(null)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    let ignorer = false
    recupererProfil(accessToken)
      .then((resultat) => {
        if (!ignorer) setProfil(resultat)
      })
      .catch((e) => {
        if (!ignorer) setErreur(e.message)
      })
    return () => {
      ignorer = true
    }
  }, [accessToken])

  return (
    <main className="page-club">
      <nav className="barre-haut">
        <h1 className="titre-admin">Mon profil</h1>
        <Link to={ROUTES.ACCUEIL} className="lien-retour">
          Mes clubs
        </Link>
      </nav>

      {!profil && !erreur && <p>Chargement du profil…</p>}
      <Alerte>{erreur}</Alerte>

      {/* Le formulaire n'est affiché qu'une fois le profil chargé :
          useFormulaire ne lit ses valeurs initiales qu'au premier rendu. */}
      {profil && <FormulaireProfil profil={profil} />}
    </main>
  )
}

function FormulaireProfil({ profil }) {
  const { accessToken, mettreAJourUtilisateur } = useAuth()
  const [succes, setSucces] = useState(false)
  const { valeurs, modifierChamp } = useFormulaire({
    prenom: profil.prenom ?? '',
    nom: profil.nom ?? '',
    dateNaissance: profil.dateNaissance ?? '',
    tailleCm: profil.tailleCm != null ? String(profil.tailleCm) : '',
    poidsKg: profil.poidsKg != null ? String(profil.poidsKg) : '',
    postePrefere: profil.postePrefere ?? '',
  })

  const { soumettre, enCours, erreur } = useSoumission(async () => {
    setSucces(false)
    await modifierProfil(accessToken, valeurs)
    mettreAJourUtilisateur({
      prenom: valeurs.prenom,
      nom: valeurs.nom,
      dateNaissance: valeurs.dateNaissance,
      tailleCm: Number(valeurs.tailleCm),
      poidsKg: Number(valeurs.poidsKg),
      postePrefere: valeurs.postePrefere,
    })
    setSucces(true)
  })

  return (
    <section className="bloc">
      <form onSubmit={soumettre} className="formulaire">
        <div className="formulaire__ligne">
          <ChampFormulaire label="Prénom" name="prenom" value={valeurs.prenom} onChange={modifierChamp} required />
          <ChampFormulaire label="Nom" name="nom" value={valeurs.nom} onChange={modifierChamp} required />
        </div>

        <ChampFormulaire
          label="Date de naissance"
          type="date"
          name="dateNaissance"
          value={valeurs.dateNaissance}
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

        <ChampPoste name="postePrefere" value={valeurs.postePrefere} onChange={modifierChamp} required />

        <Alerte>{erreur}</Alerte>
        {succes && <Alerte type="succes">Profil mis à jour.</Alerte>}

        <BoutonSoumission enCours={enCours} texteEnCours="Enregistrement…">
          Enregistrer
        </BoutonSoumission>
      </form>
    </section>
  )
}
