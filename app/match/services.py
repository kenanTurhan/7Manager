from fastapi import APIRouter, HTTPException, Depends
from app.dependance import utilisateur_courant
from app.core.database import supabase
from fastapi import HTTPException
from postgrest.exceptions import APIError
import secrets
import uuid
from datetime import datetime, date


def creerMatch(recevant, visiteur, date, heure, division, stade, claim):
    if recevant == visiteur:
        raise HTTPException(status_code=400, detail="Un club ne peut pas jouer contre lui-même")
    #recuperer userId
    userId = claim["sub"]
    #vérifier role admin appli
    admin = supabase.table("utilisateur").select("admin").eq("id", userId).eq("admin", True).execute()
    if not admin.data:
        raise HTTPException(status_code=403, detail="Vous devez être administrateur de l'application pour créer un match")

    #modifier le match
    supabase.table("match").insert({"club_recevant": recevant, "club_visiteur":visiteur, "score_domicile": 0, "score_visiteur": 0,  "date_match": date.isoformat(), "heure_match":heure.isoformat(), "match_division":division, "stade":stade, "fini":False}).execute()

    return(f"le match opposant {recevant} à {visiteur} a bien été enregistrer")

CHAMPS_MATCH = "id, club_recevant, club_visiteur, date_match, heure_match, stade, fini, score_domicile, score_visiteur, division:match_division(id, nom)"

def verifierUuid(valeur, message):
    # Évite d'injecter n'importe quoi dans le filtre .or_() plus bas, et donne un 404 propre
    try:
        uuid.UUID(valeur)
    except ValueError:
        raise HTTPException(status_code=404, detail=message)

def ajouterClubs(matchs):
    # club_visiteur n'est pas une clé étrangère en base : Supabase ne peut pas faire la jointure.
    # On récupère donc les clubs des matchs en UNE requête, puis on les rattache à la main.
    ids = {m["club_recevant"] for m in matchs} | {m["club_visiteur"] for m in matchs}
    if not ids:
        return matchs
    clubs = supabase.table("club").select("id, nom, couleur1, couleur2, urlImage").in_("id", list(ids)).execute().data
    clubsParId = {club["id"]: club for club in clubs}
    for m in matchs:
        m["recevant"] = clubsParId.get(m["club_recevant"])
        m["visiteur"] = clubsParId.get(m["club_visiteur"])
    return matchs

def prochainsMatchsClub(idEquipe, claim):
    verifierUuid(idEquipe, "Club introuvable")
    userId = claim["sub"]
    membre = supabase.table("appartenirEquipe").select("id").eq("idClub", idEquipe).eq("idJoueur", userId).execute()
    if not membre.data:
        raise HTTPException(status_code=403, detail="Vous n'appartenez pas à ce club")

    aujourdhui = date.today().isoformat()
    matchs = (
        supabase.table("match")
        .select(CHAMPS_MATCH)
        # Le club joue à domicile OU à l'extérieur
        .or_(f"club_recevant.eq.{idEquipe},club_visiteur.eq.{idEquipe}")
        .gte("date_match", aujourdhui)
        .order("date_match")
        .order("heure_match")
        .execute()
        .data
    )
    return ajouterClubs(matchs)

def detailMatch(idMatch, claim):
    verifierUuid(idMatch, "Match introuvable")
    match = supabase.table("match").select(CHAMPS_MATCH).eq("id", idMatch).execute().data
    if not match:
        raise HTTPException(status_code=404, detail="Match introuvable")
    match = ajouterClubs(match)[0]

    # Les buts du match, avec le nom du buteur et du passeur (clés étrangères vers utilisateur)
    match["buts"] = (
        supabase.table("tempsFort")
        .select("id, minute, buteur:buteur(nom, prenom), passeur:passeur(nom, prenom)")
        .eq("matchId", idMatch)
        .order("minute")
        .execute()
        .data
    )
    return match

def matchsNonTermines():
    # Vue admin : tous les matchs pas encore clôturés, passés OU futurs, tous clubs confondus.
    # Pas de filtre sur la date : un match d'hier non clôturé doit rester visible pour être clôturé.
    # C'est le front qui sépare "à clôturer" (coup d'envoi passé) et "à venir".
    matchs = (
        supabase.table("match")
        .select(CHAMPS_MATCH)
        .eq("fini", False)
        .order("date_match")
        .order("heure_match")
        .execute()
        .data
    )
    return ajouterClubs(matchs)

def joueursDuMatch(idMatch):
    # Les joueurs des deux clubs du match, pour choisir buteurs et passeurs.
    # L'admin n'est pas membre des clubs : /equipe/membre lui refuserait l'accès.
    verifierUuid(idMatch, "Match introuvable")
    match = supabase.table("match").select("club_recevant, club_visiteur").eq("id", idMatch).execute().data
    if not match:
        raise HTTPException(status_code=404, detail="Match introuvable")
    clubs = [match[0]["club_recevant"], match[0]["club_visiteur"]]
    return (
        supabase.table("appartenirEquipe")
        .select("idJoueur, idClub, utilisateur(nom, prenom)")
        .in_("idClub", clubs)
        .execute()
        .data
    )

def cloturerMatch(idMatch, resultat):
    verifierUuid(idMatch, "Match introuvable")
    match = supabase.table("match").select("club_recevant, club_visiteur, date_match, heure_match").eq("id", idMatch).execute().data
    if not match:
        raise HTTPException(status_code=404, detail="Match introuvable")
    match = match[0]

    debut = datetime.fromisoformat(f"{match['date_match']}T{match['heure_match']}")
    if debut > datetime.now():
        raise HTTPException(status_code=400, detail="Le match n'a pas encore commencé")

    # 1) TOUT valider avant d'écrire quoi que ce soit
    cotes = {match["club_recevant"]: "domicile", match["club_visiteur"]: "visiteur"}
    membres = supabase.table("appartenirEquipe").select("idJoueur, idClub").in_("idClub", list(cotes)).execute().data
    # Paires (joueur, club) : un joueur inscrit dans les deux clubs ne pose pas de problème
    appartient = {(m["idJoueur"], m["idClub"]) for m in membres}

    compte = {"domicile": 0, "visiteur": 0}
    for but in resultat.buts:
        if but.equipe not in cotes:
            raise HTTPException(status_code=400, detail="Un but est attribué à un club qui ne joue pas ce match")
        if (but.buteur, but.equipe) not in appartient:
            raise HTTPException(status_code=400, detail="Le buteur n'appartient pas à l'équipe indiquée")
        if but.passeur and ((but.passeur, but.equipe) not in appartient or but.passeur == but.buteur):
            raise HTTPException(status_code=400, detail="Passeur invalide")
        compte[cotes[but.equipe]] += 1

    # Moins de buteurs que de buts est accepté (buteur inconnu), plus non
    if compte["domicile"] > resultat.scoreDomicile or compte["visiteur"] > resultat.scoreVisiteur:
        raise HTTPException(status_code=400, detail="Plus de buteurs saisis que de buts au score")

    # 2) Écrire. Supprimer puis réinsérer : re-clôturer permet de corriger une erreur.
    # Attention : ces 3 écritures ne sont pas une transaction (amélioration possible : une fonction Postgres + supabase.rpc).
    supabase.table("tempsFort").delete().eq("matchId", idMatch).execute()
    if resultat.buts:
        supabase.table("tempsFort").insert([
            {"matchId": idMatch, "buteur": b.buteur, "passeur": b.passeur, "minute": b.minute}
            for b in resultat.buts
        ]).execute()
    supabase.table("match").update({
        "score_domicile": resultat.scoreDomicile,
        "score_visiteur": resultat.scoreVisiteur,
        "fini": True,
    }).eq("id", idMatch).execute()
    return "Le match a bien été clôturé"

def supprimerMatch(idMatch):
    verifierUuid(idMatch, "Match introuvable")
    match = supabase.table("match").select("id").eq("id", idMatch).execute()
    if not match.data:
        raise HTTPException(status_code=404, detail="Match introuvable")
    # D'abord les buts du match (ils pointent vers le match), puis le match lui-même
    supabase.table("tempsFort").delete().eq("matchId", idMatch).execute()
    supabase.table("match").delete().eq("id", idMatch).execute()
    return "Le match a bien été supprimé"

def listeDivisions():
    return supabase.table("division").select("id", "nom").order("nom").execute().data

def creerDivision(nom):
    nom = nom.strip()
    if not nom:
        raise HTTPException(status_code=400, detail="Le nom de la ligue est obligatoire")
    existe = supabase.table("division").select("id").ilike("nom", nom).execute()
    if existe.data:
        raise HTTPException(status_code=409, detail="Une ligue porte déjà ce nom")
    return supabase.table("division").insert({"nom": nom}).execute().data[0]

def supprimerDivision(idDivision):
    verifierUuid(idDivision, "Ligue introuvable")
    try:
        supprime = supabase.table("division").delete().eq("id", idDivision).execute()
    except APIError as e:
        # 23503 = violation de clé étrangère : des clubs ou des matchs utilisent encore cette ligue
        if e.code == "23503":
            raise HTTPException(status_code=409, detail="Impossible : des clubs ou des matchs sont encore dans cette ligue")
        raise HTTPException(status_code=400, detail=e.message)
    if not supprime.data:
        raise HTTPException(status_code=404, detail="Ligue introuvable")
    return "La ligue a bien été supprimée"

def matchDuJour():
    date = datetime.today().strftime('%Y-%m-%d')

    match = supabase.table("match").select("id", "club_recevant", "club_visiteur", "date_match", "heure_match", "stade", "match_division").eq("date_match", date).execute()
    return match.data


def matchParJour(date):
    match = supabase.table("match").select("id", "club_recevant", "club_visiteur", "date_match", "heure_match", "stade", "match_division").eq("date_match", date).execute()
    return match.data

def modifierMatch(idMatch, recevant, visiteur, date, heure, division, stade, claim):
    if recevant == visiteur:
        raise HTTPException(status_code=400, detail="Un club ne peut pas jouer contre lui-même")
    #recuperer userId
    userId = claim["sub"]
    #vérifier role admin appli
    admin = supabase.table("utilisateur").select("admin").eq("id", userId).eq("admin", True).execute()
    if not admin.data:
        raise HTTPException(status_code=403, detail="Vous devez être administrateur de l'application pour modifier un match")

    #vérifie l'existance du match
    match = supabase.table("match").select("id").eq("id", idMatch).execute()
    if not match.data:
        raise HTTPException(status_code=404, detail="Le match à modifier n'éxiste pas")

    #modifier le match
    supabase.table("match").update({"club_recevant": recevant, "club_visiteur":visiteur, "date_match": date.isoformat(), "heure_match":heure.isoformat(), "match_division":division, "stade":stade}).eq("id", idMatch).execute()
    return(f"le match opposant {recevant} à {visiteur} a bien été modifié")


def faitDeJeu(matchId, equipeId, buteurId, passeurId, minute, claim):
    #vérifier l'éxistance du match
    match = supabase.table("match").select("club_recevant, club_visiteur, score_domicile, score_visiteur").eq("id", matchId).execute()
    if not match.data:
        raise HTTPException(status_code=404, detail="Match introuvable")
    match = match.data[0]

    #seul le capitaine receveur peut intéragir avec le match
    # Seul le capitaine de l'équipe recevante peut interagir
    userId = claim["sub"]
    capitaine = supabase.table("appartenirEquipe").select("idJoueur").eq("idClub", match["club_recevant"]).eq("idJoueur", userId).eq("estCapitaine", True).execute()
    if not capitaine.data:
        raise HTTPException(status_code=403, detail="Seul le capitaine de l'équipe recevante peut ajouter des faits de jeu")

    #déterminer si le but est domicil ou visiteur
    # Choisir le champ à incrémenter
    if equipeId == match["club_recevant"]:
        champ = "score_domicile"
    elif equipeId == match["club_visiteur"]:
        champ = "score_visiteur"
    else:
        raise HTTPException(status_code=400, detail="Cette équipe ne joue pas ce match")

    # Incrémenter le score
    scoreActuel = supabase.table("match").select(champ).eq("id", matchId).execute()
    print(champ)

    scoreActuel = scoreActuel.data[0][champ]
    print(scoreActuel)

    supabase.table("match").update({champ: scoreActuel + 1}).eq("id", matchId).execute()

    #ajouter l'action dans la table tempsFort
    supabase.table("tempsFort").insert({"matchId": matchId, "equipe": equipeId, "buteur": buteurId, "passeur": passeurId, "minute": minute }).execute()

    return("Le but à bien été enregistré")

def historique(clubId):
    # Avant le .or_() : un id qui n'est pas un uuid ne doit pas finir dans le filtre
    verifierUuid(clubId, "Club introuvable")
    matchs = (
        supabase.table("match")
        # CHAMPS_MATCH : même forme que prochainsMatchs (score, fini, division) pour réutiliser le front
        .select(CHAMPS_MATCH)
        .or_(f"club_recevant.eq.{clubId},club_visiteur.eq.{clubId}")
        # Historique = matchs clôturés, du plus récent au plus ancien
        .eq("fini", True)
        .order("date_match", desc=True)
        .order("heure_match", desc=True)
        .execute()
        .data
    )
    # Ajoute les noms, couleurs et logos des deux clubs
    return ajouterClubs(matchs)


