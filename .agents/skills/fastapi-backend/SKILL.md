---
name: fastapi-backend
description: >-
  Use this skill when developing, testing, or updating FastAPI backend routes,
  SQLAlchemy models, database migrations, or Piston execution judging in api/.
---

# FastAPI Backend & Judge Workflow Guide

Use this skill when writing Python backend code in `api/`.

## Architecture & Conventions

- **Entrypoint**: `api/index.py` — loads `.env` before env-dependent imports,
  CORS, an in-process rate limiter on `execute` (the `/code/run` + `/submissions`
  scope), `create_all` on startup, admin bootstrap, and mounts all routers in this
  order: `auth`, `problems`, `contests`, `submissions`, `admin`, `profile`,
  `public`, `quizzes`, `design_scenarios`, `presence`.
- **Route Modules**: `api/routers/*.py`:
  - `auth.py` — register/login/me/logout via `user_store` (MongoDB when `MONGODB_URL` is set; registration always `user`)
  - `problems.py` — public list/detail, admin CRUD, server-side search, ZIP import
  - `contests.py` — contest lifecycle, leaderboards, drafts, admin CRUD/publish/results/notifications
  - `submissions.py` — `/code/run` (unscored) and `/submissions` (judged)
  - `admin.py` — statistics, submissions/logs/users, results export (CSV/XLSX), analytics, progressive analytics
  - `profile.py` — `/me/profile` aggregates
  - `public.py` — `/public/home` landing snapshot
  - `quizzes.py` — quiz list/create/submit/leaderboard (client-graded)
  - `design_scenarios.py` — user system-design scenarios (public/private CRUD)
  - `presence.py` — heartbeat/leave/online count (no prefix; full `/api/presence/...` paths)
- **ORM Models**: `api/models.py` — users, problems, problem_stages, test_cases,
  contests, contest_moderators, contest_problems, contest_participants,
  contest_chain_progress, code_drafts, submissions, submission_test_results,
  contest_activity_logs, contest_notifications, rate_limits, execution_logs,
  quizzes, quiz_questions, quiz_submissions, design_scenarios, active_presence.
- **Schemas**: `api/schemas.py` (Pydantic, camelCase wire names).
- **Serializers**: `api/serializers.py` (ORM → camelCase, hidden-case privacy).
- **Execution Judge**: `api/piston_service.py` (outbound HTTP to Piston, ring
  failover/retries, language→filename mapping).
- **Scoring**: `api/scoring.py` (`run_public`, `run_samples`, `judge_submission`,
  `compute_problem_score`).
- **Importer**: `api/problem_import.py` (ZIP parsing + security limits).
- **Rate limiting**: `api/rate_limit.py` — DB-backed fixed window, hashed
  identities, probabilistic sweep, in-memory fallback when DB is unavailable.

## Critical Rules:

1. **Full API Paths**:
   FastAPI routes must be declared with their **full** `/api/...` path:
   ```python
   @router.get("/api/contests", response_model=List[ContestSummary])
   def list_contests(...):
   ```
   Do not rely on router prefix stripping, as Vercel rewrites and Vite proxies expect `/api/...` verbatim.

2. **Naming Convention Boundary**:
   - Python & Postgres: `snake_case` (e.g. `start_time`, `contest_id`).
   - JSON payloads to/from frontend: `camelCase` (e.g. `startTime`, `contestId`).
   - Use `schemas.py` and `serializers.py` to handle the conversion.

3. **Database Relationships & Flushes**:
   When creating parent/child records (e.g. `Contest` and its `ContestProblem` entries), always `db.add(parent)` and `db.flush()` first to materialize the primary key before attaching children.

4. **Running Locally**:
   ```bash
   cd api
   source .venv/bin/activate
   uvicorn index:app --reload --port 8000
   ```

## Domain gotchas

Cross-domain details are owned by their skills; this is the index:

- Quizzes are client-graded, reads include `correctOptionIndex`, one submission per user, hard delete → `quizzes`.
- Contest scoring, late submissions, progressive 90% unlock, 3s cooldown, proctoring/locks → `contest-arena`.
- Schema/migrations (`create_all` tables only, one Alembic revision) → `db-schema`.
- Backend test scripts vs pytest and which need a live API/judge → `verification`.

Backend-specific facts worth knowing immediately:

- **Moderators are cosmetic**: `ContestModerator` rows exist but every admin route still checks `require_admin`.
- **Presence** is a 60s TTL heartbeat in `active_presence` with an in-memory fallback; counts are approximate and per-process when the DB is down.
- **Rate limiting is disabled by default**: `api/index.py` hardcodes `_RATE_LIMIT_ENABLED = False` (the env-var read is commented out), despite `api/rate_limit.py` and `load_test.py` assuming it is active.
- `local_piston.py` is an unsandboxed local-only judge stub — never expose it.
