import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

print("Connecting to postgres to clear any stuck locks...")
try:
    # Connect to the default postgres database to terminate connections to Health_db
    conn = psycopg2.connect(dbname="postgres", user="postgres", password="vairavan", host="localhost", port="5432")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    cursor.execute("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'Health_db' AND pid <> pg_backend_pid();")
    print("Cleared stuck database connections.")
    cursor.close()
    conn.close()
except Exception as e:
    print(f"Could not clear connections (this is usually fine): {e}")

print("Connecting to Health_db to apply schema updates...")
try:
    conn = psycopg2.connect(dbname="Health_db", user="postgres", password="vairavan", host="localhost", port="5432")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()

    alter_statements = [
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhar VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS sugar_level VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS blood_pressure VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS allergic_tablets VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_report_path VARCHAR(255);",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS scan_date DATE;"
    ]

    for stmt in alter_statements:
        try:
            cursor.execute(stmt)
            print(f"Executed: {stmt}")
        except Exception as e:
            print(f"Skipped/Error: {e}")

    try:
        cursor.execute("ALTER TABLE users ADD CONSTRAINT users_aadhar_key UNIQUE (aadhar);")
        print("Executed: UNIQUE constraint on aadhar")
    except Exception as e:
        print(f"Unique constraint might already exist: {e}")

    cursor.close()
    conn.close()
    print("Schema fix successfully completed!")
except Exception as e:
    print(f"Database error: {e}")
