from __future__ import annotations

from typing import Any
from pydantic import BaseModel


class ForecastRequest(BaseModel):
    store_id: str
    sku_id: str
    total_price: float
    base_price: float
    is_featured_sku: int
    is_display_sku: int
    week: str | None = None
    category: str | None = None
    subcategory: str | None = None
    criticality_class: str | None = None
    weight_kg: float | None = None
    volume_m3: float | None = None
    storage_type: str | None = None
    fragile: str | None = None
    hazardous: str | None = None


class StockoutRiskRequest(BaseModel):
    warehouse_id: str
    product_id: str
    current_stock: float
    daily_demand: float
    lead_time_days: float
    supplier_reliability_score: float
    promotion_active: int
    weather_impact_score: float
    days_of_cover: float | None = None
    category: str | None = None
    criticality_class: str | None = None
    target_service_level: float | None = None
    safety_stock_multiplier: float | None = None


class DelayRiskRequest(BaseModel):
    supplier_id: str
    warehouse_id: str
    order_quantity: float
    shipping_distance_km: float
    shipping_method: str
    supplier_reliability_score: float
    warehouse_inventory_level: float
    weather_condition: str
    traffic_level: str
    processing_time_days: float
    priority_level: str
    fulfillment_pressure: float | None = None
    city: str | None = None
    state: str | None = None
    warehouse_type: str | None = None


class ShipmentRiskRequest(BaseModel):
    payment_type: str
    profit_per_order: float
    sales_per_customer: float
    category_id: float
    category_name: str
    customer_city: str
    customer_country: str
    customer_segment: str
    customer_state: str
    customer_zipcode: float
    department_id: float
    department_name: str
    latitude: float
    longitude: float
    market: str
    order_city: str
    order_country: str
    order_item_discount: float
    order_item_discount_rate: float
    order_item_product_price: float
    order_item_profit_ratio: float
    order_item_quantity: float
    sales: float
    order_item_total_amount: float
    order_profit_per_order: float
    order_region: str
    order_state: str
    order_status: str
    product_category_id: float
    product_name: str
    product_price: float
    shipping_mode: str
    shipping_delay_days: float


class PredictionResponse(BaseModel):
    model_name: str
    prediction: Any
    confidence: float | None = None