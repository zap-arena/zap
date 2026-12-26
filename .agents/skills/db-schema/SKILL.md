---
name: db-schema
description: >-
  Use when changing api/models.py, adding columns/tables/constraints, writing
  Alembic revisions, or debugging data integrity and migrations.
---

# Database Schema & Migrations

Use this skill whenever the persistence layer changes: new models/columns, indexes,
constraints, seeds, or a suspected data-integrity bug.

## Staged MongoDB migration (`feat/db-migration`)

- `MONGODB_URL` (untracked `.env`, never commit credentials) makes MongoDB `zap.users`
  the source of truth for **user authentication** (`api/mongo.py`, `api/user_store.py`).
  Auth flows and all user reads go through `user_store`; direct `models.User` queries
  in routers are gone.
- A best-effort Postgres shadow row with the same 32-char `_id` and dummy
  `password_hash="!"` keeps existing `ForeignKey("users.id")` constraints valid
  while the remaining tables migrate. Never authenticate against that hash.
- `api/migrate_users_to_mongo.py` is the idempotent backfill from Postgres `users`
  to MongoDB (preserves bcrypt hashes, roles, IDs); shadow rows are skipped.
- Indexes: unique `email`, unique sparse `collegeId` (bootstrap admin has none).
- When `MONGODB_URL` is unset, `user_store` falls back to the legacy SQL table.

## Conventions observed in `api/`

- SQLAlchemy 2 declarative; `Base` lives in `api/database.py`; modules use flat
  imports (`import models`, `from database import get_db`) because `api/index.py`
  puts `api/` on `sys.path`.
- IDs are 32-char hex generated in Python (`uuid4().hex` via `gen_id`), stored in
  `String(32)`. Do not use dashed UUID strings directly. Quiz code sanitises them
  with `_clean_id`; other payloads should too if they come from clients.
- Timestamps are timezone-aware UTC (`DateTime(timezone=True)`, `now_utc()`).
  Compare against aware datetimes only.
- DB columns are `snake_case`; API JSON is `camelCase`. Translation belongs in
  `schemas.py` (input/output) and `serializers.py` (ORM → JSON). Keep it there.
- Soft delete by default: problems → `status='archived'`, contests →
  `status='cancelled'`. Rows stay so historical results remain valid.
- Unique constraints: `uq_contest_problem`, `uq_contest_user`, `uq_draft`,
  `uq_chain_progress`, `uq_contest_moderator`. Pre-select or handle
  `IntegrityError`; don't assume inserts are idempotent.
- Parent-before-child: `db.add(parent)` + `db.flush()` before building children
  that reference the parent's generated id (`Contest` → participants/problems;
  `Problem` → stages/test cases).
- `ProblemStage` is the progressive-chain structure. Problem-level test cases have
  `stage_id = NULL`; stage test cases belong to a stage. `visible_test_cases` and
  `judge_submission` split on that, so adding a stage without moving cases changes
  what candidates see.

## Migration reality (read before changing a deployed schema)

- Startup calls `Base.metadata.create_all(bind=engine)`. That creates **missing
  tables only** — it never adds columns to existing tables, and it won't alter
  types/constraints.
- Alembic is wired up (`api/alembic/env.py` reads `DATABASE_URL`, normalises
  `postgres://` → `postgresql+psycopg`, targets `models.Base.metadata`), but
  `api/alembic/versions/` currently holds a single revision
  (`af211b1f1de8_add_college_id_to_users.py`). There is no full, reliably applied
  migration chain per environment.
- Practical rule: for any column/table change on an existing DB, either author and
  run an Alembic revision explicitly for that environment, or run a reviewed
  `ALTER TABLE`/`CREATE` manually. Never assume `create_all` will add a column.
  On a fresh/local DB, `create_all` covers new tables; on Neon/prod it does not
  cover new columns in old tables.
- Keep `alembic.ini`/`env.py` working if you add commands; they read `.env` and
  insert `api/` on `sys.path`.
- Deleting rows is not the default. If a migration is destructive (drop column,
  rewrite history), back up first and document the rollback; contests/submissions
  are historical evidence.

## After a model change

1. Import the app and models to catch mapping errors:
   `cd api && .venv/bin/python -c "import index"` (or `compileall`).
2. Inspect the actual schema on the target DB (`\d <table>` or an Alembic current/
   head check) and confirm types, nullability, defaults, indexes and constraints.
3. Run `api/tests/test_db.py` and the relevant behavioural script
   (`test_progressive.py` live, or `test_run_samples.py` with a judge).
4. If you added a table/column that existing code reads, update serializers and
   any frontend types (`src/types/index.ts`) in the same change; a missing field
   usually shows as `undefined` in the UI, not a build error.
5. Update this skill or `AGENTS.md` if the new change alters a convention (new
  ID format, soft-delete status, migration path).