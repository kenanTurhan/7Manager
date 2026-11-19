const URL_API = import.meta.env.VITE_API_URL

export class ErreurApi extends Error {
  constructor(message, statut) {
    super(message)
    this.name = 'ErreurApi'
    this.statut = statut
  }
}

// Point d'entrée unique vers le back : tous les services passent par ici.
export async function requeteApi(chemin, { methode = 'GET', corps, token } = {}) {
  const entetes = {}
  if (corps !== undefined) entetes['Content-Type'] = 'application/json'
  if (token) entetes.Authorization = `Bearer ${token}`

  let reponse
  try {
    reponse = await fetch(`${URL_API}${chemin}`, {
      method: methode,
      headers: entetes,
      body: corps === undefined ? undefined : JSON.stringify(corps),
    })
  } catch {
    throw new ErreurApi('Impossible de joindre le serveur', 0)
  }

  const contenu = await reponse.json().catch(() => null)

  if (!reponse.ok) {
    throw new ErreurApi(extraireMessageErreur(contenu), reponse.status)
  }
  return contenu
}

// FastAPI renvoie `detail` en texte (HTTPException) ou en liste (validation Pydantic, 422).
function extraireMessageErreur(contenu) {
  const detail = contenu?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((erreur) => `${erreur.loc.at(-1)} : ${erreur.msg}`).join(', ')
  }
  return 'Une erreur inattendue est survenue'
}
