# SmartFlow AI

AI-Powered Supply Chain Decision Dashboard

SmartFlow AI is a supply chain decision support system that helps users:

- predict future product demand
- identify stock shortage risk
- estimate delivery delay risk
- recommend the best shipment route

The system is designed to be simple for end users.  
Users enter business-friendly details like product, warehouse, supplier, quantity, and route.  
The backend then uses pretrained historical ML models and profile-based feature enrichment to generate predictions and recommendations.

---

# Features

## 1. Demand Forecast
Predicts expected future demand for a selected product at a selected location.

## 2. Inventory Risk
Checks whether stock may run low soon and suggests refill action.

## 3. Delivery Delay Risk
Predicts whether a shipment is likely to be delayed.

## 4. Route Recommendation
Suggests the best route based on source, destination, and shipment quantity.

---

# Tech Stack

## Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend
- FastAPI
- Pandas
- Joblib
- Scikit-learn

---

# Project Structure

```bash
supplychain/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
│
├── backend/
│   └── backend/
│       └── app/
│           ├── main.py
│           ├── routes/
│           ├── services/
│           ├── schemas/
│           ├── models/
│           └── data/
│
└── README.md
