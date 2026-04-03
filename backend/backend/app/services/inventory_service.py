import math
import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "inventory.csv")


def get_inventory_risk():
    df = pd.read_csv(DATA_PATH)
    results = []
    z_value = 1.65

    for _, row in df.iterrows():
        current_stock = float(row["current_stock"])
        avg_daily_demand = float(row["avg_daily_demand"])
        lead_time_days = float(row["lead_time_days"])
        demand_std = float(row["demand_std"])

        lead_time_demand = avg_daily_demand * lead_time_days
        safety_stock = z_value * demand_std * math.sqrt(lead_time_days)
        reorder_point = lead_time_demand + safety_stock
        days_of_cover = current_stock / avg_daily_demand if avg_daily_demand > 0 else 0

        stockout_risk = max(
            0,
            min(
                100,
                round(((reorder_point - current_stock) / reorder_point) * 100, 2)
                if reorder_point > 0 else 0
            )
        )

        recommended_reorder_qty = max(0, round((reorder_point + avg_daily_demand * 3) - current_stock))

        results.append({
            "sku_id": row["sku_id"],
            "plant_id": row["plant_id"],
            "supplier_id": row["supplier_id"],
            "current_stock": round(current_stock, 2),
            "avg_daily_demand": round(avg_daily_demand, 2),
            "lead_time_days": round(lead_time_days, 2),
            "days_of_cover": round(days_of_cover, 2),
            "lead_time_demand": round(lead_time_demand, 2),
            "recommended_safety_stock": round(safety_stock, 2),
            "reorder_point": round(reorder_point, 2),
            "stockout_risk": stockout_risk,
            "recommended_reorder_qty": recommended_reorder_qty
        })

    return results


def check_stockout_risk(sku_id: str, forecast_demand: float):
    df = pd.read_csv(DATA_PATH)
    row = df[df["sku_id"] == sku_id]

    if row.empty:
        return {"error": f"SKU {sku_id} not found"}

    row = row.iloc[0]

    current_stock = float(row["current_stock"])
    avg_daily_demand = float(row["avg_daily_demand"])
    lead_time_days = float(row["lead_time_days"])
    demand_std = float(row["demand_std"])

    z_value = 1.65
    safety_stock = z_value * demand_std * math.sqrt(lead_time_days)
    reorder_point = (avg_daily_demand * lead_time_days) + safety_stock
    projected_stock_after_demand = current_stock - forecast_demand

    if projected_stock_after_demand <= 0:
        risk_label = "Critical"
    elif current_stock < reorder_point:
        risk_label = "High"
    elif current_stock < reorder_point * 1.2:
        risk_label = "Medium"
    else:
        risk_label = "Low"

    return {
        "sku_id": sku_id,
        "current_stock": current_stock,
        "forecast_demand": round(forecast_demand, 2),
        "projected_stock_after_demand": round(projected_stock_after_demand, 2),
        "reorder_point": round(reorder_point, 2),
        "safety_stock": round(safety_stock, 2),
        "stockout_risk": risk_label
    }