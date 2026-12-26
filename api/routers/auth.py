import uuid

from fastapi import APIRouter, Depends, HTTPException

import models
import schemas
import user_store
from database import SessionLocal
from deps import get_current_user
from security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _log_event(user_id: str, event_type: str) -> None:
    """Best-effort activity log in Postgres (auth itself lives in MongoDB)."""
    if SessionLocal is None:
        return
    db = SessionLocal()
    try:
        db.add(
            models.ContestActivityLog(
                user_id=user_id,
                event_type=event_type,
                client_event_id=str(uuid.uuid4()),
            )
        )
        db.commit()
    except Exception:  # noqa: BLE001 - logging must never break authentication
        db.rollback()
    finally:
        db.close()


@router.post("/register", response_model=schemas.AuthResponse)
def register(payload: schemas.RegisterRequest):
    college_id_upper = payload.collegeId.strip().upper()
    try:
        user = user_store.create_user(
            college_id=college_id_upper,
            name=payload.name.strip(),
            email=payload.email.lower(),
            password_hash=hash_password(payload.password),
            role="user",
        )
    except user_store.UserConflict as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    token = create_access_token(user.id, user.role)
    return {"token": token, "user": user}


@router.post("/login", response_model=schemas.AuthResponse)
def login(payload: schemas.LoginRequest):
    user = user_store.get_user_by_email(payload.email.lower(), include_password=True)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user.id, user.role)
    _log_event(user.id, "LOGIN")
    return {"token": token, "user": user}


@router.post("/logout")
def logout(user: user_store.UserRecord = Depends(get_current_user)):
    _log_event(user.id, "LOGOUT")
    return {"ok": True}


@router.get("/me", response_model=schemas.UserOut)
def me(user: user_store.UserRecord = Depends(get_current_user)):
    return user
