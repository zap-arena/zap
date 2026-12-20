# Backend & API Architectural Rules for ZAP (codezap.in)

## 1. Request Flow & Routing
- The frontend calls relative paths under `/api/*`.
- In local development, `vite.config.ts` proxies `/api` to `127.0.0.1:8000`.
- In production, `vercel.json` rewrites `/api/(.*)` to the Python serverless function `api/index.py`.
- **Always declare FastAPI routes with their full `/api/...` prefix** (e.g. `@router.post("/api/submissions")`).

## 2. Security & Code Execution
- **Never execute untrusted user code in the backend process.** All execution must be sent as outbound HTTP calls to the isolated Piston sandbox via `api/piston_service.py`.
- Enforce memory and execution time limits on all runs.

## 3. Data Integrity & Transactions
- **Soft Deletes**: Mark deleted problems as `archived` and cancelled contests as `cancelled`. Never delete historical contest rows directly.
- **Parent-Child Primary Keys**: Flush the parent row (`db.flush()`) before constructing child rows that rely on the parent's generated ID.
- **CamelCase Boundary**: Database columns are `snake_case`; API responses must be `camelCase`. Keep translations strictly in `schemas.py` and `serializers.py`.

## 4. Current Surface (observed — verify before relying on it)

- Routers: `auth`, `problems`, `contests`, `submissions`, `admin`, `profile`,
  `public`, `quizzes`, `design_scenarios`, `presence`. All but `presence` are
  mounted with a `/api` prefix; routes are still declared with full `/api/...`
  paths.
- Contest scoring: `full` is all-or-nothing per problem; `partial` is
  proportional. Progressive chains use `ProblemStage` rows, enforce the
  `current_stage_order` cursor (409), and unlock on full pass or >90% of max.
  Late submissions are stored with `is_late=true`, score 0, and excluded from
  totals/leaderboard/profile. Submit cooldown is 3s per (user, problem, stage).
- Quizzes are client-graded: submit stores the client's `score`, and both quiz
  reads include `correctOptionIndex`. Treat as existing design; a server-side
  grade requires coordinated API+UI changes.
- Presence: `/api/presence/heartbeat|leave|online`, 60s TTL, `active_presence`
  table with in-memory fallback (counts are approximate per process).
- Moderators are stored/displayed but grant no extra access; all admin routes use
  `require_admin`.
- Schema changes need explicit SQL/Alembic: startup `create_all` creates missing
  tables only, never adds columns to existing tables, and `api/alembic/versions/`
  currently has one revision. See the `db-schema` skill.
- Backend tests are scripts (`api/tests/*.py`), not pytest: one pure unit, one
  DB smoke, one judge-dependent `Run` test, one in-process `TestClient`
  progressive test, and one live-HTTP progressive suite needing a running API.
