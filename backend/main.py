from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth_routes import router as auth_router
from routes.ticket_routes import router as ticket_router
from routes.team_routes import router as team_router
from routes.dashboard_routes import router as dashboard_router

app = FastAPI(
    title="ResolveAI API",
    description="Intelligent Complaint Triage System — Multi-Tenant Backend",
    version="2.0.0",
)

# CORS — allow frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(ticket_router)
app.include_router(team_router)
app.include_router(dashboard_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "ResolveAI API v2"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
