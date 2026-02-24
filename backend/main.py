from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, patients, triage, emergency, medicines, dashboard, doctor, admin, staffdashboard
import database, models
import os
from fastapi.staticfiles import StaticFiles

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
SCAN_FOLDER = os.path.join(UPLOAD_FOLDER, "scans")
os.makedirs(SCAN_FOLDER, exist_ok=True)

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="AI Cloud Care API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(triage.router)
app.include_router(emergency.router)
app.include_router(medicines.router)
app.include_router(dashboard.router)
app.include_router(doctor.router)
app.include_router(admin.router)
app.include_router(staffdashboard.router)

app.mount(
    "/files",
    StaticFiles(directory=UPLOAD_FOLDER),
    name="files"
)

@app.get("/")
def read_root():
    return {"message": "AI Cloud Care API is running"}
