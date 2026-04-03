import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")


def get_resilience_scorecard():
    supplier_path = os.path.join(DATA_DIR, "supplier_risk.csv")
    routes_path = os.path.join(DATA_DIR, "routes.csv")
    shipments_path = os.path.join(DATA_DIR, "shipments.csv")

    supplier_risk = pd.read_csv(supplier_path)
    routes = pd.read_csv(routes_path)
    shipments = pd.read_csv(shipments_path)

    high_risk_suppliers = 0
    disrupted_routes = 0
    delayed_shipments = 0

    if "risk_level" in supplier_risk.columns:
        high_risk_suppliers = supplier_risk[
            supplier_risk["risk_level"].astype(str).str.lower() == "high"
        ].shape[0]
    elif "risk_score" in supplier_risk.columns:
        high_risk_suppliers = supplier_risk[supplier_risk["risk_score"] >= 70].shape[0]

    if "route_disruption_flag" in routes.columns:
        disrupted_routes = routes[routes["route_disruption_flag"] == 1].shape[0]

    if "delay_days" in shipments.columns:
        delayed_shipments = shipments[shipments["delay_days"] > 3].shape[0]
    elif "status" in shipments.columns:
        delayed_shipments = shipments[
            shipments["status"].astype(str).str.lower().str.contains("delay")
        ].shape[0]

    resilience_score = max(
        0,
        100 - (high_risk_suppliers * 8 + disrupted_routes * 6 + delayed_shipments * 2)
    )

    status = (
        "Green" if resilience_score >= 80
        else "Yellow" if resilience_score >= 60
        else "Red"
    )

    return {
        "network_resilience_score": int(resilience_score),
        "status": status,
        "risk_summary": {
            "high_risk_suppliers": int(high_risk_suppliers),
            "disrupted_routes": int(disrupted_routes),
            "delayed_shipments": int(delayed_shipments),
        }
    }