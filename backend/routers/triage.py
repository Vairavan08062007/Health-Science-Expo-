from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import database, schemas, models, auth

router = APIRouter(
    prefix="/triage",
    tags=["Triage"]
)

@router.post("/check", response_model=schemas.TriageResponse)
def check_symptoms(
    triage_data: schemas.TriageCreate, 
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    symptoms_list = [s.strip().lower() for s in triage_data.symptoms.split(',')]
    risk_score = 0
    
    # AI Scoring Logic
    if "chest pain" in symptoms_list: risk_score += 50
    if "sweating" in symptoms_list: risk_score += 20
    if "breathlessness" in symptoms_list: risk_score += 30
    if "fever" in symptoms_list: risk_score += 10
    
    # check history (mock behavior based on text search in diseases)
    if current_user.diseases and "diabetes" in current_user.diseases.lower():
        risk_score += 10
        
    if current_user.age and current_user.age > 60:
        risk_score += 20
        
    # Determine Level
    if risk_score <= 30:
        risk_level = "LOW"
    elif risk_score <= 70:
        risk_level = "MEDIUM"
    else:
        risk_level = "HIGH"
        
    new_log = models.TriageLog(
        user_id=current_user.id,
        symptoms=triage_data.symptoms,
        risk_score=risk_score,
        risk_level=risk_level
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    
    return new_log

@router.get("/history", response_model=list[schemas.TriageResponse])
def get_history(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    return db.query(models.TriageLog).filter(models.TriageLog.user_id == current_user.id).order_by(models.TriageLog.date.desc()).all()
