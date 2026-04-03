import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
SUPPLIER_PATH = os.path.join(BASE_DIR, "data", "supplier_risk.csv")


def get_supplier_risk(supplier_id: str):
    df = pd.read_csv(SUPPLIER_PATH)

    supplier_id = supplier_id.strip()
    row = df[df["supplier_id"] == supplier_id]

    if row.empty:
        return {
            "message": f"Supplier {supplier_id} not found"
        }

    row = row.iloc[0]

    reliability_score = float(row["on_time_delivery"])
    lead_time_score = max(0, 100 - float(row["avg_delay_days"]) * 10)
    cost_score = max(0, 100 - float(row["defect_rate"]) * 10)

    risk_score = round(
        (100 - reliability_score) * 0.4 +
        float(row["avg_delay_days"]) * 8 +
        float(row["defect_rate"]) * 5 +
        (100 - float(row["capacity_reliability"])) * 0.2 +
        float(row["disruption_history"]) * 5,
        2
    )

    if risk_score >= 70:
        risk_level = "High"
        recommendation = "Reduce dependency, activate backup supplier, and increase safety stock."
    elif risk_score >= 40:
        risk_level = "Medium"
        recommendation = "Monitor supplier closely and prepare alternate sourcing."
    else:
        risk_level = "Low"
        recommendation = "Supplier performance is stable. Continue routine monitoring."

    return {
        "supplier_id": supplier_id,
        "risk_level": risk_level,
        "risk_score": risk_score,
        "reliability_score": round(reliability_score, 2),
        "cost_score": round(cost_score, 2),
        "lead_time_score": round(lead_time_score, 2),
        "recommended_action": recommendation
    }