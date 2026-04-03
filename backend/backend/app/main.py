from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.playbook import router as playbook_router
from app.routes.explain import router as explain_router
from app.routes.resilience import router as resilience_router
from app.routes.recommendations import router as recommendations_router
from app.routes.dashboard import router as dashboard_router
from app.routes.forecast import router as forecast_router
from app.routes.risk import router as risk_router
from app.routes.supplier import router as supplier_router
from app.routes.optimize import router as optimize_router
from app.routes.scenario import router as scenario_router
from app.routes.kpi import router as kpi_router
from app.routes import shipments
from app.routes.predict import router as predict_router

app = FastAPI(title="SmartFlow AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict_router, prefix="/predict", tags=["Predict"])
app.include_router(optimize_router, prefix="/optimize", tags=["Optimize"])
app.include_router(playbook_router, prefix="/playbook", tags=["Playbook"])
app.include_router(resilience_router, prefix="/resilience", tags=["Resilience"])
app.include_router(explain_router, prefix="/explain", tags=["Explain"])
app.include_router(recommendations_router, prefix="/recommendations", tags=["Recommendations"])
app.include_router(shipments.router, prefix="/shipments", tags=["Shipments"])
app.include_router(forecast_router, prefix="/forecast", tags=["Forecast"])
app.include_router(risk_router, prefix="/risk", tags=["Risk"])
app.include_router(supplier_router, prefix="/supplier", tags=["Supplier"])
app.include_router(scenario_router, prefix="/scenario", tags=["Scenario"])
app.include_router(kpi_router, prefix="/kpi", tags=["KPI"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])


@app.get("/")
def root():
    return {
        "status": "ok",
        "message": "SmartFlow AI backend is running",
    }