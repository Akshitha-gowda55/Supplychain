from __future__ import annotations

from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[2]
PROCESSED_DIR = BASE_DIR / "app" / "data" / "processed"


def optimize_route(source: str, destination: str, quantity: float) -> dict:
    distance_path = PROCESSED_DIR / "route_distance_final.csv"
    orders_path = PROCESSED_DIR / "route_orders_final.csv"

    if not distance_path.exists():
        raise ValueError("route_distance_final.csv not found")

    distances = pd.read_csv(distance_path)

    if "source" not in distances.columns or "destination" not in distances.columns:
        raise ValueError("Route distance file missing required columns")

    filtered = distances[
        (distances["source"].astype(str) == str(source)) &
        (distances["destination"].astype(str) == str(destination))
    ].copy()

    if filtered.empty:
        return {
            "source": source,
            "destination": destination,
            "quantity": quantity,
            "message": "No direct route found",
        }

    best = filtered.sort_values(by="distance_km" if "distance_km" in filtered.columns else "distance_m").iloc[0]

    return {
        "source": source,
        "destination": destination,
        "quantity": quantity,
        "distance_km": float(best["distance_km"]) if "distance_km" in best else None,
        "estimated_hours": float(best["estimated_hours"]) if "estimated_hours" in best else None,
        "co2_estimate": float(best["co2_estimate"]) if "co2_estimate" in best else None,
        "recommended_route": f"{source} -> {destination}",
    }