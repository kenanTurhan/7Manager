// Logo d'un club, ou à défaut une pastille à ses couleurs avec sa 1re lettre.
export function Ecusson({ equipe, taille = 'normal' }) {
  const classe = `ecusson ecusson--${taille}`

  if (equipe.urlImage) {
    return <img className={classe} src={equipe.urlImage} alt="" />
  }
  return (
    <span className={classe} style={{ '--couleur1': equipe.couleur1, '--couleur2': equipe.couleur2 }} aria-hidden="true">
      {equipe.nom.charAt(0).toUpperCase()}
    </span>
  )
}
