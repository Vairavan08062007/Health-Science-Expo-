from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import database, schemas, models, auth

router = APIRouter(
    prefix="/medicines",
    tags=["Medicines"]
)

@router.get("/", response_model=List[schemas.MedicineResponse])
def get_medicines(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    return db.query(models.Medicine).filter(models.Medicine.user_id == current_user.id).all()

@router.post("/", response_model=schemas.MedicineResponse)
def add_medicine(
    medicine: schemas.MedicineCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    new_med = models.Medicine(
        user_id=current_user.id,
        medicine_name=medicine.medicine_name,
        time=medicine.time
    )
    db.add(new_med)
    db.commit()
    db.refresh(new_med)
    return new_med

@router.put("/{med_id}/status")
def update_status(
    med_id: int,
    status: str,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    med = db.query(models.Medicine).filter(models.Medicine.id == med_id, models.Medicine.user_id == current_user.id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    med.status = status
    db.commit()
    return {"message": "Status updated"}
