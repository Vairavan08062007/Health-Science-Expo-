from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date, Text, Boolean, Enum, Float
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    MANAGER = "manager"
    NURSE = "nurse"
    PATIENT = "patient"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    health_id = Column(String, unique=True, index=True, nullable=True) # Generated HLT0001
    name = Column(String, index=True) # Kept for backward compatibility
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    email = Column(String, unique=True, index=True)
    abha_id = Column(String, unique=True, index=True, nullable=True)
    phone_number = Column(String, unique=True, index=True, nullable=True)
    age = Column(Integer, nullable=True)
    blood_group = Column(String, nullable=True)
    allergies = Column(Text, nullable=True)
    diseases = Column(Text, nullable=True)
    
    # Extended Patient Dashboard Fields
    aadhar = Column(String, unique=True, index=True, nullable=True)
    doctor_name = Column(String, nullable=True)
    sugar_level = Column(String, nullable=True)
    blood_pressure = Column(String, nullable=True)
    allergic_tablets = Column(String, nullable=True)
    scan_report_path = Column(String, nullable=True)
    scan_date = Column(Date, nullable=True)
    
    role = Column(Enum(UserRole), default=UserRole.PATIENT)
    hashed_password = Column(String, nullable=False)
    
    reset_token = Column(String, nullable=True)
    reset_token_expiry = Column(DateTime, nullable=True)
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    records = relationship("Record", back_populates="user")
    triage_logs = relationship("TriageLog", back_populates="user")
    medicines = relationship("Medicine", back_populates="user")
    
    # Doctor related relationships
    suggestions = relationship("DoctorSuggestion", back_populates="patient", cascade="all, delete")
    prescriptions = relationship("Prescription", back_populates="patient", cascade="all, delete")
    reports = relationship("PatientReport", back_populates="patient", cascade="all, delete")
    vitals = relationship("PatientVitals", back_populates="patient", cascade="all, delete")

class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    file_path = Column(String)
    upload_date = Column(DateTime, default=datetime.utcnow)
    description = Column(String, nullable=True)

    user = relationship("User", back_populates="records")

class TriageLog(Base):
    __tablename__ = "triage_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    symptoms = Column(Text)
    risk_score = Column(Integer)
    risk_level = Column(String) # LOW, MEDIUM, HIGH
    date = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="triage_logs")

class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    medicine_name = Column(String)
    time = Column(String) # e.g., "08:00 AM"
    status = Column(String, default="pending") # taken, missed, pending

    user = relationship("User", back_populates="medicines")

class StaffUser(Base):
    __tablename__ = "staff_users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    first_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    phone_number = Column(String, nullable=True)
    role = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Doctor related relationships (when role == doctor)
    suggestions_made = relationship("DoctorSuggestion", back_populates="doctor")
    prescriptions_made = relationship("Prescription", back_populates="doctor")
    reports_uploaded = relationship("PatientReport", back_populates="uploader")

    # Staff related relationships
    vitals_recorded = relationship("PatientVitals", back_populates="recorder")

class DoctorSuggestion(Base):
    __tablename__ = "doctor_suggestions"
    id            = Column(Integer, primary_key=True, index=True)
    doctor_id     = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"))
    patient_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    notes         = Column(Text, nullable=False)
    risk_level    = Column(String, default="Low") # Low, Medium, High
    followup_date = Column(Date, nullable=True)
    created_at    = Column(DateTime, default=datetime.utcnow)
    
    doctor  = relationship("StaffUser", back_populates="suggestions_made")
    patient = relationship("User", back_populates="suggestions")

class Prescription(Base):
    __tablename__ = "prescriptions"
    id            = Column(Integer, primary_key=True, index=True)
    doctor_id     = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"))
    patient_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    medicine_name = Column(String, nullable=False)
    dosage        = Column(String, nullable=True)
    frequency     = Column(String, nullable=True)
    duration      = Column(String, nullable=True)
    created_at    = Column(DateTime, default=datetime.utcnow)
    
    doctor  = relationship("StaffUser", back_populates="prescriptions_made")
    patient = relationship("User", back_populates="prescriptions")

class PatientReport(Base):
    __tablename__ = "patient_reports"
    id          = Column(Integer, primary_key=True, index=True)
    patient_id  = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    category    = Column(String, nullable=False) # Lab Report, Radiology, etc.
    file_name   = Column(String, nullable=False)
    file_path   = Column(Text, nullable=False)
    uploaded_by = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"))
    upload_date = Column(DateTime, default=datetime.utcnow)
    
    patient  = relationship("User", back_populates="reports")
    uploader = relationship("StaffUser", back_populates="reports_uploaded")

class PatientVitals(Base):
    __tablename__ = "patient_vitals"
    id            = Column(Integer, primary_key=True, index=True)
    patient_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    systolic      = Column(Integer, nullable=True)
    diastolic     = Column(Integer, nullable=True)
    sugar_fasting = Column(Float, nullable=True)
    sugar_random  = Column(Float, nullable=True)
    temperature   = Column(Float, nullable=True)
    recorded_by   = Column(Integer, ForeignKey("staff_users.id", ondelete="SET NULL"))
    created_at    = Column(DateTime, default=datetime.utcnow)

    patient  = relationship("User", back_populates="vitals")
    recorder = relationship("StaffUser", back_populates="vitals_recorded")
