import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"


def load_demand_data() -> pd.DataFrame:
    file_path = DATA_DIR / "demand_history.csv"
    df = pd.read_csv(file_path)
    df["date"] = pd.to_datetime(df["date"])
    return df


def forecast_next_week(sku_id: str, region_id: str):
    df = load_demand_data()

    filtered = df[(df["sku_id"] == sku_id) & (df["region_id"] == region_id)].copy()

    if filtered.empty:
        return {
            "sku_id": sku_id,
            "region_id": region_id,
            "historical_points": 0,
            "forecast_next_week": 0,
            "message": "No historical demand found for this SKU and region."
        }

    filtered = filtered.sort_values("date")

    recent_demand = filtered["demand_qty"].tail(4)
    forecast_value = round(recent_demand.mean(), 2)

    history = filtered[["date", "demand_qty"]].copy()
    history["date"] = history["date"].dt.strftime("%Y-%m-%d")

    return {
        "sku_id": sku_id,
        "region_id": region_id,
        "historical_points": len(filtered),
        "forecast_next_week": forecast_value,
        "history": history.to_dict(orient="records")
    }