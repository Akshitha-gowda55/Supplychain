import joblib
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"

forecast_bundle = joblib.load(MODELS_DIR / "forecast_model.joblib")
stockout_bundle = joblib.load(MODELS_DIR / "stockout_model.joblib")
delay_bundle = joblib.load(MODELS_DIR / "delay_model.joblib")


def _get_model_and_columns(bundle):
    """
    Supports:
    1. plain saved model
    2. bundle dict like {"model": model, "columns": [...]}
    """
    if isinstance(bundle, dict) and "model" in bundle:
        return bundle["model"], bundle.get("columns")
    return bundle, None


def _safe_transform_dates(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    if "week" in df.columns:
        try:
            parsed = pd.to_datetime(df["week"], errors="coerce")
            df["week"] = parsed.map(lambda x: x.toordinal() if pd.notnull(x) else 0)
        except Exception:
            df["week"] = 0

    return df


def _prepare(df: pd.DataFrame, saved_columns):
    df = _safe_transform_dates(df)

    # Only encode when we know the training columns.
    # If saved_columns is None, keep raw columns unchanged.
    if saved_columns is not None:
        df = pd.get_dummies(df)

        # add any missing training columns
        for col in saved_columns:
            if col not in df.columns:
                df[col] = 0

        # keep only training columns, in the same order
        df = df[saved_columns]

    return df


def predict_forecast(df: pd.DataFrame):
    model, saved_columns = _get_model_and_columns(forecast_bundle)
    X = _prepare(df, saved_columns)

    try:
        pred = model.predict(X)[0]
        return pred
    except Exception as e:
        raise ValueError(f"Forecast prediction failed: {str(e)}")


def predict_stockout(df: pd.DataFrame):
    model, saved_columns = _get_model_and_columns(stockout_bundle)
    X = _prepare(df, saved_columns)

    try:
        pred = model.predict(X)[0]
        return pred
    except Exception as e:
        raise ValueError(f"Stockout prediction failed: {str(e)}")


def predict_delay(df: pd.DataFrame):
    model, saved_columns = _get_model_and_columns(delay_bundle)
    X = _prepare(df, saved_columns)

    try:
        pred = model.predict(X)[0]
        return pred
    except Exception as e:
        raise ValueError(f"Delay prediction failed: {str(e)}")