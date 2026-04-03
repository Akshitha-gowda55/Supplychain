from app.services.forecasting_service import forecast_next_week
from app.services.inventory_service import check_stockout_risk
from app.services.supplier_risk_service import get_supplier_risk
from app.services.route_recommendation_service import recommend_best_route
from app.services.kpi_service import calculate_kpis


def run_scenario(
    scenario_type: str,
    supplier_id: str = "S2",
    route_from: str = "P2",
    route_to: str = "W3",
    quantity: int = 200,
    sku_id: str = "SKU01",
    region_id: str = "RGN2",
    delay_days: int = 5,
    surge_percent: float = 25.0
):
    try:
        scenario_type = scenario_type.strip().lower()
        base_kpis = calculate_kpis()

        if scenario_type == "supplier_delay":
            supplier_result = get_supplier_risk(supplier_id)

            risk_score = float(supplier_result.get("risk_score", 50))
            severity = (
                "Critical" if risk_score >= 80
                else "High" if risk_score >= 60
                else "Medium" if risk_score >= 40
                else "Low"
            )

            service_drop = min(15, round(delay_days * 1.5, 2))
            resilience_drop = min(20, round(delay_days * 2.0, 2))

            scenario_output = {
                "scenario_name": "Supplier Delay",
                "description": f"Supplier {supplier_id} is delayed by {delay_days} days and may impact upstream supply reliability.",
                "severity": severity,
                "affected_supplier": supplier_id,
                "delay_days": delay_days,
                "supplier_risk_analysis": supplier_result,
                "impact_summary": {
                    "affected_area": "Inbound supply",
                    "business_risk": "Potential shortage of critical material and delayed plant replenishment"
                },
                "recommended_action": [
                    f"Reduce dependency on Supplier {supplier_id}",
                    "Activate alternate sourcing",
                    "Increase buffer stock for critical SKUs",
                    "Prioritize limited supply for high-value orders"
                ]
            }

            scenario_kpis = {
                **base_kpis,
                "simulated_service_level_percent": float(max(0, base_kpis["service_level_percent"] - service_drop)),
                "simulated_resilience_score": float(max(0, base_kpis["resilience_score"] - resilience_drop))
            }

        elif scenario_type == "route_block":
            route_result = recommend_best_route(route_from, route_to, quantity)

            blocked_route = "R4"
            cost_increase_factor = 1.10 if quantity <= 200 else 1.15
            co2_increase_factor = 1.04 if quantity <= 200 else 1.08
            service_drop = 4 if quantity <= 200 else 7

            scenario_output = {
                "scenario_name": "Route Block",
                "description": f"A disruption has impacted transport route {blocked_route} between {route_from} and {route_to}.",
                "severity": "High",
                "affected_route": blocked_route,
                "route_recommendation": route_result,
                "impact_summary": {
                    "affected_area": "Outbound logistics",
                    "business_risk": "Delayed customer deliveries and rerouting cost increase"
                },
                "recommended_action": [
                    "Switch to alternate routes/carriers",
                    "Prioritize critical deliveries",
                    "Rebalance loads across available transport modes",
                    "Monitor route recovery in real time"
                ]
            }

            scenario_kpis = {
                **base_kpis,
                "simulated_total_logistics_cost": float(round(base_kpis["total_logistics_cost"] * cost_increase_factor, 2)),
                "simulated_total_co2_emission": float(round(base_kpis["total_co2_emission"] * co2_increase_factor, 2)),
                "simulated_service_level_percent": float(max(0, base_kpis["service_level_percent"] - service_drop))
            }

        elif scenario_type == "demand_surge":
            forecast_result = forecast_next_week(sku_id, region_id)
            base_forecast = float(forecast_result.get("forecast_next_week", 0))
            adjusted_forecast = base_forecast * (1 + surge_percent / 100)

            stockout_result = check_stockout_risk(sku_id, adjusted_forecast)

            stockout_flag = stockout_result.get("stockout_risk", "Unknown")
            severity = "Critical" if str(stockout_flag).lower() in ["high", "critical", "yes"] else "High"

            service_drop = min(12, round(surge_percent * 0.25, 2))
            resilience_drop = min(15, round(surge_percent * 0.30, 2))

            scenario_output = {
                "scenario_name": "Demand Surge",
                "description": f"Demand in region {region_id} rises by {surge_percent}% for critical SKU {sku_id}.",
                "severity": severity,
                "affected_region": region_id,
                "affected_sku": sku_id,
                "base_forecast": float(round(base_forecast, 2)),
                "adjusted_forecast": float(round(adjusted_forecast, 2)),
                "stockout_risk_analysis": stockout_result,
                "impact_summary": {
                    "affected_area": "Demand planning and inventory",
                    "business_risk": "Potential stockout and reduced customer service levels"
                },
                "recommended_action": [
                    "Increase replenishment immediately",
                    "Rebalance inventory across nearby facilities",
                    "Raise temporary safety stock",
                    "Allocate stock to highest-priority customers"
                ]
            }

            scenario_kpis = {
                **base_kpis,
                "simulated_stockout_count": int(base_kpis["stockout_count"] + 2),
                "simulated_service_level_percent": float(max(0, base_kpis["service_level_percent"] - service_drop)),
                "simulated_resilience_score": float(max(0, base_kpis["resilience_score"] - resilience_drop))
            }

        elif scenario_type == "carrier_capacity_issue":
            service_drop = 5 if quantity <= 200 else 8
            cost_increase_factor = 1.07 if quantity <= 200 else 1.12

            scenario_output = {
                "scenario_name": "Carrier Capacity Issue",
                "description": "Available carrier capacity has reduced, affecting shipment allocation.",
                "severity": "Medium",
                "affected_area": "Transportation execution",
                "impact_summary": {
                    "affected_area": "Carrier planning",
                    "business_risk": "Potential shipment backlog and cost increase from premium transport usage"
                },
                "recommended_action": [
                    "Shift loads to secondary carriers",
                    "Prioritize urgent shipments",
                    "Consolidate low-priority shipments",
                    "Pre-book capacity for critical lanes"
                ]
            }

            scenario_kpis = {
                **base_kpis,
                "simulated_total_logistics_cost": float(round(base_kpis["total_logistics_cost"] * cost_increase_factor, 2)),
                "simulated_service_level_percent": float(max(0, base_kpis["service_level_percent"] - service_drop))
            }

        elif scenario_type == "port_closure":
            service_drop = 9
            cost_increase_factor = 1.18
            co2_increase_factor = 1.06

            scenario_output = {
                "scenario_name": "Port Closure",
                "description": "A port disruption has blocked a major logistics node.",
                "severity": "Critical",
                "affected_area": "International logistics",
                "impact_summary": {
                    "affected_area": "Ocean freight and inland rerouting",
                    "business_risk": "Severe shipment delays, rerouting cost escalation, and increased congestion risk"
                },
                "recommended_action": [
                    "Reroute through alternate inland hub",
                    "Shift critical loads to rail or air",
                    "Increase buffer inventory for affected plants",
                    "Monitor ETA changes daily"
                ]
            }

            scenario_kpis = {
                **base_kpis,
                "simulated_total_logistics_cost": float(round(base_kpis["total_logistics_cost"] * cost_increase_factor, 2)),
                "simulated_total_co2_emission": float(round(base_kpis["total_co2_emission"] * co2_increase_factor, 2)),
                "simulated_service_level_percent": float(max(0, base_kpis["service_level_percent"] - service_drop))
            }

        else:
            return {
                "message": "Invalid scenario type.",
                "valid_scenarios": [
                    "supplier_delay",
                    "route_block",
                    "demand_surge",
                    "carrier_capacity_issue",
                    "port_closure"
                ]
            }

        kpi_delta = {}
        for key, value in scenario_kpis.items():
            if key in base_kpis and isinstance(base_kpis[key], (int, float)) and isinstance(value, (int, float)):
                kpi_delta[key] = round(value - base_kpis[key], 2)

        return {
            "baseline_kpis": base_kpis,
            "scenario_analysis": scenario_output,
            "scenario_kpis": scenario_kpis,
            "kpi_delta": kpi_delta
        }

    except Exception as e:
        return {
            "error": str(e),
            "scenario_type": scenario_type
        }