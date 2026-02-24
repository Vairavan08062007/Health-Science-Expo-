import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import get_db
from datetime import datetime

router = APIRouter(
    prefix="/doctor",
    tags=["Doctor Dashboard"]
)

# Authentication dependency placeholder - in existing app, maybe auth.get_current_active_user
import auth

def get_current_doctor(current_user = Depends(auth.get_current_active_user)):
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized. Doctor access only."
        )
    return current_user

@router.get("/patients/search", response_model=schemas.PatientSearchOut)
def search_patient(query: str, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    # Search by abha_id or aadhar
    patient = db.query(models.User).filter(
        (models.User.abha_id == query) | (models.User.aadhar == query)
    ).first()
    
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    # Map fields dynamically for the frontend
    # Since our DB doesn't have gender, emergency_contact, chronic_conditions, we map them
    
    # Calculate a proxy risk level (just for demo purposes if not explicitly stored)
    risk_level = "Low"
    triage = db.query(models.TriageLog).filter(models.TriageLog.user_id == patient.id).order_by(models.TriageLog.date.desc()).first()
    if triage:
        risk_level = triage.risk_level.capitalize() if triage.risk_level else "Low"
        
    response = schemas.PatientSearchOut(
        id=patient.id,
        abha_id=patient.abha_id,
        aadhar=patient.aadhar,
        name=patient.name or patient.first_name or "Unknown",
        age=patient.age,
        gender=None, # Missing in DB
        blood_group=patient.blood_group,
        allergies=patient.allergies,
        chronic_conditions=patient.diseases,
        emergency_contact=None,
        emergency_phone=patient.phone_number, # Closest thing
        current_medicines=patient.allergic_tablets,
        risk_level=risk_level
    )
    return response

@router.get("/suggestions/{patient_id}", response_model=List[schemas.SuggestionOut])
def get_suggestions(patient_id: int, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    suggestions = db.query(models.DoctorSuggestion).filter(models.DoctorSuggestion.patient_id == patient_id).order_by(models.DoctorSuggestion.created_at.desc()).all()
    return suggestions

@router.post("/suggestions/", response_model=schemas.SuggestionOut)
def create_suggestion(suggestion: schemas.SuggestionCreate, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    new_sugg = models.DoctorSuggestion(
        doctor_id=current_doctor.id,
        patient_id=suggestion.patient_id,
        notes=suggestion.notes,
        risk_level=suggestion.risk_level,
        followup_date=suggestion.followup_date
    )
    db.add(new_sugg)
    db.commit()
    db.refresh(new_sugg)
    return new_sugg

@router.get("/prescriptions/{patient_id}", response_model=List[schemas.PrescriptionOut])
def get_prescriptions(patient_id: int, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    prescriptions = db.query(models.Prescription).filter(models.Prescription.patient_id == patient_id).order_by(models.Prescription.created_at.desc()).all()
    return prescriptions

@router.post("/prescriptions/", response_model=schemas.PrescriptionOut)
def create_prescription(prescription: schemas.PrescriptionCreate, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    new_rx = models.Prescription(
        doctor_id=current_doctor.id,
        patient_id=prescription.patient_id,
        medicine_name=prescription.medicine_name,
        dosage=prescription.dosage,
        frequency=prescription.frequency,
        duration=prescription.duration
    )
    db.add(new_rx)
    db.commit()
    db.refresh(new_rx)
    return new_rx

@router.get("/reports/patient/{patient_id}", response_model=List[schemas.ReportOut])
def get_patient_reports(patient_id: int, db: Session = Depends(get_db), current_doctor = Depends(get_current_doctor)):
    reports = db.query(models.PatientReport).filter(models.PatientReport.patient_id == patient_id).order_by(models.PatientReport.upload_date.desc()).all()
    return reports

@router.post("/reports/upload", response_model=schemas.ReportOut)
async def upload_report(
    patient_id: int = Form(...),
    category: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_doctor = Depends(get_current_doctor)
):
    upload_dir = "uploads/"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = file.filename.replace(" ", "_").replace("/", "_")
    new_filename = f"{patient_id}_{timestamp}_{safe_filename}"
    file_path = os.path.join(upload_dir, new_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    new_report = models.PatientReport(
        patient_id=patient_id,
        category=category,
        file_name=file.filename,
        file_path=new_filename,
        uploaded_by=current_doctor.id
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return new_report
