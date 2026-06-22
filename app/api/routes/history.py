from fastapi import APIRouter, Depends, HTTPException, Response
from typing import List, Optional
from app.models.schemas import ScanResult
from app.core.security import get_current_user
from app.db.database import get_db_connection, dictfetchall, dictfetchone, get_db_cursor
from app.services.report_generator import generate_pdf_report
import asyncio

router = APIRouter()

@router.get("/history", response_model=List[ScanResult])
async def get_scan_history(
    limit: int = 20, 
    offset: int = 0, 
    user_id: str = Depends(get_current_user)
):
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                if user_id:
                    cur.execute("SELECT * FROM scans WHERE user_id = %s ORDER BY created_at DESC LIMIT %s OFFSET %s", (user_id, limit, offset))
                else:
                    cur.execute("SELECT * FROM scans ORDER BY created_at DESC LIMIT %s OFFSET %s", (limit, offset))
                records = dictfetchall(cur)
        
        # Format for pydantic
        for record in records:
            if 'created_at' in record and record['created_at']:
                record['timestamp'] = record['created_at'].isoformat()
                
        return [ScanResult(**record) for record in records]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/{scan_id}/report")
async def get_scan_report(scan_id: str, user_id: str = Depends(get_current_user)):
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                if user_id:
                    cur.execute("SELECT * FROM scans WHERE id = %s AND user_id = %s", (scan_id, user_id))
                else:
                    cur.execute("SELECT * FROM scans WHERE id = %s", (scan_id,))
                scan_data = dictfetchone(cur)
                
        if not scan_data:
            raise HTTPException(status_code=404, detail="Scan not found")
            
        loop = asyncio.get_event_loop()
        pdf_bytes = await loop.run_in_executor(None, generate_pdf_report, scan_data)
        
        return Response(content=pdf_bytes, media_type="application/pdf", headers={"Content-Disposition": f"attachment; filename=report_{scan_id}.pdf"})
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating report: {str(e)}")

