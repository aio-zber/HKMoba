from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth, rooms, tasks, inspections, maintenance, notifications

app = FastAPI(
    title="HKMoba API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,          prefix="/v1/auth",          tags=["auth"])
app.include_router(tasks.router,         prefix="/v1/tasks",         tags=["tasks"])
app.include_router(rooms.router,         prefix="/v1/rooms",         tags=["rooms"])
app.include_router(inspections.router,   prefix="/v1/inspections",   tags=["inspections"])
app.include_router(maintenance.router,   prefix="/v1/maintenance",   tags=["maintenance"])
app.include_router(notifications.router, prefix="/v1/notifications", tags=["notifications"])


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok"}
