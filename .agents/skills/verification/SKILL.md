---
name: verification
description: >-
  Use before finishing any change: the repo's frontend gates (pnpm typecheck/lint/build)
  and the backend test scripts, including which ones need a live API, DB or judge.
---

# Verification Gates

Use this when deciding whether a change is actually done, and when a claim like
"typecheck passes" is not enough.

## Frontend (npm / Vite)

```bash
pnpm typecheck   # tsc --noEmit (strict, noUnusedLocals/Parameters)
pnpm lint        # biome lint .
pnpm build       # tsc -b && vite build
```

- `pnpm check` and `pnpm format` **write** files (`biome check --write`,
  `biome format --write`). Run them only when you intend to reformat; they will
  rewrite the whole repo, not just your files.
- There is no frontend unit-test runner and no e2e/Playwright config in the repo.
  UI correctness is verified by running the app.
- Manual: `pnpm run dev --port 5173`, open both themes, check 390 px and desktop,
  watch the console, and confirm `document.documentElement.scrollWidth === innerWidth`
  (no page-level horizontal overflow). Overlays that use portals should still be
  checked at small sizes.

## Backend (Python)

There is **no pytest** in `api/requirements-dev.txt`. The "tests" are standalone
scripts with their own harnesses:

| Script | Needs | What it covers |
|---|---|---|
| `api/tests/test_analytics_engine.py` | nothing (pure) | Code War solving-behaviour analysis unit logic |
| `api/tests/test_db.py` | env/DB | engine, models, connectivity/schema smoke |
| `api/tests/test_run_samples.py` | reachable judge (e.g. `api/local_piston.py`) | `Run` returns per-sample actual vs expected, compile/crash/wrong-answer cases |
| `api/tests/test_progressive_unlock.py` | in-process `TestClient`, judge stack | progressive unlock behaviour without a live server |
| `api/tests/test_progressive.py` | **live API** (`ZAP_BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) | admin stage round-trips, candidate stage gating, submissions |

Typical runs (from `api/`, env loaded from `../.env`):

```bash
cd api
.venv/bin/python local_piston.py &          # only if the judge is unreachable
.venv/bin/python tests/test_run_samples.py
.venv/bin/python tests/test_progressive_unlock.py
# separate terminal, API already running:
.venv/bin/python tests/test_progressive.py  # exits 1 on any failure
```

- `api/local_piston.py` is a Piston-compatible stub that executes code on the
  local machine **without a sandbox** and binds to 127.0.0.1. Local only — never
  expose it or point production at it.
- `test_progressive.py` prints `PASS`/`FAIL` lines and exits non-zero if anything
  failed; read the failures, don't just check the exit code when a test skips
  judge-dependent assertions (it may print `NOTE judge unreachable`).

## Other checks

- Backend import/mapping: `cd api && .venv/bin/python -c "import index"`.
- Schema changes: use the `db-schema` skill; verify the real target DB, not just
  `create_all` on a fresh one.
- Auth/ownership changes: repeat the call with a non-admin/non-owner token and
  expect 403; verify exports/CSV/XLSX download with the auth header.
- Content/import changes: run the ZIP import with `dry_run=true` first, confirm
  zero writes, then import and spot-check a problem's test cases and boilerplate.

## What each gate does not cover

- `tsc` does not type-check Python, and Python tests do not catch unused TS
  imports or JSX layout issues.
- Passing unit scripts does not prove the full contest flow (start → submit →
  finish → leaderboard) unless the script drives it end to end.
- A green build does not prove both themes or mobile widths. For any UI change,
  do the browser pass; for any scoring/proctoring change, do the manual contest
  smoke described in `contest-arena`.