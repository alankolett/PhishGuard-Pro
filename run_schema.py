import os
import psycopg2

def run():
    # Parse .env manually
    db_url = None
    with open('.env', 'r') as f:
        for line in f:
            if line.startswith('DATABASE_URL='):
                db_url = line.strip().split('=', 1)[1]
                break
                
    if not db_url:
        print("DATABASE_URL not found in .env")
        return

    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        with open('app/db/init_neon.sql', 'r') as f:
            sql = f.read()
            
        cur.execute(sql)
        conn.commit()
        print("Neon Schema initialized successfully!")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error initializing schema: {e}")

if __name__ == '__main__':
    run()
