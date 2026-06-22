from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
# removed supabase import

security = HTTPBearer()

async def get_current_user():
    # Bypass auth for local development/testing since frontend has no login
    return None
