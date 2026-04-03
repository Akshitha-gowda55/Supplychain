import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
ROUTES_PATH = os.path.join(BASE_DIR, "data", "routes.csv")


def recommend_best_route(source_id: str, destination_id: str, quantity: int):
    df = pd.read_csv(ROUTES_PATH)

    if df.empty:
        return {"message": "No route data available"}

    scored_routes = []

    for _, row in df.iterrows():
        cost = float(row["route_cost"])
        transit = float(row["transit_time_days"])
        co2 = float(row["co2_emission"])
        delay = float(row["avg_delay_rate"])
        disruption = int(row["route_disruption_flag"])

        score = round(
            cost * 0.35 +
            transit * 0.25 +
            co2 * 0.20 +
            delay * 0.15 +
            disruption * 100 * 0.05,
            2
        )

        scored_routes.append({
            "route_id": row["route_id"],
            "carrier_id": row["carrier_id"],
            "carrier_name": row["carrier_name"],
            "transport_mode": row["transport_mode"],
            "transit_time_days": transit,
            "route_cost": cost,
            "co2_emission": co2,
            "avg_delay_rate": delay,
            "route_disruption_flag": bool(disruption),
            "score": score
        })

    best_route = min(scored_routes, key=lambda x: x["score"])

    return {
        "source_id": source_id,
        "destination_id": destination_id,
        "quantity": quantity,
        "recommended_route": best_route,
        "estimated_cost": best_route["route_cost"],
        "estimated_lead_time": best_route["transit_time_days"],
        "co2_estimate": best_route["co2_emission"],
        "recommended_action": f"Use route {best_route['route_id']} via {best_route['carrier_name']} for the best balance of cost, lead time, and disruption risk."
    }