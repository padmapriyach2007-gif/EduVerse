import os
import secrets
from urllib.parse import urlencode

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from auth import (
    clear_session_cookie,
    create_session_token,
    get_current_user,
    hash_password,
    set_session_cookie,
    validate_password_strength,
    verify_password,
)
from database import Base, engine, get_db
from models import User

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000").rstrip("/")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "").strip()
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID", "").strip()
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET", "").strip()

app = FastAPI(title="Eduverse Authentication API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)
    remember_me: bool = False


class SignupRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str = Field(min_length=8, max_length=128)
    accept_terms: bool


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "auth_provider": user.auth_provider,
        "xp": user.xp,
        "streak": user.streak,
    }


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "eduverse-auth"}


@app.post("/api/auth/signup", status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, response: Response, db: Session = Depends(get_db)):
    if not payload.accept_terms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You must accept the Terms and Conditions to create an account.",
        )

    if payload.password != payload.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password and Confirm Password do not match.",
        )

    strength_error = validate_password_strength(payload.password)
    if strength_error:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=strength_error)

    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        auth_provider="local",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_session_token(user.id, remember_me=True)
    set_session_cookie(response, token, remember_me=True)
    return {"message": "Account created successfully.", "user": serialize_user(user)}


@app.post("/api/auth/login")
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    token = create_session_token(user.id, remember_me=payload.remember_me)
    set_session_cookie(response, token, remember_me=payload.remember_me)
    return {"message": "Signed in successfully.", "user": serialize_user(user)}


@app.post("/api/auth/logout")
def logout(response: Response):
    clear_session_cookie(response)
    return {"message": "Signed out successfully."}


@app.get("/api/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return {"user": serialize_user(current_user)}


@app.get("/api/auth/oauth/providers")
def oauth_providers():
    return {
        "google": bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET),
        "github": bool(GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET),
    }


@app.get("/api/auth/oauth/google/start")
def google_oauth_start():
    if not (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Google OAuth is not configured. Set GOOGLE_CLIENT_ID and "
                "GOOGLE_CLIENT_SECRET in backend/.env to enable Google sign-in."
            ),
        )

    state = secrets.token_urlsafe(24)
    params = urlencode(
        {
            "client_id": GOOGLE_CLIENT_ID,
            "redirect_uri": f"{BACKEND_URL}/api/auth/oauth/google/callback",
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "select_account",
            "state": state,
        }
    )
    return {"authorization_url": f"https://accounts.google.com/o/oauth2/v2/auth?{params}"}


@app.get("/api/auth/oauth/google/callback")
async def google_oauth_callback(
    code: str = Query(...),
    db: Session = Depends(get_db),
):
    if not (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET):
        return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=google_not_configured")

    async with httpx.AsyncClient(timeout=15.0) as client:
        token_res = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": f"{BACKEND_URL}/api/auth/oauth/google/callback",
                "grant_type": "authorization_code",
            },
        )
        if token_res.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=google_token_exchange_failed")

        access_token = token_res.json().get("access_token")
        user_res = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if user_res.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=google_userinfo_failed")

        info = user_res.json()

    email = (info.get("email") or "").strip().lower()
    if not email:
        return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=google_email_missing")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            full_name=info.get("name") or email.split("@")[0],
            email=email,
            auth_provider="google",
            provider_id=info.get("sub"),
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    session_token = create_session_token(user.id, remember_me=True)
    redirect = RedirectResponse(f"{FRONTEND_URL}/dashboard")
    set_session_cookie(redirect, session_token, remember_me=True)
    return redirect


@app.get("/api/auth/oauth/github/start")
def github_oauth_start():
    if not (GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "GitHub OAuth is not configured. Set GITHUB_CLIENT_ID and "
                "GITHUB_CLIENT_SECRET in backend/.env to enable GitHub sign-in."
            ),
        )

    state = secrets.token_urlsafe(24)
    params = urlencode(
        {
            "client_id": GITHUB_CLIENT_ID,
            "redirect_uri": f"{BACKEND_URL}/api/auth/oauth/github/callback",
            "scope": "read:user user:email",
            "state": state,
        }
    )
    return {"authorization_url": f"https://github.com/login/oauth/authorize?{params}"}


@app.get("/api/auth/oauth/github/callback")
async def github_oauth_callback(
    code: str = Query(...),
    db: Session = Depends(get_db),
):
    if not (GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET):
        return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=github_not_configured")

    async with httpx.AsyncClient(timeout=15.0) as client:
        token_res = await client.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": GITHUB_CLIENT_ID,
                "client_secret": GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": f"{BACKEND_URL}/api/auth/oauth/github/callback",
            },
        )
        if token_res.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=github_token_exchange_failed")

        access_token = token_res.json().get("access_token")
        if not access_token:
            return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=github_token_missing")

        headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/json"}
        profile_res = await client.get("https://api.github.com/user", headers=headers)
        emails_res = await client.get("https://api.github.com/user/emails", headers=headers)
        if profile_res.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=github_userinfo_failed")

        profile = profile_res.json()
        email = (profile.get("email") or "").strip().lower()
        if not email and emails_res.status_code == 200:
            primary = next(
                (e for e in emails_res.json() if e.get("primary") and e.get("verified")),
                None,
            )
            if primary:
                email = primary["email"].strip().lower()

    if not email:
        return RedirectResponse(f"{FRONTEND_URL}/auth?oauth_error=github_email_missing")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            full_name=profile.get("name") or profile.get("login") or email.split("@")[0],
            email=email,
            auth_provider="github",
            provider_id=str(profile.get("id")),
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    session_token = create_session_token(user.id, remember_me=True)
    redirect = RedirectResponse(f"{FRONTEND_URL}/dashboard")
    set_session_cookie(redirect, session_token, remember_me=True)
    return redirect
