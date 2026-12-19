from datetime import datetime, timedelta, timezone
import json
import threading
from typing import Optional

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

import models
from database import SessionLocal, engine
from deps import get_optional_user

router = APIRouter(tags=["presence"])

PRESENCE_TTL_SECONDS = 60
_table_ready = False
_table_lock = threading.Lock()
_mem_lock = threading.Lock()
_mem_sessions: dict[str, datetime] = {}


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)


def _ensure_table():
    global _table_ready
    if _table_ready or engine is None:
        return
    with _table_lock:
        if _table_ready:
            return
        try:
            models.ActivePresence.__table__.create(bind=engine, checkfirst=True)
            _table_ready = True
        except Exception:  # noqa: BLE001
            pass


def _mem_heartbeat(session_id: str) -> int:
    now = _now_utc()
    cutoff = now - timedelta(seconds=PRESENCE_TTL_SECONDS)
    with _mem_lock:
        expired = [k for k, ts in _mem_sessions.items() if ts < cutoff]
        for k in expired:
            _mem_sessions.pop(k, None)
        _mem_sessions[session_id] = now
        return max(1, len(_mem_sessions))


def _mem_leave(session_id: str) -> int:
    now = _now_utc()
    cutoff = now - timedelta(seconds=PRESENCE_TTL_SECONDS)
    with _mem_lock:
        _mem_sessions.pop(session_id, None)
        expired = [k for k, ts in _mem_sessions.items() if ts < cutoff]
        for k in expired:
            _mem_sessions.pop(k, None)
        return len(_mem_sessions)


def _mem_count() -> int:
    now = _now_utc()
    cutoff = now - timedelta(seconds=PRESENCE_TTL_SECONDS)
    with _mem_lock:
        expired = [k for k, ts in _mem_sessions.items() if ts < cutoff]
        for k in expired:
            _mem_sessions.pop(k, None)
        return len(_mem_sessions)


class PresenceHeartbeatPayload(BaseModel):
    sessionId: str = Field(..., min_length=4, max_length=64)
    path: str = Field(default="/", max_length=160)


def _get_optional_db():
    if SessionLocal is None:
        yield None
        return
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/api/presence/heartbeat")
def presence_heartbeat(
    payload: PresenceHeartbeatPayload,
    db: Optional[Session] = Depends(_get_optional_db),
    current_user: Optional[models.User] = Depends(get_optional_user),
):
    """Upsert caller session TTL in Postgres (cross-serverless safe) and return live online count."""
    sid = payload.sessionId.strip()
    mem_cnt = _mem_heartbeat(sid)
    if db is None:
        return {"onlineCount": mem_cnt}
    _ensure_table()

    now = _now_utc()
    cutoff = now - timedelta(seconds=PRESENCE_TTL_SECONDS)
    try:
        db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen < cutoff
        ).delete(synchronize_session=False)

        row = db.get(models.ActivePresence, sid)
        if row is None:
            row = models.ActivePresence(
                session_id=sid,
                user_id=current_user.id if current_user else None,
                current_path=payload.path[:160],
                last_seen=now,
            )
            db.add(row)
        else:
            row.last_seen = now
            row.current_path = payload.path[:160]
            if current_user is not None:
                row.user_id = current_user.id

        db.commit()
        count = db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen >= cutoff
        ).count()
        return {"onlineCount": max(1, int(count))}
    except Exception:  # noqa: BLE001 - fall back to process memory if DB is temporarily offline
        db.rollback()
        return {"onlineCount": mem_cnt}


@router.post("/api/presence/leave")
async def presence_leave(
    request: Request,
    db: Optional[Session] = Depends(_get_optional_db),
):
    """Remove session immediately on pagehide/tab close so online count drops cleanly."""
    sid = ""
    try:
        raw_bytes = await request.body()
        if raw_bytes:
            data = json.loads(raw_bytes.decode("utf-8"))
            if isinstance(data, dict):
                sid = str(data.get("sessionId", "")).strip()[:64]
    except Exception:  # noqa: BLE001
        sid = ""

    if not sid:
        return {"onlineCount": _mem_count()}

    mem_cnt = _mem_leave(sid)
    if db is None:
        return {"onlineCount": mem_cnt}
    _ensure_table()
    cutoff = _now_utc() - timedelta(seconds=PRESENCE_TTL_SECONDS)
    try:
        db.query(models.ActivePresence).filter(
            models.ActivePresence.session_id == sid
        ).delete(synchronize_session=False)
        db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen < cutoff
        ).delete(synchronize_session=False)
        db.commit()
        count = db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen >= cutoff
        ).count()
        return {"onlineCount": int(count)}
    except Exception:  # noqa: BLE001
        db.rollback()
        return {"onlineCount": mem_cnt}


@router.get("/api/presence/online")
def get_online_count(db: Optional[Session] = Depends(_get_optional_db)):
    """Return total active users across the platform within the last 60 seconds."""
    if db is None:
        return {"onlineCount": _mem_count()}
    _ensure_table()
    cutoff = _now_utc() - timedelta(seconds=PRESENCE_TTL_SECONDS)
    try:
        db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen < cutoff
        ).delete(synchronize_session=False)
        db.commit()
        count = db.query(models.ActivePresence).filter(
            models.ActivePresence.last_seen >= cutoff
        ).count()
        return {"onlineCount": int(count)}
    except Exception:  # noqa: BLE001
        db.rollback()
        return {"onlineCount": _mem_count()}
