from pydantic import BaseModel


class ForecastSimpleRequest(BaseModel):
    location_id: str
    product_id: str
    selling_price: float
    base_price: float
    plan_date: str
    featured: int = 0
    display_promo: int = 0


class StockoutSimpleRequest(BaseModel):
    location_id: str
    product_id: str
    available_units: float
    expected_daily_sales: float
    refill_days: int
    supplier_score: float = 0.85
    promo_running: int = 0
    weather_score: float = 0.2


class DelaySimpleRequest(BaseModel):
    supplier_id: str
    warehouse_id: str
    quantity: float
    distance_km: float
    shipping_method: str
    priority_level: str = "Medium"
    weather_condition: str | None = None
    traffic_level: str | None = None
    processing_days: float | None = None