from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class GenderEnum(str, Enum):
    male = "male"
    female = "female"
    other = "other"

class TestTypeEnum(str, Enum):
    visual_acuity = "visual_acuity"
    color_vision = "color_vision"

class SeverityEnum(str, Enum):
    normal = "normal"
    mild = "mild"
    moderate = "moderate"
    severe = "severe"

class ReferralStatusEnum(str, Enum):
    issued = "issued"
    accepted = "accepted"
    completed = "completed"
    cancelled = "cancelled"

class ServiceTypeEnum(str, Enum):
    general_eye_exam = "general_eye_exam"
    glasses_prescription = "glasses_prescription"
    contact_lenses = "contact_lenses"
    pediatric_eye_care = "pediatric_eye_care"
    surgical_consultation = "surgical_consultation"
    emergency_eye_care = "emergency_eye_care"

class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    age: Optional[int] = Field(None, ge=0, le=120)
    gender: Optional[GenderEnum] = None
    location: Optional[Dict[str, float]] = None  # {lat, lng}

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    age: Optional[int] = Field(None, ge=0, le=120)
    gender: Optional[GenderEnum] = None
    location: Optional[Dict[str, float]] = None

class User(UserBase):
    id: Optional[PyObjectId] = Field(alias="_id")
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class TokenData(BaseModel):
    user_id: Optional[str] = None

class DeviceInfo(BaseModel):
    device_type: str  # "mobile", "tablet", "desktop"
    screen_width: int
    screen_height: int
    pixel_ratio: float
    user_agent: str
    browser: Optional[str] = None
    os: Optional[str] = None

class TestResponse(BaseModel):
    line_number: int
    correct: bool
    response_time: Optional[float] = None  # in seconds
    selected_answer: Optional[str] = None

class ScreeningBase(BaseModel):
    test_type: TestTypeEnum
    acuity: Optional[str] = None
    severity: SeverityEnum
    recommendations: str
    responses: List[TestResponse]
    device_info: DeviceInfo
    reliability_score: Optional[float] = Field(None, ge=0, le=1)

class ScreeningCreate(ScreeningBase):
    user_id: PyObjectId
    test_date: datetime

class Screening(ScreeningBase):
    id: Optional[PyObjectId] = Field(alias="_id")
    user_id: PyObjectId
    test_date: datetime
    created_at: Optional[datetime] = None

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class OperatingHours(BaseModel):
    monday: str
    tuesday: str
    wednesday: str
    thursday: str
    friday: str
    saturday: str
    sunday: str

class ClinicBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    address: str = Field(..., min_length=10, max_length=500)
    phone: str = Field(..., min_length=10, max_length=20)
    email: Optional[EmailStr] = None
    location: Dict[str, float]  # {lat, lng}
    services: List[ServiceTypeEnum]
    operating_hours: OperatingHours
    pricing_range: Optional[str] = Field(None, max_length=50)
    website: Optional[str] = None
    description: Optional[str] = Field(None, max_length=1000)

class ClinicCreate(ClinicBase):
    pass

class ClinicUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    address: Optional[str] = Field(None, min_length=10, max_length=500)
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    email: Optional[EmailStr] = None
    location: Optional[Dict[str, float]] = None
    services: Optional[List[ServiceTypeEnum]] = None
    operating_hours: Optional[OperatingHours] = None
    pricing_range: Optional[str] = Field(None, max_length=50)
    website: Optional[str] = None
    description: Optional[str] = Field(None, max_length=1000)

class Clinic(ClinicBase):
    id: Optional[PyObjectId] = Field(alias="_id")
    rating: Optional[float] = Field(None, ge=0, le=5)
    verified: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class ReferralBase(BaseModel):
    user_id: PyObjectId
    clinic_id: PyObjectId
    screening_id: PyObjectId
    referral_code: str
    qr_code: Optional[str] = None
    status: ReferralStatusEnum

class ReferralCreate(ReferralBase):
    issued_date: datetime

class ReferralUpdate(BaseModel):
    status: Optional[ReferralStatusEnum] = None
    diagnosis: Optional[str] = Field(None, max_length=500)
    treatment: Optional[str] = Field(None, max_length=500)
    notes: Optional[str] = Field(None, max_length=1000)

class Referral(ReferralBase):
    id: Optional[PyObjectId] = Field(alias="_id")
    issued_date: datetime
    completed_date: Optional[datetime] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class AnalyticsData(BaseModel):
    total_screenings: int
    vision_tests: int
    color_tests: int
    total_referrals: int
    completed_referrals: int
    completion_rate: float
    total_clinics: int
    verified_clinics: int
    monthly_stats: List[Dict[str, Any]]
    severity_distribution: Dict[str, int]
    geographic_distribution: List[Dict[str, Any]]

class ClinicSearchQuery(BaseModel):
    lat: Optional[float] = Field(None, ge=-90, le=90)
    lng: Optional[float] = Field(None, ge=-180, le=180)
    radius: Optional[float] = Field(None, ge=0.1, le=100)  # in km
    service_type: Optional[ServiceTypeEnum] = None
    pricing_range: Optional[str] = None
    verified_only: bool = False
    min_rating: Optional[float] = Field(None, ge=0, le=5)

class ValidationMetrics(BaseModel):
    device_calibration_score: float = Field(..., ge=0, le=1)
    lighting_condition_score: float = Field(..., ge=0, le=1)
    response_consistency_score: float = Field(..., ge=0, le=1)
    overall_reliability_score: float = Field(..., ge=0, le=1)
    validation_flags: List[str] = []

class ScreeningWithValidation(Screening):
    validation_metrics: Optional[ValidationMetrics] = None
    clinical_validation_pending: bool = False
    validated_by_professional: Optional[PyObjectId] = None
    validation_date: Optional[datetime] = None

class NotificationSettings(BaseModel):
    email_notifications: bool = True
    sms_notifications: bool = False
    push_notifications: bool = True
    reminder_frequency: str = "monthly"  # "weekly", "monthly", "quarterly"

class UserPreferences(BaseModel):
    language: str = "en"  # "en", "sw"
    notification_settings: NotificationSettings
    privacy_settings: Dict[str, bool] = {
        "share_data_with_researchers": False,
        "allow_location_tracking": True,
        "share_anonymous_stats": True
    }

class UserWithPreferences(User):
    preferences: Optional[UserPreferences] = None
