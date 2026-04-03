# backend/app/routes/shipments.py

from fastapi import APIRouter

router = APIRouter()

@router.get("/shipments")
async def get_shipments():
    return [
        {"id": 1, "status": "in_transit"},
        {"id": 2, "status": "delayed"},
    ]