from fastapi import APIRouter, HTTPException
from app.schemas.predict_schemas import (
    ForecastSimpleRequest,
    StockoutSimpleRequest,
    DelaySimpleRequest,
)
from app.services.payload_builder import (
    build_forecast_payload,
    build_stockout_payload,
    build_delay_payload,
)
from app.services.model_service import (
    predict_forecast,
    predict_stockout,
    predict_delay,
)

router = APIRouter(prefix="/predict", tags=["Predict"])


@router.post("/forecast")
def forecast(request: ForecastSimpleRequest):
    try:
        df = build_forecast_payload(request.model_dump())
        prediction = predict_forecast(df)

        level = "Low"
        if prediction >= 200:
            level = "High"
        elif prediction >= 100:
            level = "Medium"

        recommendation = (
            "Increase stock for this item"
            if prediction >= 200
            else "Keep normal stock and monitor demand"
            if prediction >= 100
            else "Avoid overstocking"
        )

        return {
            "prediction": float(prediction),
            "demand_level": level,
            "recommendation": recommendation,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stockout")
def stockout(request: StockoutSimpleRequest):
    try:
        df = build_stockout_payload(request.model_dump())
        prediction = int(predict_stockout(df))

        days_left = 0
        if request.expected_daily_sales > 0:
            days_left = request.available_units / request.expected_daily_sales

        return {
            "prediction": prediction,
            "risk_label": "High risk" if prediction == 1 else "Low risk",
            "days_left": round(days_left, 1),
            "recommendation": (
                "Refill soon to avoid shortage"
                if prediction == 1
                else "Stock level is acceptable"
            ),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/delay")
def delay(request: DelaySimpleRequest):
    try:
        df = build_delay_payload(request.model_dump())
        prediction = int(predict_delay(df))

        return {
            "prediction": prediction,
            "risk_label": "Delay likely" if prediction == 1 else "Delay unlikely",
            "recommendation": (
                "Use a backup route or safer shipping option"
                if prediction == 1
                else "Current shipment plan looks stable"
            ),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))