from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.schemas.predict_schemas import (
    DelayRiskRequest,
    ForecastRequest,
    PredictionResponse,
    ShipmentRiskRequest,
    StockoutRiskRequest,
)
from app.services.predict_service import (
    delay_predict,
    forecast_predict,
    shipment_predict,
    stockout_predict,
)

router = APIRouter()


@router.post("/forecast", response_model=PredictionResponse)
def predict_forecast(payload: ForecastRequest):
    try:
        return forecast_predict(payload.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stockout", response_model=PredictionResponse)
def predict_stockout(payload: StockoutRiskRequest):
    try:
        return stockout_predict(payload.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/delay", response_model=PredictionResponse)
def predict_delay(payload: DelayRiskRequest):
    try:
        return delay_predict(payload.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/shipment", response_model=PredictionResponse)
def predict_shipment(payload: ShipmentRiskRequest):
    try:
        return shipment_predict(payload.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))