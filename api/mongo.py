"""MongoDB connection for the staged database migration.

`MONGODB_URL` (in untracked .env / platform env) points at the new database.
When unset, the user store falls back to the legacy SQLAlchemy `users` table
so local environments without MongoDB keep working.
"""

import os
from typing import Optional

from pymongo import ASCENDING, MongoClient
from pymongo.database import Database

_client: Optional[MongoClient] = None
_client_uri: Optional[str] = None


def reset_client() -> None:
    """Close and forget the cached client (used by tests / config reloads)."""
    global _client, _client_uri
    if _client is not None:
        _client.close()
    _client = None
    _client_uri = None


def get_mongo_db() -> Optional[Database]:
    """Return the configured MongoDB database, or None when not configured."""
    global _client, _client_uri
    uri = os.getenv("MONGODB_URL", "").strip()
    if not uri:
        return None
    if _client is None or _client_uri != uri:
        if _client is not None:
            _client.close()
        # mongodb+srv:// enables TLS and SRV resolution automatically.
        _client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        _client_uri = uri
    db_name = os.getenv("MONGODB_DB", "zap").strip() or "zap"
    return _client[db_name]


def ensure_user_indexes(db: Database) -> None:
    """Create unique auth indexes on `users`.

    collegeId is sparse because bootstrap admins have no college ID.
    """
    users = db["users"]
    users.create_index([("email", ASCENDING)], unique=True)
    users.create_index([("collegeId", ASCENDING)], unique=True, sparse=True)
