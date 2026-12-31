from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
import uuid

app = FastAPI(title="Godavari Mahotsavam 2027 Smart-Pass API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GHATS = [
    {"id": 1, "name": "Pushkar Ghat", "bank": "Rajamahendravaram", "type": "Reserved", "capacity": 15000, "booked": 11200, "parking": "P1 - Arts College Ground"},
    {"id": 2, "name": "Kotilingala Ghat", "bank": "Rajamahendravaram", "type": "Reserved", "capacity": 18000, "booked": 13400, "parking": "P2 - VL Puram Hub"},
    {"id": 3, "name": "Markandeya Ghat", "bank": "Rajamahendravaram", "type": "Reserved", "capacity": 8000, "booked": 3100, "parking": "P3 - Kambala Cheruvu"},
    {"id": 4, "name": "Saraswati Ghat", "bank": "Rajamahendravaram", "type": "Reserved", "capacity": 9000, "booked": 3800, "parking": "P4 - Danavaipeta Zone"},
    {"id": 5, "name": "Gowthami Ghat", "bank": "Rajamahendravaram", "type": "Reserved", "capacity": 10000, "booked": 4200, "parking": "P5 - Morampudi Junction"},
    {"id": 6, "name": "Kovvur Gosapada Ghat", "bank": "Kovvur", "type": "Reserved", "capacity": 12000, "booked": 4900, "parking": "K1 - Kovvur Toll Plaza Bay"},
    {"id": 7, "name": "Padmavathi Ghat", "bank": "Rajamahendravaram", "type": "Open", "capacity": 10000, "booked": 6500, "parking": "Open Walk-In Zone A"},
    {"id": 8, "name": "VIP / VVIP Ghat", "bank": "Rajamahendravaram", "type": "Open", "capacity": 7000, "booked": 4100, "parking": "Open Walk-In Zone B"},
]

DAY_COLORS = {
    "2027-06-26": {"color": "#16A34A", "label": "EMERALD GREEN (DAY 1 - OPENING)"},
    "2027-06-27": {"color": "#2563EB", "label": "ROYAL BLUE (DAY 2)"},
    "2027-06-28": {"color": "#D97706", "label": "SAFFRON AMBER (DAY 3 - PEAK)"},
    "2027-06-29": {"color": "#7C3AED", "label": "TEMPLE VIOLET (DAY 4)"},
}

BOOKINGS = []

class RegistrationRequest(BaseModel):
    pilgrim_name: str
    phone: str
    origin_city: str
    highway_corridor: str
    vehicle_number: str
    group_size: int
    travel_date: str
    arrival_window: str

@app.get("/api/dashboard")
def get_dashboard():
    corridors = {}
    for b in BOOKINGS:
        c = b["highway_corridor"]
        corridors[c] = corridors.get(c, 0) + b["group_size"]
    return {
        "ghats": GHATS,
        "total_registered_pilgrims": sum(g["booked"] for g in GHATS),
        "live_submissions": len(BOOKINGS),
        "corridor_surge": corridors,
        "recent_bookings": BOOKINGS[-10:][::-1],
    }

@app.post("/api/register")
def create_pass(req: RegistrationRequest):
    reserved_ghats = [g for g in GHATS if g["type"] == "Reserved"]
    best_ghat = min(reserved_ghats, key=lambda g: g["booked"] / g["capacity"])
    best_ghat["booked"] += req.group_size

    badge = DAY_COLORS.get(req.travel_date, {"color": "#0D9488", "label": "GODAVARI TEAL PASS"})
    pass_record = {
        "pass_id": f"GM27-{str(uuid.uuid4())[:6].upper()}",
        **req.dict(),
        "assigned_ghat": best_ghat["name"],
        "bank": best_ghat["bank"],
        "assigned_parking": best_ghat["parking"],
        "badge_color": badge["color"],
        "badge_label": badge["label"],
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
    }
    BOOKINGS.append(pass_record)
    return pass_record
