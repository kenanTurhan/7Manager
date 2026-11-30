import { BadgesRoles } from './BadgesRoles'

// Haut de la page d'un club, en version compacte : logo, nom, infos et le rôle de l'utilisateur.
export function EnteteClub({ club, monRole }) {
  const infos = [club.division, club.codePostal].filter(Boolean).join(' · ')

  return (
    <div className="entete-club" style={{ '--couleur1': club.couleur1, '--couleur2': club.couleur2 }}>
      {club.urlImage ? (
        <img className="entete-club__logo" src={club.urlImage} alt="" />
      ) : (
        // Pas de logo : une pastille aux couleurs du club.
        <span className="entete-club__logo entete-club__logo--vide" aria-hidden="true" />
      )}
      <div className="entete-club__textes">
        <h1>{club.nom}</h1>
        {infos && <p className="entete-club__infos">{infos}</p>}
        {monRole && (monRole.estCapitaine || monRole.estAdmin) && (
          <BadgesRoles estCapitaine={monRole.estCapitaine} estAdmin={monRole.estAdmin} />
        )}
      </div>
    </div>
  )
}
