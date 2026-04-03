from fastapi import APIRouter, Query
from app.services.supplier_risk_service import get_supplier_risk

router = APIRouter()

@router.get("/risk")
def supplier_risk(
    supplier_id: str = Query(..., description="Supplier ID, e.g. S2")
):
    return get_supplier_risk(supplier_id)