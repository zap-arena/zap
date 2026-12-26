"""User persistence facade for the staged Postgres -> MongoDB migration.

MongoDB is the source of truth for user authentication whenever MONGODB_URL
is configured. A lightweight shadow row in the legacy Postgres `users` table
is kept best-effort (same 32-char hex id, dummy password hash) so existing
ForeignKey('users.id') constraints and SQLAlchemy relationships stay valid
until the remaining collections are migrated.
"""

import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Iterable, Optional

from sqlalchemy import func, select

import models
from database import SessionLocal
from mongo import ensure_user_indexes, get_mongo_db


class UserConflict(Exception):
    """Raised when email or college ID is already registered."""


@dataclass
class UserRecord:
    id: str
    college_id: Optional[str]
    name: str
    email: str
    role: str
    created_at: datetime
    password_hash: str = ""

    @property
    def collegeId(self) -> Optional[str]:
        """CamelCase alias so Pydantic `UserOut(from_attributes=True)` works."""
        return self.college_id


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _new_id() -> str:
    return uuid.uuid4().hex


def _mongo_enabled() -> bool:
    return get_mongo_db() is not None


def _from_mongo(doc: Optional[dict]) -> Optional[UserRecord]:
    if doc is None:
        return None
    created = doc.get("createdAt")
    if isinstance(created, str):
        created = datetime.fromisoformat(created)
    if not isinstance(created, datetime):
        created = _now()
    elif created.tzinfo is None:
        created = created.replace(tzinfo=timezone.utc)
    return UserRecord(
        id=str(doc["_id"]),
        college_id=doc.get("collegeId"),
        name=doc.get("name", ""),
        email=doc.get("email", ""),
        role=doc.get("role", "user"),
        created_at=created,
        password_hash=doc.get("passwordHash", ""),
    )


def _to_mongo(user: UserRecord) -> dict:
    return {
        "_id": user.id,
        "collegeId": user.college_id,
        "name": user.name,
        "email": user.email,
        "passwordHash": user.password_hash,
        "role": user.role,
        "createdAt": user.created_at,
    }


def _from_sql(user: Optional[models.User]) -> Optional[UserRecord]:
    if user is None:
        return None
    return UserRecord(
        id=user.id,
        college_id=user.college_id,
        name=user.name,
        email=user.email,
        role=user.role,
        created_at=user.created_at,
        password_hash=user.password_hash,
    )


def _sync_shadow(user: UserRecord) -> None:
    """Best-effort Postgres shadow row for FK compatibility; never used for auth."""
    if SessionLocal is None:
        return
    db = SessionLocal()
    try:
        if db.get(models.User, user.id) is None:
            db.add(
                models.User(
                    id=user.id,
                    college_id=user.college_id,
                    name=user.name,
                    email=user.email,
                    role=user.role,
                    created_at=user.created_at,
                    password_hash="!",  # auth always reads MongoDB when configured
                )
            )
            db.commit()
    except Exception:  # noqa: BLE001 - shadow sync must not block MongoDB auth
        db.rollback()
    finally:
        db.close()


def _users_collection():
    db = get_mongo_db()
    if db is None:
        return None
    return db["users"]


def init_user_store() -> None:
    """Prepare indexes on startup (MongoDB mode only)."""
    db = get_mongo_db()
    if db is not None:
        ensure_user_indexes(db)


def get_user_by_id(user_id: str, *, include_password: bool = False) -> Optional[UserRecord]:
    coll = _users_collection()
    if coll is not None:
        user = _from_mongo(coll.find_one({"_id": user_id}))
        return user if include_password or user is None else UserRecord(**{**user.__dict__, "password_hash": ""})
    if SessionLocal is None:
        return None
    db = SessionLocal()
    try:
        return _from_sql(db.get(models.User, user_id))
    finally:
        db.close()


def get_user_by_email(email: str, *, include_password: bool = False) -> Optional[UserRecord]:
    email_lower = email.strip().lower()
    coll = _users_collection()
    if coll is not None:
        user = _from_mongo(coll.find_one({"email": email_lower}))
        return user if include_password or user is None else UserRecord(**{**user.__dict__, "password_hash": ""})
    if SessionLocal is None:
        return None
    db = SessionLocal()
    try:
        return _from_sql(db.scalar(select(models.User).where(models.User.email == email_lower)))
    finally:
        db.close()


def get_user_by_college_id(college_id: str) -> Optional[UserRecord]:
    college_upper = college_id.strip().upper()
    coll = _users_collection()
    if coll is not None:
        return _from_mongo(coll.find_one({"collegeId": college_upper}))
    if SessionLocal is None:
        return None
    db = SessionLocal()
    try:
        return _from_sql(db.scalar(select(models.User).where(models.User.college_id == college_upper)))
    finally:
        db.close()


def get_users_by_ids(user_ids: Iterable[str]) -> dict[str, UserRecord]:
    ids = list({uid for uid in user_ids if uid})
    if not ids:
        return {}
    coll = _users_collection()
    if coll is not None:
        return {u.id: u for u in (_from_mongo(d) for d in coll.find({"_id": {"$in": ids}})) if u}
    if SessionLocal is None:
        return {}
    db = SessionLocal()
    try:
        rows = db.scalars(select(models.User).where(models.User.id.in_(ids))).all()
        return {u.id: u for u in (_from_sql(r) for r in rows) if u}
    finally:
        db.close()


def list_users(user_ids: Optional[Iterable[str]] = None) -> list[UserRecord]:
    coll = _users_collection()
    if coll is not None:
        query = {"_id": {"$in": list(set(user_ids))}} if user_ids is not None else {}
        docs = coll.find(query).sort("createdAt", -1)
        return [u for u in (_from_mongo(d) for d in docs) if u]
    if SessionLocal is None:
        return []
    db = SessionLocal()
    try:
        query = select(models.User)
        if user_ids is not None:
            query = query.where(models.User.id.in_(list(set(user_ids))))
        rows = db.scalars(query.order_by(models.User.created_at.desc())).all()
        return [u for u in (_from_sql(r) for r in rows) if u]
    finally:
        db.close()


def count_users() -> int:
    coll = _users_collection()
    if coll is not None:
        return coll.count_documents({})
    if SessionLocal is None:
        return 0
    db = SessionLocal()
    try:
        return db.scalar(select(func.count(models.User.id))) or 0
    finally:
        db.close()


def create_user(
    *,
    college_id: Optional[str],
    name: str,
    email: str,
    password_hash: str,
    role: str = "user",
) -> UserRecord:
    """Insert a new user; raises UserConflict on duplicate email or college ID."""
    email_lower = email.strip().lower()
    college_upper = college_id.strip().upper() if college_id and college_id.strip() else None

    coll = _users_collection()
    if coll is not None:
        try:
            ensure_user_indexes(get_mongo_db())
        except Exception:  # noqa: BLE001 - indexes may already be built by startup
            pass
        if coll.find_one({"email": email_lower}):
            raise UserConflict("An account with this email already exists")
        if college_upper and coll.find_one({"collegeId": college_upper}):
            raise UserConflict("An account with this College ID already exists")
        record = UserRecord(
            id=_new_id(),
            college_id=college_upper,
            name=name.strip(),
            email=email_lower,
            role=role,
            created_at=_now(),
            password_hash=password_hash,
        )
        try:
            coll.insert_one(_to_mongo(record))
        except Exception as exc:  # noqa: BLE001 - map duplicate-key races to 409
            if "E11000" in str(exc):
                raise UserConflict("An account with this email or College ID already exists") from exc
            raise
        _sync_shadow(record)
        return UserRecord(**{**record.__dict__, "password_hash": ""})

    # Legacy SQL mode
    if SessionLocal is None:
        raise RuntimeError("Neither MONGODB_URL nor DATABASE_URL is configured")
    db = SessionLocal()
    try:
        if db.scalar(select(models.User).where(models.User.email == email_lower)):
            raise UserConflict("An account with this email already exists")
        if college_upper and db.scalar(select(models.User).where(models.User.college_id == college_upper)):
            raise UserConflict("An account with this College ID already exists")
        user = models.User(
            college_id=college_upper,
            name=name.strip(),
            email=email_lower,
            password_hash=password_hash,
            role=role,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return _from_sql(user)
    finally:
        db.close()


def ensure_admin(email: str, password: str) -> None:
    """Bootstrap the admin account in the active user store (idempotent)."""
    from security import hash_password

    email_lower = email.strip().lower()
    existing = get_user_by_email(email_lower)
    if existing is not None:
        if _mongo_enabled():
            _sync_shadow(existing)
        return
    create_user(
        college_id=None,
        name="Administrator",
        email=email_lower,
        password_hash=hash_password(password),
        role="admin",
    )
