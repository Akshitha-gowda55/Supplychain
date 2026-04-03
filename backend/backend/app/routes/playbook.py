from fastapi import APIRouter, Query
from app.services.playbook_service import generate_playbook

router = APIRouter()

@router.get("/")
def get_playbook(
    disruption_type: str = Query(..., description="supplier_delay, port_closure, demand_surge, carrier_capacity_issue, route_block")
):
    return generate_playbook(disruption_type)