from pydantic import BaseModel, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime, date
from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    MANAGER = "manager"
    NURSE = "nurse"
    PATIENT = "patient"

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: Optional[str] = None
    name: Optional[str] = None # Optional, can be derived
    abha_id: Optional[str] = None
    phone_number: Optional[str] = None
    age: Optional[int] = None
    blood_group: Optional[str] = None

class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.PATIENT

class StaffCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    phone_number: Optional[str] = None
    role: str # Validated in endpoint to be admin/manager/nurse/doctor


class UserLogin(BaseModel):
    username: str # Can be email or ABHA ID
    password: str

class ForgotPasswordRequest(BaseModel):
    identifier: str # Email or Phone

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class UserResponse(UserBase):
    id: int
    health_id: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class UserProfile(BaseModel):
    email: EmailStr
    role: str
    name: Optional[str] = None
    first_name: Optional[str] = None
    phone_number: Optional[str] = None
    is_active: Optional[bool] = True
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# Triage Schemas
class TriageBase(BaseModel):
    symptoms: str
    risk_score: int
    risk_level: str

class TriageCreate(TriageBase):
    pass

class TriageResponse(TriageBase):
    id: int
    date: datetime

    model_config = ConfigDict(from_attributes=True)

# Record Schemas
class RecordCreate(BaseModel):
    description: Optional[str] = None

class RecordResponse(BaseModel):
    id: int
    file_path: str
    upload_date: datetime
    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

# Medicine Schemas
class MedicineBase(BaseModel):
    medicine_name: str
    time: str

class MedicineCreate(MedicineBase):
    pass

class MedicineResponse(MedicineBase):
    id: int
    status: str

    model_config = ConfigDict(from_attributes=True)

# Doctor Dashboard Schemas
class PatientSearchOut(BaseModel):
    id: int
    abha_id: Optional[str] = None
    aadhar: Optional[str] = None
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    emergency_contact: Optional[str] = None
    emergency_phone: Optional[str] = None
    current_medicines: Optional[str] = None
    risk_level: str = "Low"

    model_config = ConfigDict(from_attributes=True)

class SuggestionCreate(BaseModel):
    patient_id: int
    notes: str
    risk_level: str = "Low"
    followup_date: Optional[date] = None

class SuggestionOut(BaseModel):
    id: int
    doctor_id: Optional[int] = None
    patient_id: int
    notes: str
    risk_level: str
    followup_date: Optional[date] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PrescriptionCreate(BaseModel):
    patient_id: int
    medicine_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None

class PrescriptionOut(BaseModel):
    id: int
    doctor_id: Optional[int] = None
    patient_id: int
    medicine_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ReportOut(BaseModel):
    id: int
    patient_id: int
    category: str
    file_name: str
    file_path: str
    uploaded_by: Optional[int] = None
    upload_date: datetime

    model_config = ConfigDict(from_attributes=True)

# Admin Dashboard Schemas
class AdminStatsOut(BaseModel):
    total: int
    doctors: int
    staff: int
    active: int

class AdminUserOut(BaseModel):
    id: int
    username: str
    full_name: str
    role: str
    status: bool

    model_config = ConfigDict(from_attributes=True)

# Staff Dashboard Schemas
class VitalsCreate(BaseModel):
    patient_id: int
    systolic: Optional[int] = None
    diastolic: Optional[int] = None
    sugar_fasting: Optional[float] = None
    sugar_random: Optional[float] = None
    temperature: Optional[float] = None

class VitalsOut(BaseModel):
    id: int
    patient_id: int
    systolic: Optional[int] = None
    diastolic: Optional[int] = None
    sugar_fasting: Optional[float] = None
    sugar_random: Optional[float] = None
    temperature: Optional[float] = None
    recorded_by: Optional[int] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
