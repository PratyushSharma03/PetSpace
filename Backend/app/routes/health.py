# Backend/app/routes/health.py
from fastapi import APIRouter

router = APIRouter()

@router.get("/health", tags=["Health Check"])
async def health_check():
    """Endpoint to check if the API is running."""
    return {"status": "ok"}