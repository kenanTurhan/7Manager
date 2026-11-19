import os
import httpx
from supabase import create_client, Client, ClientOptions
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_SECRET")
def get_supabase() -> Client:
  # FastAPI exécute les routes "def" dans plusieurs threads en parallèle, et le client
  # global `supabase` est partagé entre eux. Par défaut il parle en HTTP/2, qui n'est pas
  # thread-safe : des requêtes simultanées échouent au hasard. En HTTP/1.1, httpx gère
  # un pool de connexions thread-safe.
  return create_client(url, key, options=ClientOptions(httpx_client=httpx.Client(http2=False)))

supabase = get_supabase()