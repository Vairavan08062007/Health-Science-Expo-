from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import get_db
import auth

router = APIRouter(
    prefix="/staff",
    tags=["Staff Dashboard"]
)

def get_current_nurse(current_user = Depends(auth.get_current_active_user)):
    if current_user.role != "nurse":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized. Nurse access only."
        )
    return current_user

@router.get("/patients/search", response_model=schemas.PatientSearchOut)
def search_patient(query: str, db: Session = Depends(get_db), current_nurse = Depends(get_current_nurse)):
    if len(query) != 12 or not query.isdigit():
        raise HTTPException(status_code=400, detail="Must be a 12-digit ABHA ID or Aadhaar number")
        
    patient = db.query(models.User).filter(
        (models.User.abha_id == query) | (models.User.aadhar == query)
    ).first()
    
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    response = schemas.PatientSearchOut(
        id=patient.id,
        abha_id=patient.abha_id,
        aadhar=patient.aadhar,
        name=patient.name or patient.first_name or "Unknown",
        age=patient.age,
        gender=None, 
        blood_group=patient.blood_group,
        allergies=patient.allergies,
        chronic_conditions=patient.diseases,
        emergency_contact=None,
        emergency_phone=patient.phone_number,
        current_medicines=patient.allergic_tablets,
        risk_level="Low"
    )
    return response

@router.post("/vitals/", response_model=schemas.VitalsOut, status_code=status.HTTP_201_CREATED)
def add_vitals(
    payload: schemas.VitalsCreate,
    db: Session = Depends(get_db),
    current_nurse = Depends(get_current_nurse)
):
    vitals = models.PatientVitals(
        patient_id=payload.patient_id,
        systolic=payload.systolic,
        diastolic=payload.diastolic,
        sugar_fasting=payload.sugar_fasting,
        sugar_random=payload.sugar_random,
        temperature=payload.temperature,
        recorded_by=current_nurse.id
    )
    db.add(vitals)
    db.commit()
    db.refresh(vitals)
    return vitals

@router.get("/vitals/{patient_id}", response_model=List[schemas.VitalsOut])
def get_vitals(patient_id: int, db: Session = Depends(get_db), current_nurse = Depends(get_current_nurse)):
    vitals = db.query(models.PatientVitals).filter(models.PatientVitals.patient_id == patient_id).order_by(models.PatientVitals.created_at.desc()).all()
    return vitals
