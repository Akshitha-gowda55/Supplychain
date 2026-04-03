from __future__ import annotations

import re
from pathlib import Path

import numpy as np
import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[2]  # backend/
DATA_DIR = BASE_DIR / "app" / "data"
RAW_DIR = DATA_DIR / "raw"
CLEANED_DIR = DATA_DIR / "cleaned"

RAW_FILES = {
    "retail_data.csv": {
        "output": "demand_forecast_clean.csv",
        "type": "forecast",
    },
    "retail_store_inventory.csv": {
        "output": "inventory_clean.csv",
        "type": "inventory",
    },
    "inventory_demand_stockout_risk.csv": {
        "output": "stockout_risk_clean.csv",
        "type": "stockout",
    },
    "supply_chain_order_fulfillment_delay_risk.csv": {
        "output": "delay_risk_clean.csv",
        "type": "delay",
    },
    "incom2024_delay_example_dataset.csv": {
        "output": "shipment_status_clean.csv",
        "type": "shipment",
    },
    "order_large.csv": {
        "output": "route_orders_clean.csv",
        "type": "routing_orders",
    },
    "distance.csv": {
        "output": "route_distance_clean.csv",
        "type": "routing_distance",
    },
}


def ensure_dirs() -> None:
    CLEANED_DIR.mkdir(parents=True, exist_ok=True)


def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [
        re.sub(r"_+", "_", re.sub(r"[^a-z0-9]+", "_", str(col).strip().lower())).strip("_")
        for col in df.columns
    ]
    return df


def drop_empty_and_duplicate_data(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df = df.dropna(axis=1, how="all")
    df = df.loc[:, ~df.columns.duplicated()]
    df = df.drop_duplicates()
    return df


def drop_sparse_columns(df: pd.DataFrame, keep_cols: list[str] | None = None) -> pd.DataFrame:
    df = df.copy()
    keep_cols = set(keep_cols or [])
    threshold = len(df) * 0.5
    drop_cols = [
        col for col in df.columns
        if col not in keep_cols and df[col].notna().sum() < threshold
    ]
    return df.drop(columns=drop_cols, errors="ignore")


def fill_missing(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = [col for col in df.columns if col not in numeric_cols]

    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")
        if df[col].notna().any():
            df[col] = df[col].fillna(df[col].median())

    for col in categorical_cols:
        if pd.api.types.is_datetime64_any_dtype(df[col]):
            continue
        df[col] = df[col].fillna("Unknown")

    return df


def yes_no_to_binary(series: pd.Series) -> pd.Series:
    mapping = {
        "yes": 1, "no": 0,
        "true": 1, "false": 0,
        "y": 1, "n": 0,
        "1": 1, "0": 0,
    }
    mapped = series.astype(str).str.strip().str.lower().map(mapping)
    return mapped.where(mapped.notna(), series)


def parse_possible_dates(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for col in df.columns:
        if "date" in col or col == "week":
            converted = pd.to_datetime(df[col], errors="coerce")
            if converted.notna().sum() > 0:
                df[col] = converted
    return df


def keep_only(df: pd.DataFrame, columns: list[str]) -> pd.DataFrame:
    available = [col for col in columns if col in df.columns]
    return df[available].copy()


def clean_forecast(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = parse_possible_dates(df)

    keep_cols = [
        "week",
        "store_id",
        "sku_id",
        "total_price",
        "base_price",
        "is_featured_sku",
        "is_display_sku",
        "units_sold",
    ]
    df = keep_only(df, keep_cols)

    for col in ["total_price", "base_price", "units_sold"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    for col in ["is_featured_sku", "is_display_sku"]:
        if col in df.columns:
            df[col] = yes_no_to_binary(df[col])

    if {"base_price", "total_price"}.issubset(df.columns):
        df["discount"] = df["base_price"] - df["total_price"]

    df = fill_missing(df)

    for col in ["total_price", "base_price", "units_sold"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    return df


def clean_inventory(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = parse_possible_dates(df)

    keep_cols = [
        "date",
        "store_id",
        "product_id",
        "category",
        "region",
        "inventory_level",
        "units_sold",
        "units_ordered",
        "demand_forecast",
        "price",
        "discount",
        "weather_condition",
        "holiday_promotion",
        "competitor_pricing",
        "seasonality",
    ]
    df = keep_only(df, keep_cols)

    numeric_cols = [
        "inventory_level",
        "units_sold",
        "units_ordered",
        "demand_forecast",
        "price",
        "discount",
        "competitor_pricing",
    ]
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    if {"inventory_level", "demand_forecast"}.issubset(df.columns):
        df["stock_gap"] = df["inventory_level"] - df["demand_forecast"]
        df["stockout_flag"] = (df["inventory_level"] < df["demand_forecast"]).astype(int)

    df = fill_missing(df)

    for col in ["inventory_level", "units_sold", "units_ordered", "demand_forecast", "price"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    return df


def clean_stockout(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = parse_possible_dates(df)

    keep_cols = [
        "date",
        "warehouse_id",
        "product_id",
        "current_stock",
        "daily_demand",
        "lead_time_days",
        "supplier_reliability_score",
        "promotion_active",
        "weather_impact_score",
        "stockout_risk",
    ]
    df = keep_only(df, keep_cols)

    for col in [
        "current_stock",
        "daily_demand",
        "lead_time_days",
        "supplier_reliability_score",
        "weather_impact_score",
    ]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    if "promotion_active" in df.columns:
        df["promotion_active"] = yes_no_to_binary(df["promotion_active"])

    if "stockout_risk" in df.columns:
        df["stockout_risk"] = yes_no_to_binary(df["stockout_risk"])

    if {"current_stock", "daily_demand"}.issubset(df.columns):
        safe_demand = df["daily_demand"].replace(0, np.nan)
        df["days_of_cover"] = df["current_stock"] / safe_demand
        df["days_of_cover"] = df["days_of_cover"].replace([np.inf, -np.inf], np.nan)

    df = fill_missing(df)

    for col in ["current_stock", "daily_demand", "lead_time_days"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    return df


def clean_delay(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = parse_possible_dates(df)

    keep_cols = [
        "order_id",
        "order_date",
        "supplier_id",
        "warehouse_id",
        "order_quantity",
        "shipping_distance_km",
        "shipping_method",
        "supplier_reliability_score",
        "warehouse_inventory_level",
        "weather_condition",
        "traffic_level",
        "processing_time_days",
        "priority_level",
        "delayed",
    ]
    df = keep_only(df, keep_cols)

    for col in [
        "order_quantity",
        "shipping_distance_km",
        "supplier_reliability_score",
        "warehouse_inventory_level",
        "processing_time_days",
    ]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    if "delayed" in df.columns:
        df["delayed"] = yes_no_to_binary(df["delayed"])

    if {"order_quantity", "warehouse_inventory_level"}.issubset(df.columns):
        safe_inventory = df["warehouse_inventory_level"].replace(0, np.nan)
        df["fulfillment_pressure"] = df["order_quantity"] / safe_inventory
        df["fulfillment_pressure"] = df["fulfillment_pressure"].replace([np.inf, -np.inf], np.nan)

    df = fill_missing(df)

    for col in ["order_quantity", "shipping_distance_km", "warehouse_inventory_level", "processing_time_days"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    return df


def clean_shipment(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = parse_possible_dates(df)

    keep_cols = [
        "payment_type",
        "profit_per_order",
        "sales_per_customer",
        "category_id",
        "category_name",
        "customer_city",
        "customer_country",
        "customer_id",
        "customer_segment",
        "customer_state",
        "customer_zipcode",
        "department_id",
        "department_name",
        "latitude",
        "longitude",
        "market",
        "order_city",
        "order_country",
        "order_customer_id",
        "order_date",
        "order_id",
        "order_item_cardprod_id",
        "order_item_discount",
        "order_item_discount_rate",
        "order_item_id",
        "order_item_product_price",
        "order_item_profit_ratio",
        "order_item_quantity",
        "sales",
        "order_item_total_amount",
        "order_profit_per_order",
        "order_region",
        "order_state",
        "order_status",
        "product_card_id",
        "product_category_id",
        "product_name",
        "product_price",
        "shipping_date",
        "shipping_mode",
        "label",
    ]

    df = keep_only(df, keep_cols)

    numeric_cols = [
        "profit_per_order",
        "sales_per_customer",
        "category_id",
        "customer_id",
        "customer_zipcode",
        "department_id",
        "latitude",
        "longitude",
        "order_customer_id",
        "order_id",
        "order_item_cardprod_id",
        "order_item_discount",
        "order_item_discount_rate",
        "order_item_id",
        "order_item_product_price",
        "order_item_profit_ratio",
        "order_item_quantity",
        "sales",
        "order_item_total_amount",
        "order_profit_per_order",
        "product_card_id",
        "product_category_id",
        "product_price",
        "label",
    ]

    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    if {"order_date", "shipping_date"}.issubset(df.columns):
        order_dt = pd.to_datetime(df["order_date"], errors="coerce", utc=True)
        ship_dt = pd.to_datetime(df["shipping_date"], errors="coerce", utc=True)
        df["shipping_delay_days"] = (ship_dt - order_dt).dt.total_seconds() / (24 * 3600)

    df = fill_missing(df)

    for col in ["order_item_quantity", "product_price", "sales", "order_item_total_amount"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    if "label" in df.columns:
        df = df[df["label"].notna()]

    return df

def clean_routing_orders(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)

    keep_cols = [
        "source",
        "destination",
        "available_time",
        "deadline",
        "danger_type",
        "area",
        "weight",
    ]
    df = keep_only(df, keep_cols)

    for col in ["available_time", "deadline", "weight"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    if {"available_time", "deadline"}.issubset(df.columns):
        df["time_slack_hours"] = df["deadline"] - df["available_time"]
        df["priority_route"] = (df["time_slack_hours"] < 24).astype(int)

    df = fill_missing(df)

    for col in ["available_time", "deadline", "weight"]:
        if col in df.columns:
            df = df[df[col] >= 0]

    return df


def clean_routing_distance(df: pd.DataFrame) -> pd.DataFrame:
    df = normalize_columns(df)
    df = drop_empty_and_duplicate_data(df)
    df = drop_sparse_columns(df)
    return df


def process_one_file(file_name: str, meta: dict[str, str]) -> None:
    file_path = RAW_DIR / file_name
    if not file_path.exists():
        print(f"[SKIP] Missing file: {file_path}")
        return

    df = pd.read_csv(file_path)

    if meta["type"] == "forecast":
        cleaned = clean_forecast(df)
    elif meta["type"] == "inventory":
        cleaned = clean_inventory(df)
    elif meta["type"] == "stockout":
        cleaned = clean_stockout(df)
    elif meta["type"] == "delay":
        cleaned = clean_delay(df)
    elif meta["type"] == "shipment":
        cleaned = clean_shipment(df)
    elif meta["type"] == "routing_orders":
        cleaned = clean_routing_orders(df)
    elif meta["type"] == "routing_distance":
        cleaned = clean_routing_distance(df)
    else:
        print(f"[SKIP] Unknown dataset type for {file_name}")
        return

    output_path = CLEANED_DIR / meta["output"]
    cleaned.to_csv(output_path, index=False)
    print(f"[DONE] Saved {output_path}")


def main() -> None:
    ensure_dirs()

    for file_name, meta in RAW_FILES.items():
        process_one_file(file_name, meta)

    print("\nCleaning completed.")
    print(f"Cleaned files are in: {CLEANED_DIR}")


if __name__ == "__main__":
    main()