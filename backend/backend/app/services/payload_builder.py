import re
import pandas as pd
from app.services.profile_service import (
    get_item_profile,
    get_supplier_profile,
    get_warehouse_profile,
)


def safe_str(value, default):
    return default if value is None else str(value)


def safe_float(value, default):
    if value is None or value == "":
        return float(default)
    return float(value)


def safe_int(value, default):
    if value is None or value == "":
        return int(default)
    return int(value)


def id_to_numeric(value, default=0):
    """
    Converts IDs like:
    P001 -> 1
    W1   -> 1
    S12  -> 12
    RGN2 -> 2
    """
    if value is None:
        return default

    if isinstance(value, (int, float)):
        return int(value)

    text = str(value).strip()
    match = re.search(r"(\d+)", text)
    if match:
        return int(match.group(1))

    return default


def category_to_code(value, mapping=None, default=0):
    if value is None:
        return default

    text = str(value).strip().lower()
    if mapping and text in mapping:
        return mapping[text]
    return default


def build_forecast_payload(data: dict) -> pd.DataFrame:
    product_id = safe_str(data.get("product_id"), "P001")
    item = get_item_profile(product_id) or {}

    selling_price = safe_float(data.get("selling_price"), item.get("selling_price", 100.0))
    base_price = safe_float(data.get("base_price"), selling_price)
    discount = 0.0 if base_price == 0 else max(0.0, (base_price - selling_price) / base_price)

    category_code = category_to_code(item.get("category"), {
        "general": 1,
        "auto parts": 2,
        "electronics": 3,
    }, 1)

    subcategory_code = category_to_code(item.get("subcategory"), {
        "general": 1,
        "braking": 2,
        "transmission": 3,
        "engine": 4,
        "auto parts": 5,
    }, 1)

    storage_code = category_to_code(item.get("storage_type"), {
        "standard": 1,
        "cold": 2,
        "hazmat": 3,
    }, 1)

    criticality_code = category_to_code(item.get("criticality_class"), {
        "low": 1,
        "medium": 2,
        "high": 3,
    }, 2)

    row = {
        "store_id": id_to_numeric(data.get("location_id"), 1),
        "sku_id": id_to_numeric(item.get("sku_id", product_id), 1),
        "sku_name": id_to_numeric(item.get("sku_id", product_id), 1),
        "category": category_code,
        "subcategory": subcategory_code,
        "selling_price": selling_price,
        "total_price": selling_price,
        "base_price": base_price,
        "discount": discount,
        "unit_cost": safe_float(item.get("unit_cost"), selling_price * 0.7),
        "shelf_life_days": safe_int(item.get("shelf_life_days"), 90),
        "weight_kg": safe_float(item.get("weight_kg"), 1.0),
        "volume_m3": safe_float(item.get("volume_m3"), 0.03),
        "fragile": safe_int(item.get("fragile"), 0),
        "hazardous": safe_int(item.get("hazardous"), 0),
        "storage_type": storage_code,
        "criticality_class": criticality_code,
        "is_featured_sku": safe_int(data.get("featured"), 0),
        "is_display_sku": safe_int(data.get("display_promo"), 0),
        "week": safe_str(data.get("plan_date"), "2024-01-07"),
        "week_num": 1,
        "month": 1,
    }

    df = pd.DataFrame([row])

    try:
        dt = pd.to_datetime(df.loc[0, "week"])
        df.loc[0, "week_num"] = int(dt.isocalendar().week)
        df.loc[0, "month"] = int(dt.month)
    except Exception:
        df.loc[0, "week_num"] = 1
        df.loc[0, "month"] = 1

    return df


def build_stockout_payload(data: dict) -> pd.DataFrame:
    product_id = safe_str(data.get("product_id"), "P001")
    warehouse_id = safe_str(data.get("location_id"), "W1")
    item = get_item_profile(product_id) or {}

    current_stock = safe_float(data.get("available_units"), 100)
    daily_demand = safe_float(data.get("expected_daily_sales"), 20)
    days_of_cover = current_stock / daily_demand if daily_demand > 0 else 999.0

    category_code = category_to_code(item.get("category"), {
        "general": 1,
        "auto parts": 2,
        "electronics": 3,
    }, 1)

    subcategory_code = category_to_code(item.get("subcategory"), {
        "general": 1,
        "braking": 2,
        "transmission": 3,
        "engine": 4,
        "auto parts": 5,
    }, 1)

    storage_code = category_to_code(item.get("storage_type"), {
        "standard": 1,
        "cold": 2,
        "hazmat": 3,
    }, 1)

    criticality_x_code = category_to_code(item.get("criticality_class_x"), {
        "low": 1,
        "medium": 2,
        "high": 3,
    }, 2)

    criticality_y_code = category_to_code(item.get("criticality_class_y"), {
        "low": 1,
        "medium": 2,
        "high": 3,
    }, 2)

    row = {
        "warehouse_id": id_to_numeric(warehouse_id, 1),
        "product_id": id_to_numeric(product_id, 1),
        "sku_id": id_to_numeric(item.get("sku_id", product_id), 1),
        "sku_name": id_to_numeric(item.get("sku_id", product_id), 1),
        "category": category_code,
        "subcategory": subcategory_code,
        "current_stock": current_stock,
        "daily_demand": daily_demand,
        "days_of_cover": days_of_cover,
        "lead_time_days": safe_int(data.get("refill_days"), 4),
        "supplier_reliability_score": safe_float(data.get("supplier_score"), 0.85),
        "promotion_active": safe_int(data.get("promo_running"), 0),
        "weather_impact_score": safe_float(data.get("weather_score"), 0.2),
        "selling_price": safe_float(item.get("selling_price"), 100.0),
        "unit_cost": safe_float(item.get("unit_cost"), 70.0),
        "shelf_life_days": safe_int(item.get("shelf_life_days"), 90),
        "weight_kg": safe_float(item.get("weight_kg"), 1.0),
        "volume_m3": safe_float(item.get("volume_m3"), 0.03),
        "fragile": safe_int(item.get("fragile"), 0),
        "hazardous": safe_int(item.get("hazardous"), 0),
        "storage_type": storage_code,
        "criticality_class_x": criticality_x_code,
        "criticality_class_y": criticality_y_code,
        "target_service_level": safe_float(item.get("target_service_level"), 0.95),
        "safety_stock_multiplier": safe_float(item.get("safety_stock_multiplier"), 1.5),
        "reorder_review_days": safe_int(item.get("reorder_review_days"), 7),
        "max_allowed_stockout_percent": safe_float(item.get("max_allowed_stockout_percent"), 5.0),
    }

    return pd.DataFrame([row])


def build_delay_payload(data: dict) -> pd.DataFrame:
    supplier_id = safe_str(data.get("supplier_id"), "S1")
    warehouse_id = safe_str(data.get("warehouse_id"), "W1")

    supplier = get_supplier_profile(supplier_id) or {}
    warehouse = get_warehouse_profile(warehouse_id) or {}

    shipping_method_code = category_to_code(
        data.get("shipping_method", supplier.get("default_shipping_method", "Road")),
        {
            "road": 1,
            "rail": 2,
            "air": 3,
            "sea": 4,
        },
        1,
    )

    weather_code = category_to_code(
        data.get("weather_condition", warehouse.get("weather_condition", "Clear")),
        {
            "clear": 1,
            "rain": 2,
            "storm": 3,
        },
        1,
    )

    traffic_code = category_to_code(
        data.get("traffic_level", warehouse.get("traffic_level", "Medium")),
        {
            "low": 1,
            "medium": 2,
            "high": 3,
        },
        2,
    )

    priority_code = category_to_code(
        data.get("priority_level", "Medium"),
        {
            "low": 1,
            "medium": 2,
            "high": 3,
        },
        2,
    )

    warehouse_inventory_level = safe_float(
        data.get("warehouse_inventory_level"),
        warehouse.get("warehouse_inventory_level", 200),
    )
    order_quantity = safe_float(data.get("quantity"), 100)

    fulfillment_pressure = order_quantity / warehouse_inventory_level if warehouse_inventory_level > 0 else 1.0

    row = {
        "supplier_id": id_to_numeric(supplier_id, 1),
        "warehouse_id": id_to_numeric(warehouse_id, 1),
        "order_quantity": order_quantity,
        "shipping_distance_km": safe_float(data.get("distance_km"), 500),
        "shipping_method": shipping_method_code,
        "supplier_reliability_score": safe_float(
            data.get("supplier_reliability_score"),
            supplier.get("supplier_reliability_score", 0.85),
        ),
        "warehouse_inventory_level": warehouse_inventory_level,
        "weather_condition": weather_code,
        "traffic_level": traffic_code,
        "processing_time_days": safe_float(
            data.get("processing_days"),
            supplier.get("processing_time_days", 2),
        ),
        "priority_level": priority_code,
        "fulfillment_pressure": fulfillment_pressure,
    }

    return pd.DataFrame([row])