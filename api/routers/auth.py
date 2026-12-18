import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from deps import get_current_user
from mailer import RESET_TOKEN_EXPIRE_MINUTES, send_password_reset_email
from security import (
    create_access_token,
    generate_reset_token,
    hash_password,
    hash_reset_token,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=schemas.AuthResponse)
def register(payload: schemas.RegisterRequest, db: Session = Depends(get_db)):
    college_id_upper = payload.collegeId.strip().upper()
    
    # Check email
    existing_email = db.scalar(select(models.User).where(models.User.email == payload.email.lower()))
    if existing_email:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    # Check college ID
    existing_college_id = db.scalar(select(models.User).where(models.User.college_id == college_id_upper))
    if existing_college_id:
        raise HTTPException(status_code=409, detail="An account with this College ID already exists")

    user = models.User(
        college_id=college_id_upper,
        name=payload.name.strip(),
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role="user",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return {"token": token, "user": user}


@router.post("/login", response_model=schemas.AuthResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(models.User).where(models.User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user.id, user.role)
    
    # Log the login event
    db.add(models.ContestActivityLog(
        user_id=user.id,
        event_type="LOGIN",
        client_event_id=str(uuid.uuid4())
    ))
    db.commit()

    return {"token": token, "user": user}


@router.post("/forgot-password", response_model=schemas.ForgotPasswordResponse)
def forgot_password(payload: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    generic_response = schemas.ForgotPasswordResponse(
        ok=True,
        message="If an account exists for that email, a password reset link has been sent.",
    )
    email = payload.email.lower()
    user = db.scalar(select(models.User).where(models.User.email == email))
    if not user:
        return generic_response

    now = datetime.now(timezone.utc)
    # A new request replaces any previously issued reset links for this user.
    db.execute(
        delete(models.PasswordResetToken).where(models.PasswordResetToken.user_id == user.id)
    )
    token = generate_reset_token()
    db.add(
        models.PasswordResetToken(
            user_id=user.id,
            token_hash=hash_reset_token(token),
            expires_at=now + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES),
        )
    )
    db.commit()

    try:
        send_password_reset_email(user.email, user.name, token)
    except Exception as exc:  # noqa: BLE001 - never reveal delivery details to the caller
        print(
            f"[password-reset] failed to send email to {user.email}: {exc.__class__.__name__}: {exc}",
            flush=True,
        )

    return generic_response


@router.post("/reset-password")
def reset_password(payload: schemas.ResetPasswordRequest, db: Session = Depends(get_db)):
    token_hash = hash_reset_token(payload.token.strip())
    reset_row = db.scalar(
        select(models.PasswordResetToken).where(
            models.PasswordResetToken.token_hash == token_hash
        )
    )
    now = datetime.now(timezone.utc)
    expired = True
    if reset_row is not None and reset_row.used_at is None:
        expires_at = reset_row.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        expired = expires_at <= now

    if reset_row is None or expired:
        raise HTTPException(
            status_code=400,
            detail="This reset link is invalid or has expired. Please request a new one.",
        )

    user = db.get(models.User, reset_row.user_id)
    if user is None:
        raise HTTPException(
            status_code=400,
            detail="This reset link is invalid or has expired. Please request a new one.",
        )

    user.password_hash = hash_password(payload.password)
    reset_row.used_at = now
    # Invalidate every other outstanding token for this user.
    db.execute(
        delete(models.PasswordResetToken).where(
            models.PasswordResetToken.user_id == user.id,
            models.PasswordResetToken.id != reset_row.id,
        )
    )
    db.add(
        models.ContestActivityLog(
            user_id=user.id,
            event_type="PASSWORD_RESET",
            client_event_id=str(uuid.uuid4()),
        )
    )
    db.commit()
    return {"ok": True, "message": "Password reset successfully."}

@router.post("/logout")
def logout(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.add(models.ContestActivityLog(
        user_id=user.id,
        event_type="LOGOUT",
        client_event_id=str(uuid.uuid4())
    ))
    db.commit()
    return {"ok": True}


@router.get("/me", response_model=schemas.UserOut)
def me(user: models.User = Depends(get_current_user)):
    return user
