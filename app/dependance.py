# app/dependances.py
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.database import get_supabase, supabase

securite = HTTPBearer()

def utilisateur_courant(cred: HTTPAuthorizationCredentials = Depends(securite)):
    try:
        res = get_supabase().auth.get_claims(cred.credentials)
    except Exception:
        raise HTTPException(status_code=401, detail="Token invalide")

    if not res:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")

    claims = res["claims"] if isinstance(res, dict) and "claims" in res else res
    return claims

# À utiliser à la place de utilisateur_courant sur les routes réservées aux admins de l'application :
#   def maRoute(claims=Depends(admin_application)): ...
# FastAPI vérifie d'abord le token (utilisateur_courant), puis le rôle admin.
def admin_application(claims=Depends(utilisateur_courant)):
    admin = supabase.table("utilisateur").select("id").eq("id", claims["sub"]).eq("admin", True).execute()
    if not admin.data:
        raise HTTPException(status_code=403, detail="Action réservée aux administrateurs de l'application")
    return claims
