from fastapi import APIRouter
from app.services.recommendation_service import get_inventory_rebalancing

router = APIRouter()

@router.get("/inventory-rebalance")
def inventory_rebalance():
    return get_inventory_rebalancing()