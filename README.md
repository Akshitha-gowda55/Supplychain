# SmartFlow AI – AI-Powered Supply Chain Decision Dashboard

## Overview

SmartFlow AI is an AI-powered supply chain intelligence dashboard designed to support logistics and operations decision-making using pretrained machine learning models and historical supply chain data.

The platform helps planners and supply chain teams make faster and more reliable decisions by converting business inputs into predictive insights and actionable recommendations.

Instead of relying only on static dashboards, SmartFlow AI provides **future-facing operational intelligence** across four critical supply chain decisions:

- **Demand Forecasting**
- **Inventory Shortage Risk Prediction**
- **Shipment Delay Prediction**
- **Best Route Recommendation**

This project was built as a practical, deployable supply chain AI system aligned with real-world logistics optimization use cases.

---

## Problem Statement

Modern supply chains face recurring challenges such as:

- uncertain product demand
- stock shortages
- shipment delays
- inefficient routing decisions

Most systems either show only historical dashboards or require technical expertise to interpret operational data.

SmartFlow AI solves this by allowing users to enter simple business details and receive:

- ML-based future predictions
- risk alerts
- operational recommendations
- route suggestions

This makes the system more useful for both business teams and decision-makers.

---

## Key Features

### 1. Demand Forecast
Predict future product demand at a selected business location using historical demand behavior and pricing context.

**User Inputs**
- Product
- Location / Plant
- Selling Price
- Regular Price
- Planned Date
- Promotion / Featured status

**System Output**
- Forecasted demand
- Demand level
- Stock action recommendation

---

### 2. Inventory Risk Prediction
Estimate whether inventory is likely to run low soon and identify refill urgency.

**User Inputs**
- Product
- Warehouse
- Current Stock
- Expected Daily Sales
- Refill Lead Time

**System Output**
- Shortage risk
- Days of stock cover
- Reorder recommendation

---

### 3. Delivery Delay Prediction
Predict whether a shipment is likely to be delayed using supplier and operational shipment context.

**User Inputs**
- Supplier
- Warehouse
- Quantity
- Distance
- Shipping Method
- Priority Level

**System Output**
- Delay likelihood
- Risk level
- Suggested mitigation action

---

### 4. Route Recommendation
Recommend the most suitable route for a shipment based on source, destination, and shipment quantity.

**User Inputs**
- Start Location
- End Location
- Shipment Quantity

**System Output**
- Best route
- Suggested carrier
- Transit estimate
- Operational recommendation

---

## How AI / ML is Used

SmartFlow AI is not just a dashboard wrapper.

It uses **pretrained machine learning models** built on historical supply chain-style datasets to generate predictions for:

- future demand
- inventory stockout risk
- delivery delay risk

The backend enriches user-provided inputs with hidden profile-based features such as:

- product characteristics
- warehouse context
- supplier reliability
- logistics operating conditions

This simulates a more realistic enterprise prediction pipeline where user inputs are transformed into richer model-ready decision features.

### AI Flow
**User Input → Feature Enrichment → Model Prediction → Recommendation Output**

This makes the system usable even for non-technical business users.

---

## Tech Stack

### Frontend
- Next.js
- React
- Tailwind CSS

### Backend
- FastAPI
- Python

### Data / ML
- Pandas
- Scikit-learn
- Joblib


---

## Project Structure

```bash
Supplychain/
│
├── frontend/                         # Next.js frontend
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── package.json
│   └── ...
│
├── backend/
│   └── backend/
│       ├── app/
│       │   ├── main.py
│       │   ├── routes/
│       │   ├── services/
│       │   ├── schemas/
│       │   ├── models/
│       │   └── data/
│       ├── requirements.txt
│       └── ...
│
├── .gitignore
└── README.md


**#Setup Instructions**
1. Clone the Repository
git clone https://github.com/YOUR_USERNAME/Supplychain.git
cd Supplychain

3. Backend Setup
#git

cd backend/backend
pip install -r requirements.txt
uvicorn app.main:app --reload

Backend will start at:

http://127.0.0.1:8000


3. Frontend Setup
#git

cd frontend
npm install
npm run dev

Frontend will start at:

http://localhost:3000 
