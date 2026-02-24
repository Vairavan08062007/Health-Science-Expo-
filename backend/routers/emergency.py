from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import database, schemas, models, auth

router = APIRouter(
    prefix="/emergency",
    tags=["Emergency"]
)

@router.get("/summary")
def get_emergency_summary(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    last_triage = db.query(models.TriageLog).filter(models.TriageLog.user_id == current_user.id).order_by(models.TriageLog.date.desc()).first()
    
    return {
        "user": {
            "name": current_user.name,
            "health_id": current_user.health_id,
            "blood_group": current_user.blood_group,
            "allergies": current_user.allergies,
            "diseases": current_user.diseases,
        },
        "last_risk": {
            "score": last_triage.risk_score if last_triage else 0,
            "level": last_triage.risk_level if last_triage else "UNKNOWN"
        },
        "vitals": {
            "heart_rate": "104 bpm",
            "oxygen": "92%",
            "temperature": "100°F"
        }
    }
