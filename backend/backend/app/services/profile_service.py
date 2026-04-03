import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"


def _load_json(filename: str):
    path = DATA_DIR / filename
    if not path.exists():
        return {}
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


ITEM_PROFILES = _load_json("item_profiles.json")
SUPPLIER_PROFILES = _load_json("supplier_profiles.json")
WAREHOUSE_PROFILES = _load_json("warehouse_profiles.json")


def get_item_profile(product_id: str) -> dict:
    return ITEM_PROFILES.get(product_id, {
        "sku_id": product_id,
        "sku_name": "Standard Item",
        "category": "General",
        "subcategory": "General",
        "unit_cost": 50.0,
        "selling_price": 70.0,
        "shelf_life_days": 90,
        "weight_kg": 1.0,
        "volume_m3": 0.03,
        "fragile": 0,
        "hazardous": 0,
        "storage_type": "Standard",
        "criticality_class": "Medium",
        "criticality_class_x": "Medium",
        "criticality_class_y": "Medium",
        "target_service_level": 0.95,
        "safety_stock_multiplier": 1.5,
        "reorder_review_days": 7,
        "max_allowed_stockout_percent": 5.0
    })


def get_supplier_profile(supplier_id: str) -> dict:
    return SUPPLIER_PROFILES.get(supplier_id, {
        "supplier_reliability_score": 0.85,
        "default_shipping_method": "Road",
        "processing_time_days": 2
    })


def get_warehouse_profile(warehouse_id: str) -> dict:
    return WAREHOUSE_PROFILES.get(warehouse_id, {
        "warehouse_inventory_level": 200,
        "weather_condition": "Clear",
        "traffic_level": "Medium"
    })