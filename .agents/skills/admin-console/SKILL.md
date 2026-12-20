---
name: admin-console
description: >-
  Use when editing the admin area (src/pages/admin/*, api/routers/admin.py), the
  problem ZIP import, contest results exports, or anything behind require_admin.
---

# Admin Console

Use this skill for the `/admin` surface: problem bank CRUD, contest management,
submissions/logs browsing, users, quizzes, analytics, CSV/XLSX exports, and the
bulk ZIP import flow.

## Access model

- Every admin route uses `require_admin` (`api/deps.py`), i.e. `role == "admin"`.
  `ContestModerator` rows exist and are displayed, but being a moderator grants
  **no** extra route access — a known product gap, don't build around it.
- Registration always creates a `user`. Admins come from the startup bootstrap
  (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) or a direct DB change.
- The SPA token lives in localStorage under `codearena_token` (`src/lib/api.ts`).
  The client attaches `Authorization: Bearer …` and clears it on 401. Authenticated
  downloads must use `api.download` (blob + filename), not a plain link.
- Admin pages are wrapped in `AdminLayout` and guarded by `RequireAdmin` in
  `src/App.tsx`. If you add a route, guard it and add the nav entry.

## Surfaces

| Page | What it does |
|---|---|
| `AdminDashboard` | Headline counts, recent submissions/contests/execution logs |
| `AdminProblems` | Problem CRUD, test cases (public/hidden + marks), per-language boilerplate, archive (soft delete), ZIP import with dry-run |
| `AdminContests` | Contest create/edit, publish, problem picker (debounced server search), reorderable problems with per-problem scores, copy URL, cancel |
| `AdminContestDetail` | One contest: participation, leaderboard, submissions, CSV/XLSX export |
| `AdminParticipants` | Participants across contests; per-participant submission dialog |
| `AdminSubmissions` | Global submission browser with filters and source viewer |
| `AdminLogs` | Execution audit trail, status/language filters, aggregate timings |
| `AdminUsers` | Read-only user directory |
| `AdminQuizzes` | Quiz create/edit/delete |
| `AdminAnalytics` / `ProgressiveAnalyticsPage` | Platform analytics and progressive-chain analytics |

## Bulk ZIP import (highest-risk admin action)

- `POST /api/admin/problems/import-zip` (multipart: `file` + `dry_run`).
- `dry_run=true` parses and validates everything and returns per-problem
  results/errors without writing. Use it for every new archive before the real
  import; the UI calls the same endpoint with `dry_run=false` afterwards.
- Limits in `api/problem_import.py`: 20 MB archive, 100 MB uncompressed,
  5,000 entries, 5 MB per file; time limit 1–15s, memory 16–1024 MB. Absolute
  paths and `..` segments are rejected (zip-slip).
- Expected layout: `<slug>/problem.json` (metadata), `statement.md`,
  `boilerplate/<lang>` (c/cpp/java/python), `testcases/tc1..tcN.json`
  (`name`, `input`, `expected_output`, `hidden`, `marks`, `order`).
  Accepts camelCase or snake_case keys, natural-sorts `tc1…tc10`, and strips a
  common wrapping root folder.
- `problems/` in the repo is sample content only — it is zipped and uploaded by a
  human; it is not read at runtime.

## Exports

- `GET /api/admin/contests/{id}/results/export?format=csv|xlsx` requires admin.
  Returns a streamed attachment named `contest-<slug>-results.<ext>`.
- CSV is streaming; XLSX uses `openpyxl`, pinned in both `api/requirements.txt`
  and `api/requirements-dev.txt`. If a deploy uses a stale requirements file or
  built artifact, verify the pin is present; otherwise `format=xlsx` returns 500
  "XLSX export dependency not installed" (the UI does offer XLSX in
  `AdminContestDetail.tsx`). Export reflects current persisted data — late
  submissions are excluded from participant totals, so exports and the
  leaderboard agree.
- The browser must send the auth header (`api.download` does); a bare link gets
  401/403.

## Data rules in the admin flow

- Soft delete by default: problems → `archived`, contests → `cancelled`. Admin
  problem delete has a `hard=true` escape hatch; prefer archive unless a user
  request truly demands removal.
- Parent-before-child: create/flush the parent (`Contest`, `Problem`) before
  attaching `ContestProblem`/`TestCase`/stages. IDs are generated client-side in
  Python (`uuid4().hex`, 32 chars) — do not rely on DB sequences.
- camelCase request/response models (`schemas.py`); snake_case ORM columns.
- After a save round-trip, verify stages, test cases and perf tiers survive
  (`test_progressive.py` covers this for chains). Serializers are where hidden
  cases get stripped; don't add a new endpoint that returns hidden input by accident.
- Use the shared `api` client (`upload` for FormData, `download` for blobs),
  `ApiError` statuses for messaging, and Sonner toasts. Confirm destructive
  actions; keep tables/scrolls inside their containers (`overflow-x-auto`), not
  the page.

## Verification

1. `pnpm typecheck`, `pnpm lint`, `pnpm build`.
2. In the browser: log in as admin, open the target page, exercise the real path
   (save → reload → edit; import dry-run → real import; export → open the file).
   Check both themes and 390 px width.
3. Backend: confirm the endpoint auth with a non-admin token (expect 403) and
   that dry-run writes nothing (row counts unchanged before/after).
4. For schema/data changes, see the `db-schema` skill before deploying.