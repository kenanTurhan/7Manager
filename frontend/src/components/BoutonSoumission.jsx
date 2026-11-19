export function BoutonSoumission({ enCours, texteEnCours, children }) {
  return (
    <button type="submit" className="bouton" disabled={enCours}>
      {enCours ? texteEnCours : children}
    </button>
  )
}
