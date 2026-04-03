from pydantic import BaseModel
from fastapi import APIRouter, Query
from app.services.scenario_service import run_scenario

router = APIRouter()


class ScenarioRequest(BaseModel):
    scenario_type: str
    supplier_id: str = "S2"
    route_from: str = "P2"
    route_to: str = "W3"
    quantity: int = 200
    sku_id: str = "SKU01"
    region_id: str = "RGN2"
    delay_days: int = 5
    surge_percent: float = 25.0


@router.post("/run")
def run_scenario_post(payload: ScenarioRequest):
    return run_scenario(
        scenario_type=payload.scenario_type,
        supplier_id=payload.supplier_id,
        route_from=payload.route_from,
        route_to=payload.route_to,
        quantity=payload.quantity,
        sku_id=payload.sku_id,
        region_id=payload.region_id,
        delay_days=payload.delay_days,
        surge_percent=payload.surge_percent,
    )


@router.get("/run")
def run_scenario_get(
    scenario_type: str = Query(..., description="supplier_delay, route_block, demand_surge, carrier_capacity_issue, port_closure"),
    supplier_id: str = Query("S2"),
    route_from: str = Query("P2"),
    route_to: str = Query("W3"),
    quantity: int = Query(200),
    sku_id: str = Query("SKU01"),
    region_id: str = Query("RGN2"),
    delay_days: int = Query(5),
    surge_percent: float = Query(25.0),
):
    return run_scenario(
        scenario_type=scenario_type,
        supplier_id=supplier_id,
        route_from=route_from,
        route_to=route_to,
        quantity=quantity,
        sku_id=sku_id,
        region_id=region_id,
        delay_days=delay_days,
        surge_percent=surge_percent,
    )