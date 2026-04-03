from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.predict import router as predict_router
from app.routes.optimize import router as optimize_router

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

# Main routes used by the current dashboard
app.include_router(predict_router)
app.include_router(optimize_router, prefix="/optimize", tags=["Optimize"])


@app.get("/")
def root():
    return {
        "status": "ok",
        "message": "SmartFlow AI backend is running",
    }