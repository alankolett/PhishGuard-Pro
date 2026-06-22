import os
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"
import asyncio
from app.db.database import get_db_connection, dictfetchall, get_db_cursor
from app.api.routes.scan import router as scan_router
from app.api.routes.history import router as history_router
from app.api.routes.watchlist import router as watchlist_router

def test_db():
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                cur.execute("SELECT 1 as test")
                res = dictfetchall(cur)
                print("DB connection successful:", res)
                
                cur.execute("SELECT COUNT(*) FROM scans")
                scans = dictfetchall(cur)
                print("Scans count:", scans)
                
                cur.execute("SELECT COUNT(*) FROM watchlist")
                wl = dictfetchall(cur)
                print("Watchlist count:", wl)
    except Exception as e:
        print("DB test failed:", e)

if __name__ == '__main__':
    print("Testing imports...")
    print("Imports successful!")
    print("Testing DB connection...")
    test_db()
    print("Verification complete.")
