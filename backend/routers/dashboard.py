from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import database, schemas, models, auth

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("/stats")
def get_dashboard_stats(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role != "doctor" and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    total_patients = db.query(models.User).filter(models.User.role == "patient").count()
    
    # Find high risk log count (unique users)
    # This is a simplified check
    high_risk_cases = db.query(models.TriageLog).filter(models.TriageLog.risk_level == "HIGH").count()
    
    return {
        "total_patients": total_patients,
        "high_risk_cases": high_risk_cases,
        "emergency_alerts": 3 # Mock data
    }

@router.get("/patients")
def get_patient_list(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role != "doctor" and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    patients = db.query(models.User).filter(models.User.role == "patient").all()
    results = []
    for p in patients:
        last_triage = db.query(models.TriageLog).filter(models.TriageLog.user_id == p.id).order_by(models.TriageLog.date.desc()).first()
        results.append({
            "id": p.id,
            "name": p.name,
            "health_id": p.health_id,
            "risk_level": last_triage.risk_level if last_triage else "UNKNOWN",
            "last_checkup": last_triage.date if last_triage else None
        })
    return results
