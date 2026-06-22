from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.schemas import WatchlistItem, WatchlistRequest
from app.core.security import get_current_user
from app.db.database import get_db_connection, dictfetchall, dictfetchone, get_db_cursor

router = APIRouter()

@router.get("", response_model=List[WatchlistItem])
async def get_watchlist(user_id: str = Depends(get_current_user)):
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                if user_id:
                    cur.execute("SELECT * FROM watchlist WHERE user_id = %s ORDER BY added_at DESC", (user_id,))
                else:
                    cur.execute("SELECT * FROM watchlist ORDER BY added_at DESC")
                records = dictfetchall(cur)
        return [WatchlistItem(**record) for record in records]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.post("", response_model=WatchlistItem)
async def add_to_watchlist(request: WatchlistRequest, user_id: str = Depends(get_current_user)):
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                cur.execute(
                    "INSERT INTO watchlist (user_id, domain) VALUES (%s, %s) RETURNING *",
                    (user_id, request.domain)
                )
                record = dictfetchone(cur)
                
        if not record:
            raise Exception("Failed to insert record")
        return WatchlistItem(**record)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

