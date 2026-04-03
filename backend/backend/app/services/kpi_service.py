import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"


def load_shipments_data() -> pd.DataFrame:
    file_path = DATA_DIR / "shipments.csv"
    return pd.read_csv(file_path)


def load_routes_data() -> pd.DataFrame:
    file_path = DATA_DIR / "routes.csv"
    return pd.read_csv(file_path)


def load_inventory_data() -> pd.DataFrame:
    file_path = DATA_DIR / "inventory.csv"
    return pd.read_csv(file_path)


def calculate_kpis():
    shipments_df = load_shipments_data()
    routes_df = load_routes_data()
    inventory_df = load_inventory_data()

    total_shipments = int(len(shipments_df))
    delayed_shipments = int(shipments_df["delayed_flag"].sum())
    on_time_shipments = int(total_shipments - delayed_shipments)

    on_time_delivery_rate = round(
        (on_time_shipments / total_shipments) * 100, 2
    ) if total_shipments > 0 else 0.0

    avg_delay_days = round(float(shipments_df["delay_days"].mean()), 2) if total_shipments > 0 else 0.0

    merged = shipments_df.merge(
        routes_df[["route_id", "route_cost", "co2_emission"]],
        on="route_id",
        how="left"
    )

    merged["shipment_cost"] = merged["route_cost"].fillna(0)
    merged["shipment_co2"] = merged["co2_emission"].fillna(0)

    total_logistics_cost = round(float(merged["shipment_cost"].sum()), 2)
    total_co2 = round(float(merged["shipment_co2"].sum()), 2)

    stockout_count = int(
        (inventory_df["current_stock"] < inventory_df["reorder_point"]).sum()
    )

    service_level = round(
        ((total_shipments - delayed_shipments) / total_shipments) * 100, 2
    ) if total_shipments > 0 else 0.0

    resilience_score = round(
        float(max(0, 100 - (delayed_shipments * 5) - (stockout_count * 7))),
        2
    )

    return {
        "total_shipments": total_shipments,
        "delayed_shipments": delayed_shipments,
        "on_time_delivery_rate_percent": float(on_time_delivery_rate),
        "average_delay_days": float(avg_delay_days),
        "total_logistics_cost": float(total_logistics_cost),
        "total_co2_emission": float(total_co2),
        "stockout_count": stockout_count,
        "service_level_percent": float(service_level),
        "resilience_score": float(resilience_score)
    }