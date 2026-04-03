from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[2]
path = BASE_DIR / "app" / "data" / "raw" / "shipment_status_clean.csv"

if not path.exists():
    path = BASE_DIR / "app" / "data" / "raw" / "incom2024_delay_example_dataset.csv"

df = pd.read_csv(path)
print("COLUMNS:")
print(df.columns.tolist())
print("\nFIRST 5 ROWS:")
print(df.head())