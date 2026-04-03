from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.services.route_service import optimize_route

router = APIRouter()


@router.get("/route")
def optimize_route_api(
    source_id: str = Query(..., description="Source warehouse ID"),
    destination_id: str = Query(..., description="Destination region or node ID"),
    quantity: float = Query(..., description="Shipment quantity"),
):
    try:
        return optimize_route(source_id, destination_id, quantity)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))