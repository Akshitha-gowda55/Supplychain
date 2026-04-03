from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "app" / "data"
CLEANED_DIR = DATA_DIR / "cleaned"
MASTER_DIR = DATA_DIR / "master"
PROCESSED_DIR = DATA_DIR / "processed"

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)


def load_csv(path: Path):
    if path.exists():
        return pd.read_csv(path)
    else:
        print(f"[SKIP] Missing: {path.name}")
        return None


def normalize_ids(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for col in df.columns:
        if col.endswith("_id"):
            df[col] = df[col].astype(str).str.strip()
    return df


def save_df(df: pd.DataFrame, filename: str):
    output_path = PROCESSED_DIR / filename
    df.to_csv(output_path, index=False)
    print(f"[DONE] Saved {output_path}")


def build_forecast_train():
    forecast = load_csv(CLEANED_DIR / "demand_forecast_clean.csv")
    sku = load_csv(MASTER_DIR / "sku_master.csv")

    if forecast is None:
        return

    forecast = normalize_ids(forecast)

    if sku is not None:
        sku = normalize_ids(sku)
        forecast = forecast.merge(
            sku,
            how="left",
            left_on="sku_id",
            right_on="sku_id"
        )

    save_df(forecast, "forecast_train.csv")


def build_inventory_policy_table():
    inventory = load_csv(CLEANED_DIR / "inventory_clean.csv")
    sku = load_csv(MASTER_DIR / "sku_master.csv")
    warehouse = load_csv(MASTER_DIR / "warehouse_master.csv")
    service = load_csv(MASTER_DIR / "service_level_policy.csv")

    if inventory is None:
        return

    inventory = normalize_ids(inventory)

    if "product_id" in inventory.columns:
        inventory["product_id"] = inventory["product_id"].astype(str)

    if sku is not None:
        sku = normalize_ids(sku)
        inventory = inventory.merge(
            sku,
            how="left",
            left_on="product_id",
            right_on="sku_id"
        )

    if warehouse is not None and "store_id" in inventory.columns:
        warehouse = normalize_ids(warehouse)
        inventory = inventory.merge(
            warehouse,
            how="left",
            left_on="store_id",
            right_on="warehouse_id",
            suffixes=("", "_warehouse")
        )

    if service is not None and "category" in inventory.columns:
        inventory = inventory.merge(
            service,
            how="left",
            on="category"
        )

    save_df(inventory, "inventory_policy_table.csv")


def build_stockout_train():
    stockout = load_csv(CLEANED_DIR / "stockout_risk_clean.csv")
    sku = load_csv(MASTER_DIR / "sku_master.csv")
    warehouse = load_csv(MASTER_DIR / "warehouse_master.csv")
    service = load_csv(MASTER_DIR / "service_level_policy.csv")
    supplier = load_csv(MASTER_DIR / "supplier_master.csv")

    if stockout is None:
        return

    stockout = normalize_ids(stockout)

    if sku is not None and "product_id" in stockout.columns:
        sku = normalize_ids(sku)
        stockout = stockout.merge(
            sku,
            how="left",
            left_on="product_id",
            right_on="sku_id"
        )

    if warehouse is not None and "warehouse_id" in stockout.columns:
        warehouse = normalize_ids(warehouse)
        stockout = stockout.merge(
            warehouse,
            how="left",
            on="warehouse_id",
            suffixes=("", "_warehouse")
        )

    if service is not None and "category" in stockout.columns:
        stockout = stockout.merge(
            service,
            how="left",
            on="category"
        )

    if supplier is not None and "supplier_id" in stockout.columns:
        supplier = normalize_ids(supplier)
        stockout = stockout.merge(
            supplier,
            how="left",
            on="supplier_id",
            suffixes=("", "_supplier")
        )

    save_df(stockout, "stockout_train.csv")


def build_delay_train():
    delay = load_csv(CLEANED_DIR / "delay_risk_clean.csv")
    supplier = load_csv(MASTER_DIR / "supplier_master.csv")
    warehouse = load_csv(MASTER_DIR / "warehouse_master.csv")

    if delay is None:
        return

    delay = normalize_ids(delay)

    if supplier is not None and "supplier_id" in delay.columns:
        supplier = normalize_ids(supplier)
        delay = delay.merge(
            supplier,
            how="left",
            on="supplier_id",
            suffixes=("", "_supplier")
        )

    if warehouse is not None and "warehouse_id" in delay.columns:
        warehouse = normalize_ids(warehouse)
        delay = delay.merge(
            warehouse,
            how="left",
            on="warehouse_id",
            suffixes=("", "_warehouse")
        )

    save_df(delay, "delay_train.csv")


def build_shipment_train():
    shipment = load_csv(CLEANED_DIR / "shipment_status_clean.csv")

    if shipment is None:
        print("[SKIP] Shipment file not found or empty")
        return

    if shipment.empty or len(shipment.columns) == 0:
        print("[SKIP] Shipment dataset has no usable rows/columns")
        return

    shipment = normalize_ids(shipment)

    save_df(shipment, "shipment_train.csv")
def build_route_files():
    route_orders = load_csv(CLEANED_DIR / "route_orders_clean.csv")
    route_distance = load_csv(CLEANED_DIR / "route_distance_clean.csv")
    carrier = load_csv(MASTER_DIR / "carrier_master.csv")
    warehouse = load_csv(MASTER_DIR / "warehouse_master.csv")

    if route_orders is not None:
        route_orders = normalize_ids(route_orders)

        if warehouse is not None and "source" in route_orders.columns:
            warehouse = normalize_ids(warehouse)
            route_orders = route_orders.merge(
                warehouse[["warehouse_id", "city", "region", "capacity_units"]],
                how="left",
                left_on="source",
                right_on="warehouse_id"
            )

        save_df(route_orders, "route_orders_final.csv")

    if route_distance is not None:
        route_distance = normalize_ids(route_distance)

        if "distance_m" in route_distance.columns:
            route_distance["distance_km"] = route_distance["distance_m"] / 1000
            route_distance["estimated_hours"] = route_distance["distance_km"] / 50
            route_distance["co2_estimate"] = route_distance["distance_km"] * 0.82

        save_df(route_distance, "route_distance_final.csv")


def main():
    build_forecast_train()
    build_inventory_policy_table()
    build_stockout_train()
    build_delay_train()
    build_shipment_train()
    build_route_files()

    print("\nAll processed training tables created successfully.")


if __name__ == "__main__":
    main()