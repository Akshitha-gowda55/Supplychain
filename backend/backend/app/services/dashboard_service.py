from app.services.kpi_service import calculate_kpis
from app.services.supplier_risk_service import get_supplier_risk
from app.services.forecasting_service import forecast_next_week
from app.services.inventory_service import check_stockout_risk
from app.services.route_recommendation_service import recommend_best_route


def get_dashboard_summary():
    kpis = calculate_kpis()

    forecast_result = forecast_next_week("SKU01", "RGN2")
    forecast_value = float(forecast_result.get("forecast_next_week", 0))

    stockout_result = check_stockout_risk("SKU01", forecast_value)
    supplier_result = get_supplier_risk("S2")
    route_result = recommend_best_route("W1", "RGN2", 120)

    return {
        "kpis": kpis,
        "top_forecast": forecast_result,
        "top_stockout_alert": stockout_result,
        "top_supplier_risk": supplier_result,
        "top_route_recommendation": route_result,
        "available_scenarios": [
            "supplier_delay",
            "route_block",
            "demand_surge"
        ]
    }