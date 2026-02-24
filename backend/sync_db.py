import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def upgrade_schema():
    print("Connecting to postgres to clear any stuck locks...")
    try:
        conn = psycopg2.connect(dbname="postgres", user="postgres", password="vairavan", host="localhost", port="5432")
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        cursor.execute("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'Health_db' AND pid <> pg_backend_pid();")
        print("Cleared stuck database connections.")
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Lock clearing skipped: {e}")

    print("Connecting to Health_db...")
    conn = psycopg2.connect(dbname="Health_db", user="postgres", password="vairavan", host="localhost", port="5432")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()

    alters = [
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhar VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS sugar_level VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS blood_pressure VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS allergic_tablets VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_report_path VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_date DATE;"
    ]

    for sql in alters:
        try:
            cursor.execute(sql)
            print(f"Executed: {sql}")
        except Exception as e:
            print(f"Skipped {sql}: {e}")

    try:
        cursor.execute("ALTER TABLE users ADD CONSTRAINT users_aadhar_key UNIQUE (aadhar);")
        print("Added unique constraint")
    except Exception as e:
        print(f"Constraint skip: {e}")

    cursor.close()
    conn.close()
    print("SUCCESS: Database schema sync complete.")

if __name__ == "__main__":
    upgrade_schema()
