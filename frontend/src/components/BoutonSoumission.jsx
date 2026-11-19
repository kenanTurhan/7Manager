// `variante` (optionnelle) ajoute la classe bouton--<variante> : "secondaire", "danger"...
export function BoutonSoumission({ enCours, texteEnCours, variante, children }) {
  const classes = variante ? `bouton bouton--${variante}` : 'bouton'

  return (
    <button type="submit" className={classes} disabled={enCours}>
      {enCours ? texteEnCours : children}
    </button>
  )
}
