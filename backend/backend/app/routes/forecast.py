from fastapi import APIRouter, Query
from app.services.forecasting_service import forecast_next_week

router = APIRouter()


@router.get("/")
def get_forecast(
    sku_id: str = Query(..., description="SKU ID, e.g. SKU01"),
    region_id: str = Query(..., description="Region ID, e.g. RGN2")
):
    return forecast_next_week(sku_id, region_id)