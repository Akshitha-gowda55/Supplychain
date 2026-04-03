import pandas as pd
import os
import math

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")


def get_inventory_rebalancing():
    inventory_path = os.path.join(DATA_DIR, "inventory.csv")
    forecast_path = os.path.join(DATA_DIR, "demand_forecast.csv")

    inventory = pd.read_csv(inventory_path)
    forecast = pd.read_csv(forecast_path)

    required_inventory_cols = {
        "sku_id", "plant_id", "current_stock", "avg_daily_demand",
        "lead_time_days", "demand_std", "supplier_id"
    }
    required_forecast_cols = {
        "sku_id", "forecast_next_7_days", "forecast_next_30_days", "trend", "confidence"
    }

    if not required_inventory_cols.issubset(inventory.columns):
        return {
            "error": "inventory.csv must contain sku_id, plant_id, current_stock, avg_daily_demand, lead_time_days, demand_std, supplier_id"
        }

    if not required_forecast_cols.issubset(forecast.columns):
        return {
            "error": "demand_forecast.csv must contain sku_id, forecast_next_7_days, forecast_next_30_days, trend, confidence"
        }

    merged = pd.merge(inventory, forecast, on="sku_id", how="left")

    if merged.empty:
        return {
            "recommendations": [],
            "total_actions": 0
        }

    # Estimated demand during lead time
    merged["lead_time_demand"] = merged["avg_daily_demand"] * merged["lead_time_days"]

    # Simple safety stock approximation
    merged["safety_stock"] = (1.65 * merged["demand_std"] * (merged["lead_time_days"] ** 0.5)).round()

    # Reorder need threshold
    merged["required_stock"] = merged["lead_time_demand"] + merged["safety_stock"]

    # Gap vs required stock
    merged["stock_gap"] = merged["current_stock"] - merged["required_stock"]

    # Days of cover
    merged["days_of_cover"] = merged.apply(
        lambda row: round(row["current_stock"] / row["avg_daily_demand"], 2) if row["avg_daily_demand"] > 0 else 999,
        axis=1
    )

    recommendations = []

    for sku in merged["sku_id"].unique():
        sku_rows = merged[merged["sku_id"] == sku].copy()

        shortage_rows = sku_rows[sku_rows["stock_gap"] < 0].sort_values("stock_gap")
        excess_rows = sku_rows[sku_rows["stock_gap"] > 50].sort_values("stock_gap", ascending=False)

        if shortage_rows.empty or excess_rows.empty:
            continue

        for shortage_idx, shortage_row in shortage_rows.iterrows():
            shortage_qty = abs(shortage_row["stock_gap"])

            for excess_idx, excess_row in excess_rows.iterrows():
                excess_qty = excess_row["stock_gap"]

                if excess_qty <= 0:
                    continue

                transfer_qty = min(shortage_qty, excess_qty)

                if transfer_qty <= 0:
                    continue

                recommendations.append({
                    "sku_id": sku,
                    "move_from": excess_row["plant_id"],
                    "move_to": shortage_row["plant_id"],
                    "quantity_to_transfer": int(round(transfer_qty)),
                    "reason": (
                        f"Prevent projected shortage at {shortage_row['plant_id']} "
                        f"(days of cover: {shortage_row['days_of_cover']}) using excess stock from {excess_row['plant_id']}"
                    ),
                    "explanation": (
                        f"{shortage_row['plant_id']} has stock below required lead-time demand plus safety stock, "
                        f"while {excess_row['plant_id']} has transferable surplus inventory."
                    ),
                    "priority": (
                        "High" if shortage_row["days_of_cover"] <= shortage_row["lead_time_days"]
                        else "Medium"
                    )
                })

                shortage_qty -= transfer_qty
                excess_rows.at[excess_idx, "stock_gap"] -= transfer_qty

                if shortage_qty <= 0:
                    break

    return {
        "recommendations": recommendations,
        "total_actions": len(recommendations),
        "logic_used": "Plant-level inventory balancing using required stock = lead time demand + safety stock"
    }