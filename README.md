# AI Cloud Care - Smart Emergency & Digital Health Assistant

## Project Overview
This is a full-stack healthcare emergency prototype system built with:
- **Backend**: FastAPI (Python), SQLAlchemy, PostgreSQL
- **Frontend**: React (Vite), Tailwind CSS
- **Authentication**: JWT & Bcrypt
- **Features**: Role-based access, AI Symptom Checker, Emergency Mode, Doctor Dashboard.

## Prerequisites
- Python 3.9+
- Node.js 16+
- PostgreSQL Database

## Setup Instructions

### 1. Database Setup
Ensure your PostgreSQL database is running and the URL in `backend/database.py` is correct:
`postgresql://postgres:vairavan@localhost:5432/Health_db`

### 2. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Create and activate virtual environment (if not already done):
```bash
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Run the server:
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

### 3. Frontend Setup
Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:5173` (or similar).

## Usage
1. **Register**: Create a new account. By default, role is "patient".
2. **Login**: Use your email and password.
3. **Patient Features**: 
   - Check symptoms using AI.
   - View Emergency mode.
   - Manage Medicines.
4. **Doctor Features**:
   - To access Doctor Dashboard, you need a user with role="doctor".
   - You can manually update the role in the database for a user to "doctor" or "admin".

## Structure
- `backend/`: FastAPI application
- `frontend/`: React application

## Notes
- Emergency button simulates vitals.
- AI logic is rule-based for this prototype.
