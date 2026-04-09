from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from db.supabase_client import get_client

router = APIRouter()

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/register")
async def register(req: RegisterRequest):
    supabase = get_client()
    try:
        res = supabase.auth.sign_up({
            "email": req.email,
            "password": req.password,
            "options": {"data": {"full_name": req.full_name}}
        })
        return {"user": res.user, "session": res.session}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(req: LoginRequest):
    supabase = get_client()
    try:
        res = supabase.auth.sign_in_with_password({"email": req.email, "password": req.password})
        return {"user": res.user, "session": res.session, "access_token": res.session.access_token}
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@router.post("/logout")
async def logout():
    supabase = get_client()
    supabase.auth.sign_out()
    return {"message": "Logged out successfully"}
