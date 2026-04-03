from fastapi import APIRouter, Query
from app.services.forecasting_service import forecast_next_week
from app.services.inventory_service import check_stockout_risk

router = APIRouter()


@router.get("/stockout")
def get_stockout_risk(
    sku_id: str = Query(..., description="SKU ID, e.g. SKU01"),
    region_id: str = Query(..., description="Region ID, e.g. RGN2")
):
    forecast_result = forecast_next_week(sku_id, region_id)
    forecast_value = forecast_result.get("forecast_next_week", 0)

    inventory_result = check_stockout_risk(sku_id, forecast_value)

    return {
        "forecast": forecast_result,
        "inventory_risk": inventory_result
    }