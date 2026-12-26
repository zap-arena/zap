"""One-time backfill of legacy Postgres `users` rows into MongoDB.

Idempotent: existing MongoDB users (matched by _id or email) are left untouched,
so password hashes, roles and IDs from the old database are preserved and
existing accounts can sign in against MongoDB without re-registering.

Usage (from repo root):
    api/.venv/bin/python api/migrate_users_to_mongo.py
"""

import os
import sys
from datetime import datetime, timezone

from dotenv import load_dotenv

_API_DIR = os.path.dirname(os.path.abspath(__file__))
_ROOT_DIR = os.path.dirname(_API_DIR)
sys.path.insert(0, _API_DIR)

load_dotenv(os.path.join(_API_DIR, ".env"))
load_dotenv(os.path.join(_ROOT_DIR, ".env"))

from pymongo.errors import PyMongoError  # noqa: E402

import models  # noqa: E402
from database import SessionLocal  # noqa: E402
from mongo import ensure_user_indexes, get_mongo_db  # noqa: E402

SKIP_HASHES = {"", "!"}  # compatibility shadow rows never held real credentials


def main() -> None:
    db = get_mongo_db()
    if db is None:
        raise SystemExit("MONGODB_URL is not configured")
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not configured")

    users = db["users"]
    ensure_user_indexes(db)

    session = SessionLocal()
    copied = skipped = 0
    try:
        for user in session.query(models.User).all():
            if user.password_hash in SKIP_HASHES:
                skipped += 1
                continue
            created = user.created_at
            if created.tzinfo is None:
                created = created.replace(tzinfo=timezone.utc)
            doc = {
                "_id": user.id,
                "collegeId": user.college_id,
                "name": user.name,
                "email": user.email.lower(),
                "passwordHash": user.password_hash,
                "role": user.role,
                "createdAt": created,
            }
            if users.find_one({"$or": [{"_id": user.id}, {"email": doc["email"]}]}):
                skipped += 1
                continue
            try:
                users.insert_one(doc)
                copied += 1
            except PyMongoError as exc:
                if "E11000" in str(exc):
                    skipped += 1
                else:
                    raise
    finally:
        session.close()

    print(f"Users copied to MongoDB: {copied}; skipped (existing or shadow): {skipped}")


if __name__ == "__main__":
    main()
