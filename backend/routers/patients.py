from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import database, schemas, models, auth

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)

@router.get("/me", response_model=schemas.UserProfile)
def read_users_me(current_user: models.User = Depends(auth.get_current_active_user)):
    # Convert Enum role to string if strictly required by schema (though Pydantic handles enum->str usually)
    # But current_user might be StaffUser (role is str) or User (role is Enum).
    
    role_str = current_user.role.value if hasattr(current_user.role, 'value') else current_user.role
    
    return schemas.UserProfile(
        email=current_user.email,
        role=role_str,
        name=current_user.name,
        first_name=current_user.first_name,
        phone_number=current_user.phone_number,
        is_active=current_user.is_active,
        created_at=current_user.created_at
    )

@router.put("/me", response_model=schemas.UserResponse)
def update_user_me(
    user_update: schemas.UserCreate, 
    current_user: models.User = Depends(auth.get_current_user), 
    db: Session = Depends(database.get_db)
):
    current_user.name = user_update.name
    current_user.age = user_update.age
    current_user.blood_group = user_update.blood_group
    db.commit()
    db.refresh(current_user)
    return current_user

from fastapi import Form, UploadFile, File
import shutil
import os
from datetime import datetime

# Patient Dashboard API Endpoints
@router.get("/by-identity")
def get_patient_by_identity(
    aadhar: str = None, 
    abha: str = None, 
    db: Session = Depends(database.get_db)
):
    if not aadhar and not abha:
        raise HTTPException(status_code=400, detail="Provide Aadhar or ABHA")

    # Public access allowed for patient queries
    patient = db.query(models.User).filter(
        (models.User.aadhar == aadhar) | (models.User.abha_id == abha)
    ).first()
    
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    return {
        "doctor_name": patient.doctor_name,
        "patient_name": patient.name or patient.first_name,
        "age": patient.age,
        "aadhar": patient.aadhar,
        "abha_id": patient.abha_id,
        "blood_group": patient.blood_group,
        "sugar_level": patient.sugar_level,
        "blood_pressure": patient.blood_pressure,
        "allergic_tablets": patient.allergic_tablets,
        "scan_report_path": patient.scan_report_path,
        "scan_date": patient.scan_date,
    }

@router.post("/add-patient")
def add_patient_record(
    patient_name: str = Form(...),
    age: int = Form(...),
    aadhar: str = Form(...),
    abha_id: str = Form(...),
    blood_group: str = Form(...),
    sugar_level: str = Form(...),
    blood_pressure: str = Form(...),
    allergic_tablets: str = Form(...),
    scan_date: str = Form(...),
    scan_report: UploadFile = File(None),
    db: Session = Depends(database.get_db)
):
    # Check if aadhar or abha is taken by another existing record
    existing_patient = db.query(models.User).filter(
        (models.User.aadhar == aadhar) | (models.User.abha_id == abha_id)
    ).first()
    
    # If the retrieved patient's aadhar and abha don't BOTH match what was submitted, 
    # it means one of the IDs belongs to someone else.
    if existing_patient:
        if existing_patient.aadhar != aadhar:
             raise HTTPException(status_code=400, detail="Aadhar Number already registered to a different profile")
        if existing_patient.abha_id != abha_id:
             raise HTTPException(status_code=400, detail="ABHA ID already registered to a different profile")

    upload_path = None
    if scan_report:
        # File type validation
        allowed_types = ["image/jpeg", "image/png", "image/jpg", "application/pdf"]
        if scan_report.content_type not in allowed_types:
             raise HTTPException(status_code=400, detail="Only images (JPEG/PNG) and PDFs are allowed for scan reports.")
             
        # File size validation (2MB = 2 * 1024 * 1024 bytes)
        MAX_SIZE = 2 * 1024 * 1024
        file_content = scan_report.file.read()
        if len(file_content) > MAX_SIZE:
             raise HTTPException(status_code=400, detail="Scan report size must be less than 2MB.")
             
        # Reset file pointer after reading
        scan_report.file.seek(0)
             
        import time
        timestamp = str(int(time.time()))
        # Clean original filename just in case it has weird characters
        clean_filename = scan_report.filename.replace(" ", "_")
        filename = f"{aadhar}_{timestamp}_{clean_filename}"

        upload_dir = os.path.join("uploads", "scans")
        os.makedirs(upload_dir, exist_ok=True)
        
        file_path = os.path.join(upload_dir, filename)
        
        with open(file_path, "wb") as file_object:
            file_object.write(file_content)
            
        upload_path = f"/files/scans/{filename}"

    # Check if patient exists to update, else create new
    user_to_update = existing_patient
    is_new = False
    
    if not user_to_update:
        is_new = True
        import uuid
        from utils.security import hash_password
        
        # Create a completely new internal user structure without a real login
        user_to_update = models.User(
            email=f"patient_{uuid.uuid4().hex[:8]}@hospital.internal",
            hashed_password=hash_password(uuid.uuid4().hex),
            role=models.UserRole.PATIENT,
            is_active=True
        )
        try:
            db.add(user_to_update)
            db.commit() # Commit to get an ID
            db.refresh(user_to_update)
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=500, detail=str(e))
    
    user_to_update.name = patient_name
    user_to_update.age = age
    user_to_update.aadhar = aadhar
    user_to_update.abha_id = abha_id
    user_to_update.blood_group = blood_group
    user_to_update.sugar_level = sugar_level
    user_to_update.blood_pressure = blood_pressure
    user_to_update.allergic_tablets = allergic_tablets
    
    # Parse date appropriately
    try:
        user_to_update.scan_date = datetime.strptime(scan_date, "%Y-%m-%d").date()
    except ValueError:
        pass # Handle or log if date is poorly formatted

    if upload_path:
        user_to_update.scan_report_path = upload_path
        
    # We assign a default doctor for now
    if not user_to_update.doctor_name:
        user_to_update.doctor_name = "Dr. Smith" 

    try:
        db.commit()
        db.refresh(user_to_update)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

    return {"message": "Patient profile updated successfully", "patient": user_to_update.id, "is_new": is_new}

