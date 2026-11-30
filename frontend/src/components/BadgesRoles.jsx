// Badges "Capitaine" / "Admin", partagés par l'en-tête du club et la liste des joueurs.
export function BadgesRoles({ estCapitaine, estAdmin }) {
  if (!estCapitaine && !estAdmin) return null

  return (
    <span className="badges">
      {estCapitaine && <span className="badge">Capitaine</span>}
      {estAdmin && <span className="badge">Admin</span>}
    </span>
  )
}
