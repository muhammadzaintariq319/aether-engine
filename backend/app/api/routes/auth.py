# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.connection import get_db
from app.db.models import User
import uuid

router = APIRouter()

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

from sqlalchemy.exc import IntegrityError

@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    try:
        email_user = db.query(User).filter(User.email == user.email).first()
        if email_user:
            raise HTTPException(status_code=400, detail="Email already registered")
            
        username_user = db.query(User).filter(User.username == user.username).first()
        if username_user:
            raise HTTPException(status_code=400, detail="Username already taken")
        
        # Mock password hashing for now
        fake_hashed_password = user.password + "notreallyhashed"
        new_user = User(username=user.username, email=user.email, password_hash=fake_hashed_password)
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {"message": "User created successfully", "token": f"mock-jwt-token-{uuid.uuid4()}"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    # The frontend passes the email in the 'username' field
    db_user = db.query(User).filter((User.email == user.username) | (User.username == user.username)).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found. Please sign up first.")
    
    # Mock password verification
    if db_user.password_hash != user.password + "notreallyhashed":
        raise HTTPException(status_code=401, detail="Incorrect password")
        
    return {"message": "Login successful", "token": f"mock-jwt-token-{uuid.uuid4()}", "username": db_user.username}
