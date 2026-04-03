from __future__ import annotations

import math
from typing import Any

import pandas as pd

from app.core.model_loader import models


def _predict_with_optional_proba(model, df: pd.DataFrame):
    pred = model.predict(df)[0]

    confidence = None
    if hasattr(model, "predict_proba"):
        try:
            proba = model.predict_proba(df)[0]
            confidence = float(max(proba))
        except Exception:
            confidence = None

    if isinstance(pred, (float, int)):
        if isinstance(pred, float) and math.isnan(pred):
            pred = None

    return pred, confidence


def forecast_predict(payload: dict[str, Any]) -> dict[str, Any]:
    if models.forecast_model is None:
        raise ValueError("Forecast model not loaded")

    df = pd.DataFrame([payload])

    if "week" in df.columns and df["week"].notna().any():
        parsed = pd.to_datetime(df["week"], errors="coerce")
        if parsed.notna().sum() > 0:
            df["week_num"] = parsed.dt.isocalendar().week.astype(int)
            df["month"] = parsed.dt.month

    pred, _ = _predict_with_optional_proba(models.forecast_model, df)

    return {
        "model_name": "forecast",
        "prediction": round(float(pred), 2),
        "confidence": None,
    }


def stockout_predict(payload: dict[str, Any]) -> dict[str, Any]:
    if models.stockout_model is None:
        raise ValueError("Stockout model not loaded")

    df = pd.DataFrame([payload])

    if "days_of_cover" not in df.columns or pd.isna(df.at[0, "days_of_cover"]):
        daily_demand = float(df.at[0, "daily_demand"])
        current_stock = float(df.at[0, "current_stock"])
        df["days_of_cover"] = current_stock / daily_demand if daily_demand > 0 else 0

    pred, confidence = _predict_with_optional_proba(models.stockout_model, df)

    return {
        "model_name": "stockout_risk",
        "prediction": int(pred),
        "confidence": confidence,
    }


def delay_predict(payload: dict[str, Any]) -> dict[str, Any]:
    if models.delay_model is None:
        raise ValueError("Delay model not loaded")

    df = pd.DataFrame([payload])

    if "fulfillment_pressure" not in df.columns or pd.isna(df.at[0, "fulfillment_pressure"]):
        order_quantity = float(df.at[0, "order_quantity"])
        inventory = float(df.at[0, "warehouse_inventory_level"])
        df["fulfillment_pressure"] = order_quantity / inventory if inventory > 0 else order_quantity

    pred, confidence = _predict_with_optional_proba(models.delay_model, df)

    return {
        "model_name": "delay_risk",
        "prediction": int(pred),
        "confidence": confidence,
    }


def shipment_predict(payload: dict[str, Any]) -> dict[str, Any]:
    if models.shipment_model is None:
        raise ValueError("Shipment model not loaded")

    df = pd.DataFrame([payload])
    pred, confidence = _predict_with_optional_proba(models.shipment_model, df)

    final_pred = pred
    if models.shipment_label_encoder is not None:
        try:
            final_pred = models.shipment_label_encoder.inverse_transform([int(pred)])[0]
        except Exception:
            final_pred = pred

    return {
        "model_name": "shipment_risk",
        "prediction": final_pred,
        "confidence": confidence,
    }