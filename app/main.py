import os
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import scan, domain, history, feed, watchlist

app = FastAPI(title="PhishGuard Pro Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan.router, prefix="/api/scan", tags=["Scan"])
app.include_router(domain.router, prefix="/api/domain", tags=["Domain"])
app.include_router(history.router, prefix="/api/scans", tags=["History"])
app.include_router(feed.router, prefix="/api/feed", tags=["Feed"])
app.include_router(watchlist.router, prefix="/api/watchlist", tags=["Watchlist"])

@app.get("/")
def read_root():
    return {"message": "Welcome to PhishGuard Pro API"}
