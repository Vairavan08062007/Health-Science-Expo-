from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import get_db
import auth

router = APIRouter(
    prefix="/admin",
    tags=["Admin Dashboard"]
)

def get_current_admin(current_user = Depends(auth.get_current_active_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized. Admin access only."
        )
    return current_user

@router.get("/dashboard-summary", response_model=schemas.AdminStatsOut)
def get_dashboard_summary(db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    users = db.query(models.StaffUser).all()
    total = len(users)
    doctors = sum(1 for u in users if u.role == "doctor")
    staff = sum(1 for u in users if u.role in ["nurse", "manager", "staff"])
    active = sum(1 for u in users if u.is_active)
    
    return {
        "total": total,
        "doctors": doctors,
        "staff": staff,
        "active": active
    }

@router.get("/users", response_model=List[schemas.AdminUserOut])
def get_users(db: Session = Depends(get_db), current_admin = Depends(get_current_admin)):
    staff_users = db.query(models.StaffUser).all()
    result = []
    for u in staff_users:
        result.append({
            "id": u.id,
            "username": u.email,
            "full_name": u.name,
            "role": u.role,
            "status": u.is_active
        })
    return result

@router.post("/users", response_model=schemas.AdminUserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: schemas.StaffCreate,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    if db.query(models.StaffUser).filter(models.StaffUser.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = auth.get_password_hash(payload.password)
    new_user = models.StaffUser(
        email=payload.email,
        name=payload.name,
        hashed_password=hashed_password,
        phone_number=payload.phone_number,
        role=payload.role.lower()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "id": new_user.id,
        "username": new_user.email,
        "full_name": new_user.name,
        "role": new_user.role,
        "status": new_user.is_active
    }

@router.patch("/users/{user_id}/toggle", response_model=schemas.AdminUserOut)
def toggle_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    user = db.query(models.StaffUser).filter(models.StaffUser.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    
    return {
        "id": user.id,
        "username": user.email,
        "full_name": user.name,
        "role": user.role,
        "status": user.is_active
    }
