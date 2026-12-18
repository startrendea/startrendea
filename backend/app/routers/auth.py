from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.db import get_db
from app.models.models import User, UserRole
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    full_name: str = ""

class LoginIn(BaseModel):
    email: EmailStr
    password: str

@router.post("/register")
def register(data: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email.lower()).first():
        raise HTTPException(400, "Email already registered")
    if len(data.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    u = User(email=data.email.lower(), password_hash=hash_password(data.password), full_name=data.full_name, role=UserRole.customer)
    db.add(u); db.commit(); db.refresh(u)
    token = create_access_token({"sub": str(u.id), "role": u.role.value})
    return {"access_token": token, "user": {"id": u.id, "email": u.email, "role": u.role.value, "full_name": u.full_name}}

@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    u = db.query(User).filter(User.email == data.email.lower()).first()
    if not u or not verify_password(data.password, u.password_hash):
        raise HTTPException(401, "Invalid email or password")
    token = create_access_token({"sub": str(u.id), "role": u.role.value})
    return {"access_token": token, "user": {"id": u.id, "email": u.email, "role": u.role.value, "full_name": u.full_name}}
