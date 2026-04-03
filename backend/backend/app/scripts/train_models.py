from __future__ import annotations

from pathlib import Path
import json
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, LabelEncoder


warnings.filterwarnings("ignore")


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "app" / "data"
PROCESSED_DIR = DATA_DIR / "processed"
MODELS_DIR = BASE_DIR / "app" / "models"
METRICS_DIR = BASE_DIR / "app" / "metrics"

MODELS_DIR.mkdir(parents=True, exist_ok=True)
METRICS_DIR.mkdir(parents=True, exist_ok=True)


def load_csv(filename: str) -> pd.DataFrame | None:
    path = PROCESSED_DIR / filename
    if not path.exists():
        print(f"[SKIP] Missing processed file: {filename}")
        return None

    try:
        df = pd.read_csv(path)
    except pd.errors.EmptyDataError:
        print(f"[SKIP] Empty processed file: {filename}")
        return None

    if df.empty or len(df.columns) == 0:
        print(f"[SKIP] No usable data in file: {filename}")
        return None

    return df
def save_metrics(filename: str, metrics: dict) -> None:
    path = METRICS_DIR / filename
    with open(path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2, default=str)
    print(f"[DONE] Saved metrics: {path}")


def infer_feature_types(df: pd.DataFrame, target_col: str, drop_cols: list[str] | None = None):
    drop_cols = drop_cols or []
    feature_df = df.drop(columns=[target_col] + drop_cols, errors="ignore").copy()

    numeric_cols = feature_df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = [c for c in feature_df.columns if c not in numeric_cols]

    return feature_df, numeric_cols, categorical_cols


def build_preprocessor(numeric_cols: list[str], categorical_cols: list[str]) -> ColumnTransformer:
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
        ]
    )

    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, numeric_cols),
            ("cat", categorical_transformer, categorical_cols),
        ]
    )

    return preprocessor


def safe_rmse(y_true, y_pred) -> float:
    try:
        return float(mean_squared_error(y_true, y_pred, squared=False))
    except TypeError:
        return float(np.sqrt(mean_squared_error(y_true, y_pred)))


def train_forecast_model() -> None:
    df = load_csv("forecast_train.csv")
    if df is None or "units_sold" not in df.columns:
        print("[SKIP] forecast_train.csv missing or target column 'units_sold' missing")
        return

    df = df.dropna(subset=["units_sold"]).copy()

    drop_cols = []
    if "week" in df.columns:
        try:
            parsed = pd.to_datetime(df["week"], errors="coerce")
            if parsed.notna().sum() > 0:
                df["week_num"] = parsed.dt.isocalendar().week.astype(int)
                df["month"] = parsed.dt.month
                drop_cols.append("week")
        except Exception:
            pass

    X, numeric_cols, categorical_cols = infer_feature_types(
        df=df,
        target_col="units_sold",
        drop_cols=drop_cols,
    )
    y = pd.to_numeric(df["units_sold"], errors="coerce")

    valid_idx = y.notna()
    X = X.loc[valid_idx]
    y = y.loc[valid_idx]

    if len(X) < 20:
        print("[SKIP] Not enough rows to train forecast model")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    preprocessor = build_preprocessor(numeric_cols, categorical_cols)

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("regressor", RandomForestRegressor(
                n_estimators=200,
                max_depth=12,
                random_state=42,
                n_jobs=-1,
            )),
        ]
    )

    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    metrics = {
        "model_type": "forecast_regression",
        "rows_used": int(len(df)),
        "target": "units_sold",
        "mae": float(mean_absolute_error(y_test, preds)),
        "rmse": safe_rmse(y_test, preds),
        "r2": float(r2_score(y_test, preds)),
        "features_numeric": numeric_cols,
        "features_categorical": categorical_cols,
    }

    joblib.dump(model, MODELS_DIR / "forecast_model.joblib")
    save_metrics("forecast_metrics.json", metrics)
    print("[DONE] Trained forecast_model.joblib")


def train_stockout_model() -> None:
    df = load_csv("stockout_train.csv")
    if df is None or "stockout_risk" not in df.columns:
        print("[SKIP] stockout_train.csv missing or target column 'stockout_risk' missing")
        return

    df = df.dropna(subset=["stockout_risk"]).copy()
    df["stockout_risk"] = pd.to_numeric(df["stockout_risk"], errors="coerce")
    df = df[df["stockout_risk"].isin([0, 1])]

    X, numeric_cols, categorical_cols = infer_feature_types(
        df=df,
        target_col="stockout_risk",
        drop_cols=["date"],
    )
    y = df["stockout_risk"].astype(int)

    if len(X) < 20 or y.nunique() < 2:
        print("[SKIP] Not enough valid rows/classes to train stockout model")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = build_preprocessor(numeric_cols, categorical_cols)

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", RandomForestClassifier(
                n_estimators=200,
                max_depth=10,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1,
            )),
        ]
    )

    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    report = classification_report(y_test, preds, output_dict=True)

    metrics = {
        "model_type": "stockout_classification",
        "rows_used": int(len(df)),
        "target": "stockout_risk",
        "accuracy": float(accuracy_score(y_test, preds)),
        "classification_report": report,
        "features_numeric": numeric_cols,
        "features_categorical": categorical_cols,
    }

    joblib.dump(model, MODELS_DIR / "stockout_model.joblib")
    save_metrics("stockout_metrics.json", metrics)
    print("[DONE] Trained stockout_model.joblib")


def train_delay_model() -> None:
    df = load_csv("delay_train.csv")
    if df is None or "delayed" not in df.columns:
        print("[SKIP] delay_train.csv missing or target column 'delayed' missing")
        return

    df = df.dropna(subset=["delayed"]).copy()
    df["delayed"] = pd.to_numeric(df["delayed"], errors="coerce")
    df = df[df["delayed"].isin([0, 1])]

    X, numeric_cols, categorical_cols = infer_feature_types(
        df=df,
        target_col="delayed",
        drop_cols=["order_date", "order_id"],
    )
    y = df["delayed"].astype(int)

    if len(X) < 20 or y.nunique() < 2:
        print("[SKIP] Not enough valid rows/classes to train delay model")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = build_preprocessor(numeric_cols, categorical_cols)

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", RandomForestClassifier(
                n_estimators=200,
                max_depth=12,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1,
            )),
        ]
    )

    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    report = classification_report(y_test, preds, output_dict=True)

    metrics = {
        "model_type": "delay_classification",
        "rows_used": int(len(df)),
        "target": "delayed",
        "accuracy": float(accuracy_score(y_test, preds)),
        "classification_report": report,
        "features_numeric": numeric_cols,
        "features_categorical": categorical_cols,
    }

    joblib.dump(model, MODELS_DIR / "delay_model.joblib")
    save_metrics("delay_metrics.json", metrics)
    print("[DONE] Trained delay_model.joblib")


def find_shipment_target(df: pd.DataFrame) -> str | None:
    candidates = [
        "label",
        "delivery_status",
        "delay_status",
        "late_delivery",
        "is_delayed",
        "shipment_status",
        "status",
        "delayed",
        "delay",
        "target",
        "delay_flag",
        "late_flag",
    ]
    for col in candidates:
        if col in df.columns:
            return col

    for col in df.columns:
        col_l = col.lower().strip()
        if any(word in col_l for word in ["label", "status", "delay", "late", "target"]):
            return col

    return None

def train_shipment_model() -> None:
    df = load_csv("shipment_train.csv")
    if df is None:
        print("[SKIP] shipment_train.csv missing")
        return

    target_col = find_shipment_target(df)
    if target_col is None:
        print("[SKIP] Could not find shipment target column")
        return

    df = df.dropna(subset=[target_col]).copy()

    # handle binary or multiclass targets
    y_raw = df[target_col].astype(str).str.strip()

    # if purely numeric-like, keep as numeric; else label encode
    numeric_target = pd.to_numeric(y_raw, errors="coerce")
    if numeric_target.notna().all():
        y = numeric_target.astype(int)
        label_encoder = None
    else:
        label_encoder = LabelEncoder()
        y = label_encoder.fit_transform(y_raw)

    drop_cols = [target_col]
    for extra in [
        "order_id",
        "order_date",
        "shipping_date",
        "date",
        "id",
        "customer_id",
        "order_customer_id",
        "order_item_id",
        "product_card_id",
        "order_item_cardprod_id",
    ]:
        if extra in df.columns:
            drop_cols.append(extra)

    feature_df = df.drop(columns=drop_cols, errors="ignore").copy()
    numeric_cols = feature_df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = [c for c in feature_df.columns if c not in numeric_cols]

    if len(feature_df) < 20 or len(np.unique(y)) < 2:
        print("[SKIP] Not enough valid rows/classes to train shipment model")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        feature_df,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    preprocessor = build_preprocessor(numeric_cols, categorical_cols)

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", RandomForestClassifier(
                n_estimators=200,
                max_depth=12,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1,
            )),
        ]
    )

    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    report = classification_report(y_test, preds, output_dict=True)

    metrics = {
        "model_type": "shipment_classification",
        "rows_used": int(len(df)),
        "target": target_col,
        "accuracy": float(accuracy_score(y_test, preds)),
        "classification_report": report,
        "features_numeric": numeric_cols,
        "features_categorical": categorical_cols,
    }

    if label_encoder is not None:
        label_map = {int(i): cls for i, cls in enumerate(label_encoder.classes_)}
        metrics["label_mapping"] = label_map
        joblib.dump(label_encoder, MODELS_DIR / "shipment_label_encoder.joblib")
        print("[DONE] Saved shipment_label_encoder.joblib")

    joblib.dump(model, MODELS_DIR / "shipment_model.joblib")
    save_metrics("shipment_metrics.json", metrics)
    print("[DONE] Trained shipment_model.joblib")
    joblib.dump(model, MODELS_DIR / "shipment_model.joblib")
    save_metrics("shipment_metrics.json", metrics)
    print("[DONE] Trained shipment_model.joblib")


def main() -> None:
    train_forecast_model()
    train_stockout_model()
    train_delay_model()

    try:
        train_shipment_model()
    except Exception as e:
        print(f"[SKIP] Shipment model training failed: {e}")

    print("\nAll possible models trained successfully.")

if __name__ == "__main__":
    main()