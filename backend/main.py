from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import os
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import JWTError, jwt
import qrcode
from io import BytesIO
import base64
import uuid
from bson import ObjectId
import asyncio

app = FastAPI(
    title="Eye Screening Platform API",
    description="Backend API for Kenya Eye Screening Platform",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database Configuration
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGODB_URL)
database = client.eye_screening_platform

# Collections
users_collection = database.users
screenings_collection = database.screenings
clinics_collection = database.clinics
referrals_collection = database.referrals

# Security Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Models
class User(BaseModel):
    id: Optional[str] = None
    name: str
    email: EmailStr
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    location: Optional[Dict[str, float]] = None  # {lat, lng}
    created_at: Optional[datetime] = None

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    password: str
    age: Optional[int] = None
    gender: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class VisionTestResult(BaseModel):
    user_id: str
    test_type: str  # "visual_acuity" or "color_vision"
    acuity: Optional[str] = None
    severity: str
    recommendations: str
    responses: List[Dict[str, Any]]
    device_info: Dict[str, Any]
    test_date: datetime
    reliability_score: Optional[float] = None

class Clinic(BaseModel):
    id: Optional[str] = None
    name: str
    address: str
    phone: str
    email: Optional[str] = None
    location: Dict[str, float]  # {lat, lng}
    services: List[str]
    operating_hours: Dict[str, str]
    pricing_range: Optional[str] = None
    rating: Optional[float] = None
    verified: bool = False

class Referral(BaseModel):
    id: Optional[str] = None
    user_id: str
    clinic_id: str
    screening_id: str
    referral_code: str
    qr_code: Optional[str] = None
    status: str  # "issued", "accepted", "completed", "cancelled"
    issued_date: datetime
    completed_date: Optional[datetime] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None

# Helper Functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise credentials_exception
    return user

def generate_referral_code():
    return str(uuid.uuid4())[:8].upper()

def generate_qr_code(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()
    return img_str

# Authentication Routes
@app.post("/api/auth/register", response_model=User)
async def register_user(user: UserCreate):
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    user_doc = {
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "password": hashed_password,
        "age": user.age,
        "gender": user.gender,
        "created_at": datetime.utcnow()
    }
    
    result = await users_collection.insert_one(user_doc)
    created_user = await users_collection.find_one({"_id": result.inserted_id})
    
    return User(
        id=str(created_user["_id"]),
        name=created_user["name"],
        email=created_user["email"],
        phone=created_user.get("phone"),
        age=created_user.get("age"),
        gender=created_user.get("gender"),
        created_at=created_user.get("created_at")
    )

@app.post("/api/auth/login", response_model=Token)
async def login_user(user_credentials: UserLogin):
    user = await users_collection.find_one({"email": user_credentials.email})
    if not user or not verify_password(user_credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user["_id"])}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=User)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return User(
        id=str(current_user["_id"]),
        name=current_user["name"],
        email=current_user["email"],
        phone=current_user.get("phone"),
        age=current_user.get("age"),
        gender=current_user.get("gender"),
        location=current_user.get("location"),
        created_at=current_user.get("created_at")
    )

# Screening Routes
@app.post("/api/screenings/vision-test")
async def save_vision_test_result(
    test_result: VisionTestResult,
    current_user: dict = Depends(get_current_user)
):
    screening_doc = {
        "user_id": test_result.user_id,
        "test_type": test_result.test_type,
        "acuity": test_result.acuity,
        "severity": test_result.severity,
        "recommendations": test_result.recommendations,
        "responses": test_result.responses,
        "device_info": test_result.device_info,
        "test_date": test_result.test_date,
        "reliability_score": test_result.reliability_score,
        "created_at": datetime.utcnow()
    }
    
    result = await screenings_collection.insert_one(screening_doc)
    return {"message": "Screening results saved successfully", "screening_id": str(result.inserted_id)}

@app.get("/api/screenings/user/{user_id}")
async def get_user_screenings(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    screenings = []
    async for screening in screenings_collection.find({"user_id": user_id}):
        screenings.append({
            "id": str(screening["_id"]),
            "test_type": screening["test_type"],
            "acuity": screening.get("acuity"),
            "severity": screening["severity"],
            "test_date": screening["test_date"],
            "recommendations": screening["recommendations"]
        })
    
    return {"screenings": screenings}

# Clinic Routes
@app.post("/api/clinics", response_model=Clinic)
async def create_clinic(clinic: Clinic):
    clinic_doc = {
        "name": clinic.name,
        "address": clinic.address,
        "phone": clinic.phone,
        "email": clinic.email,
        "location": clinic.location,
        "services": clinic.services,
        "operating_hours": clinic.operating_hours,
        "pricing_range": clinic.pricing_range,
        "rating": clinic.rating,
        "verified": clinic.verified,
        "created_at": datetime.utcnow()
    }
    
    result = await clinics_collection.insert_one(clinic_doc)
    created_clinic = await clinics_collection.find_one({"_id": result.inserted_id})
    
    return Clinic(
        id=str(created_clinic["_id"]),
        name=created_clinic["name"],
        address=created_clinic["address"],
        phone=created_clinic["phone"],
        email=created_clinic.get("email"),
        location=created_clinic["location"],
        services=created_clinic["services"],
        operating_hours=created_clinic["operating_hours"],
        pricing_range=created_clinic.get("pricing_range"),
        rating=created_clinic.get("rating"),
        verified=created_clinic["verified"]
    )

@app.get("/api/clinics")
async def get_clinics(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius: Optional[float] = None,
    service_type: Optional[str] = None
):
    query = {}
    if service_type:
        query["services"] = {"$in": [service_type]}
    
    clinics = []
    async for clinic in clinics_collection.find(query):
        clinics.append({
            "id": str(clinic["_id"]),
            "name": clinic["name"],
            "address": clinic["address"],
            "phone": clinic["phone"],
            "location": clinic["location"],
            "services": clinic["services"],
            "operating_hours": clinic["operating_hours"],
            "pricing_range": clinic.get("pricing_range"),
            "rating": clinic.get("rating"),
            "verified": clinic["verified"]
        })
    
    # Filter by distance if coordinates provided
    if lat and lng and radius:
        filtered_clinics = []
        for clinic in clinics:
            clinic_lat = clinic["location"]["lat"]
            clinic_lng = clinic["location"]["lng"]
            distance = calculate_distance(lat, lng, clinic_lat, clinic_lng)
            if distance <= radius:
                clinic["distance"] = distance
                filtered_clinics.append(clinic)
        clinics = sorted(filtered_clinics, key=lambda x: x["distance"])
    
    return {"clinics": clinics}

def calculate_distance(lat1, lng1, lat2, lng2):
    from math import radians, cos, sin, asin, sqrt
    # Convert decimal degrees to radians
    lat1, lng1, lat2, lng2 = map(radians, [lat1, lng1, lat2, lng2])
    # Haversine formula
    dlng = lng2 - lng1
    dlat = lat2 - lat1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlng/2)**2
    c = 2 * asin(sqrt(a))
    # Radius of earth in kilometers
    r = 6371
    return c * r

# Referral Routes
@app.post("/api/referrals")
async def create_referral(
    referral_data: dict,
    current_user: dict = Depends(get_current_user)
):
    referral_code = generate_referral_code()
    qr_data = f"REFERRAL:{referral_code}"
    qr_code = generate_qr_code(qr_data)
    
    referral_doc = {
        "user_id": referral_data["user_id"],
        "clinic_id": referral_data["clinic_id"],
        "screening_id": referral_data["screening_id"],
        "referral_code": referral_code,
        "qr_code": qr_code,
        "status": "issued",
        "issued_date": datetime.utcnow(),
        "completed_date": None,
        "diagnosis": None,
        "treatment": None
    }
    
    result = await referrals_collection.insert_one(referral_doc)
    return {
        "message": "Referral created successfully",
        "referral_id": str(result.inserted_id),
        "referral_code": referral_code,
        "qr_code": qr_code
    }

@app.get("/api/referrals/user/{user_id}")
async def get_user_referrals(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    referrals = []
    async for referral in referrals_collection.find({"user_id": user_id}):
        clinic = await clinics_collection.find_one({"_id": ObjectId(referral["clinic_id"])})
        referrals.append({
            "id": str(referral["_id"]),
            "clinic_name": clinic["name"] if clinic else "Unknown Clinic",
            "referral_code": referral["referral_code"],
            "status": referral["status"],
            "issued_date": referral["issued_date"],
            "completed_date": referral.get("completed_date"),
            "diagnosis": referral.get("diagnosis"),
            "treatment": referral.get("treatment")
        })
    
    return {"referrals": referrals}

@app.put("/api/referrals/{referral_id}/status")
async def update_referral_status(
    referral_id: str,
    status_data: dict,
    current_user: dict = Depends(get_current_user)
):
    update_data = {
        "status": status_data["status"],
        "updated_at": datetime.utcnow()
    }
    
    if status_data["status"] == "completed":
        update_data["completed_date"] = datetime.utcnow()
        update_data["diagnosis"] = status_data.get("diagnosis")
        update_data["treatment"] = status_data.get("treatment")
    
    result = await referrals_collection.update_one(
        {"_id": ObjectId(referral_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Referral not found")
    
    return {"message": "Referral status updated successfully"}

# Analytics Routes
@app.get("/api/analytics/dashboard")
async def get_dashboard_analytics(current_user: dict = Depends(get_current_user)):
    # Get screening statistics
    total_screenings = await screenings_collection.count_documents({})
    vision_tests = await screenings_collection.count_documents({"test_type": "visual_acuity"})
    color_tests = await screenings_collection.count_documents({"test_type": "color_vision"})
    
    # Get referral statistics
    total_referrals = await referrals_collection.count_documents({})
    completed_referrals = await referrals_collection.count_documents({"status": "completed"})
    
    # Get clinic statistics
    total_clinics = await clinics_collection.count_documents({})
    verified_clinics = await clinics_collection.count_documents({"verified": True})
    
    return {
        "screenings": {
            "total": total_screenings,
            "vision_tests": vision_tests,
            "color_tests": color_tests
        },
        "referrals": {
            "total": total_referrals,
            "completed": completed_referrals,
            "completion_rate": (completed_referrals / total_referrals * 100) if total_referrals > 0 else 0
        },
        "clinics": {
            "total": total_clinics,
            "verified": verified_clinics
        }
    }

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
