from fastapi import APIRouter, Query
from app.services.explain_service import generate_explanation

router = APIRouter()

@router.get("/")
def explain(
    module: str = Query(..., description="supplier_risk, route_optimization, demand_forecast, scenario, inventory_rebalance"),
    target_id: str = Query(..., description="entity id like S2, SKU-101, R3"),
):
    return generate_explanation(module, target_id)