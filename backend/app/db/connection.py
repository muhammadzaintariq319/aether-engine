# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Use SQLite for local development so Docker isn't required
DB_URL = os.getenv("DATABASE_URL", "sqlite:///./aether_engine.db")

engine = create_engine(DB_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
