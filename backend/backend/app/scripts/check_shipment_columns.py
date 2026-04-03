from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[2]
path = BASE_DIR / "app" / "data" / "processed" / "shipment_train.csv"

df = pd.read_csv(path)
print("COLUMNS:")
print(df.columns.tolist())
print("\nFIRST 5 ROWS:")
print(df.head())