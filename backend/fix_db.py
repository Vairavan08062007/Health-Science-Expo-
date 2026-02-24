import sys
sys.path.append('d:/Health/backend')
from sqlalchemy import text
from database import engine

alter_statements = [
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhar VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS sugar_level VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS blood_pressure VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS allergic_tablets VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_report_path VARCHAR(255);",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_date DATE;"
]

with engine.begin() as conn:
    for stmt in alter_statements:
        try:
            conn.execute(text(stmt))
            print(f"Executed: {stmt}")
        except Exception as e:
            print(f"Skipped {stmt}: {e}")
            
    try:
        conn.execute(text("ALTER TABLE users ADD CONSTRAINT users_aadhar_key UNIQUE (aadhar);"))
        print("Added unique constraint on aadhar")
    except Exception as e:
        print(f"Constraint might already exist: {e}")

print("Schema fix complete!")
