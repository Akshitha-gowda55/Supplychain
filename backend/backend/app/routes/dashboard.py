from fastapi import APIRouter

router = APIRouter()


@router.get("/summary")
def get_dashboard_summary():
    return {
        "total_orders": 128,
        "delayed_orders": 21,
        "average_lead_time": 4.6,
        "total_cost": 84200,
        "total_co2": 1290
    }


@router.get("/shipments")
def get_shipments():
    return [
        {
            "id": 1,
            "origin": "Pune",
            "destination": "Chennai",
            "status": "In Transit",
            "lead_time": 4,
            "cost": 1200
        },
        {
            "id": 2,
            "origin": "Mumbai",
            "destination": "Bangalore",
            "status": "Delayed",
            "lead_time": 6,
            "cost": 1800
        },
        {
            "id": 3,
            "origin": "Delhi",
            "destination": "Hyderabad",
            "status": "Delivered",
            "lead_time": 3,
            "cost": 1500
        }
    ]