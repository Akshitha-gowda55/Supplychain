def generate_explanation(module: str, target_id: str):
    module = module.strip().lower()

    if module == "supplier_risk":
        return {
            "module": module,
            "target_id": target_id,
            "title": "Supplier Risk Explanation",
            "explanation": (
                f"Supplier {target_id} is classified as higher risk because on-time delivery performance "
                f"is below target, average delays are elevated, and disruption history is worse than the network average."
            )
        }

    elif module == "route_optimization":
        return {
            "module": module,
            "target_id": target_id,
            "title": "Route Optimization Explanation",
            "explanation": (
                f"Route {target_id} was selected because it provides the best tradeoff between cost, "
                f"transit time, and disruption resilience under current logistics constraints."
            )
        }

    elif module == "demand_forecast":
        return {
            "module": module,
            "target_id": target_id,
            "title": "Demand Forecast Explanation",
            "explanation": (
                f"Forecast for {target_id} increased because recent demand trend is rising and projected "
                f"shipment requirements remain above baseline."
            )
        }

    elif module == "scenario":
        return {
            "module": module,
            "target_id": target_id,
            "title": "Scenario Impact Explanation",
            "explanation": (
                f"The simulated impact around {target_id} is driven by dependency concentration, expected delay propagation, "
                f"and service-level pressure created by the selected disruption."
            )
        }

    elif module == "inventory_rebalance":
        return {
            "module": module,
            "target_id": target_id,
            "title": "Inventory Rebalancing Explanation",
            "explanation": (
                f"Rebalancing is recommended for {target_id} because one plant is projected to fall below required stock "
                f"while another plant has transferable surplus inventory."
            )
        }

    return {
        "module": module,
        "target_id": target_id,
        "title": "Explanation",
        "explanation": "No explanation available for the requested module."
    }