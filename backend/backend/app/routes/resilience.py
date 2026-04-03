from fastapi import APIRouter
from app.services.resilience_service import get_resilience_scorecard

router = APIRouter()

@router.get("/scorecard")
def resilience_scorecard():
    return get_resilience_scorecard()