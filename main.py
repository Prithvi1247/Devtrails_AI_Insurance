from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import csv
import os
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class User(BaseModel):
    username: str
    password: str

class WorkerDetails(BaseModel):
    name: str
    phone_no: str
    platform: str = "swiggy"
    city: str
    zone: str

def init_csv(filename, headers):
    if not os.path.exists(filename):
        with open(filename, "w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(headers)

init_csv("users.csv", ["username", "password"])
init_csv("workers.csv", ["name", "phone_no", "platform", "city", "zone"])

@app.post("/signup")
def signup(user: User):
    with open("users.csv", "r") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["username"] == user.username:
                raise HTTPException(status_code=400, detail="Username already exists")
    with open("users.csv", "a", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([user.username, user.password])
    return {"message": "User created successfully"}

@app.post("/login")
def login(user: User):
    with open("users.csv", "r") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["username"] == user.username and row["password"] == user.password:
                return {"token": "mock-jwt-token-123"}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/worker-details")
def add_worker(details: WorkerDetails):
    with open("workers.csv", "a", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([details.name, details.phone_no, details.platform, details.city, details.zone])
    return {"message": "Worker details saved"}

# --- NEW: Mock API & Risk Predictor ---
@app.get("/evaluate-risk")
def evaluate_risk(zone: str, phone_no: str):
    # 1. Mock checking previous pay based on phone number
    avg_daily_pay = random.randint(700, 1500) 
    
    # 2. Zone Risk Predictor Logic
    risk_levels = ["Low", "Moderate", "High"]
    risk = random.choice(risk_levels) # In a real app, this would query a weather/map API
    
    # 3. Premium Pricing Logic (Matching your flowchart)
    premium_pricing = {
        "Low": 20,
        "Moderate": 30,
        "High": 40
    }
    
    return {
        "zone": zone,
        "risk_level": risk,
        "premium": premium_pricing[risk],
        "avg_daily_pay": avg_daily_pay
    }