from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from datetime import time


class preMatch(BaseModel):
    recevant:str
    visiteur: str
    date:datetime
    heure:time
    division:str
    stade:str

class faitDeJeu(BaseModel):
    autheurEquipe:str
    buteurJoueur: str
    passeurJoueur: str
    minute: int


class division(BaseModel):
    nom: str


# --- Clôture d'un match par un admin ---

class butSaisi(BaseModel):
    equipe: str                     # id du club qui marque
    buteur: str                     # id du joueur
    passeur: Optional[str] = None   # pas toujours de passeur
    minute: int = Field(ge=0, le=130)

class resultatMatch(BaseModel):
    # Field(ge=0) : Pydantic refuse tout seul un score négatif (erreur 422), sans if à écrire
    scoreDomicile: int = Field(ge=0)
    scoreVisiteur: int = Field(ge=0)
    buts: list[butSaisi] = []
