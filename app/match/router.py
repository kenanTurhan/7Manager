from fastapi import APIRouter, HTTPException, Depends
from app.match import services as service
import app.match.models as modeles
from app.dependance import utilisateur_courant, admin_application
from app.core.database import supabase, get_supabase


router = APIRouter(prefix= "/match", tags=["match"])

@router.post("/creerMatch")
def creerMatch(match: modeles.preMatch, claim=Depends(utilisateur_courant)):
    return service.creerMatch(match.recevant, match.visiteur, match.date, match.heure, match.division, match.stade, claim)

# Les prochains matchs d'un club (aujourd'hui et après), réservé aux membres du club
@router.get("/prochainsMatchs")
def prochainsMatchs(idEquipe: str, claim=Depends(utilisateur_courant)):
    return service.prochainsMatchsClub(idEquipe, claim)

# Le détail d'un match, avec ses buts
@router.get("/detail")
def detailMatch(idMatch: str, claim=Depends(utilisateur_courant)):
    return service.detailMatch(idMatch, claim)

# Toutes les divisions (id + nom), pour le menu déroulant du formulaire de match
@router.get("/divisions")
def listeDivisions(claim=Depends(utilisateur_courant)):
    return service.listeDivisions()

@router.get("/match")
def matchDuJours():
    return service.matchDuJour()

@router.get("/matchParJour")
def matchParJours(date: str):
    return service.matchParJour(date)

@router.patch("/match")
def modifierMatch(idMatch:str, match: modeles.preMatch, claim=Depends(utilisateur_courant)):
    return service.modifierMatch(idMatch, match.recevant, match.visiteur, match.date, match.heure, match.division, match.stade, claim)

@router.patch("/faitDeJeu")
def faitDeJeu(matchId: str, faitDeJeu :  modeles.faitDeJeu, claim = Depends(utilisateur_courant)):
    return service.faitDeJeu(matchId, faitDeJeu.autheurEquipe, faitDeJeu.buteurJoueur, faitDeJeu.passeurJoueur, faitDeJeu.minute, claim)

@router.get("/historique")
def historique (clubId: str):
    return service.historique(clubId)


# --- Administration de l'application (admin_application vérifie le rôle) ---

@router.get("/nonTermines")
def matchsNonTermines(claim=Depends(admin_application)):
    return service.matchsNonTermines()

@router.get("/joueursDuMatch")
def joueursDuMatch(idMatch: str, claim=Depends(admin_application)):
    return service.joueursDuMatch(idMatch)

@router.patch("/cloturer")
def cloturerMatch(idMatch: str, resultat: modeles.resultatMatch, claim=Depends(admin_application)):
    return service.cloturerMatch(idMatch, resultat)

@router.delete("/match")
def supprimerMatch(idMatch: str, claim=Depends(admin_application)):
    return service.supprimerMatch(idMatch)

@router.post("/divisions")
def creerDivision(division: modeles.division, claim=Depends(admin_application)):
    return service.creerDivision(division.nom)

@router.delete("/divisions")
def supprimerDivision(idDivision: str, claim=Depends(admin_application)):
    return service.supprimerDivision(idDivision)

