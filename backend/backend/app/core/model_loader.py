from __future__ import annotations

from pathlib import Path
import joblib


BASE_DIR = Path(__file__).resolve().parents[2]
MODELS_DIR = BASE_DIR / "app" / "models"


class ModelRegistry:
    def __init__(self) -> None:
        self.forecast_model = self._safe_load("forecast_model.joblib")
        self.stockout_model = self._safe_load("stockout_model.joblib")
        self.delay_model = self._safe_load("delay_model.joblib")
        self.shipment_model = self._safe_load("shipment_model.joblib")
        self.shipment_label_encoder = self._safe_load("shipment_label_encoder.joblib")

    @staticmethod
    def _safe_load(filename: str):
        path = MODELS_DIR / filename
        if not path.exists():
            return None
        return joblib.load(path)


models = ModelRegistry()