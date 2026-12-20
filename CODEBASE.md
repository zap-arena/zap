# ZAP — Codebase Reference

A competitive-programming contest platform. **React 19 + Vite + TypeScript** frontend, **FastAPI + SQLAlchemy 2 + PostgreSQL** backend (SQLite is supported for local/dev), with code execution delegated to a self-hosted **Piston** judge. Deployed as a single Vercel project: static frontend plus one Python serverless function (`api/index.py`).

> Scope: this describes the tracked source tree. `problems/`, `solutions/`, `dsa-graph/`, and `course-materials/` are gitignored local-only folders and are absent in this checkout; `api/seed.py` expects `problems/` and skips seeding when it is missing. Generated directories are listed at the end.

> When this file and the code disagree, the code wins. Agent rules and task workflows live in `.agents/rules/` and `.agents/skills/`; the index is in `AGENTS.md`.

---

## Table of contents

- [Request flow](#request-flow)
- [Root — build & tooling](#root--build--tooling)
- [Root — environment & deployment](#root--environment--deployment)
- [`api/` — FastAPI backend](#api--fastapi-backend)
- [`api/routers/` — HTTP route modules](#apirouters--http-route-modules)
- [`api/tests/` & load scripts](#apitestss--load-scripts)
- [`src/` — frontend entry & shared code](#src--frontend-entry--shared-code)
- [`src/pages/` — participant pages](#srcpages--participant-pages)
- [`src/pages/admin/` — admin pages](#srcpagesadmin--admin-pages)
- [`src/pages/guide/` — guide pages](#srcpagesguide--guide-pages)
- [`src/components/` — shared components](#srccomponents--shared-components)
- [`problems/` — local-only, absent](#problems--local-only-absent)
- [Stale / questionable](#stale--questionable)
- [Generated / ignored directories](#generated--ignored-directories)
- [Conventions worth knowing](#conventions-worth-knowing)
- [Known gaps](#known-gaps)

---

## Request flow

```mermaid
flowchart LR
    B[Browser<br/>React SPA] -->|"/api/*"| P[Vite dev proxy<br/>or Vercel rewrite]
    P --> F[FastAPI<br/>api/index.py]
    F --> D[(PostgreSQL<br/>or SQLite)]
    F -->|"POST /execute"| J[Piston judge]
```

- The frontend always calls relative paths under `/api`. In dev, [vite.config.ts](vite.config.ts) proxies to `127.0.0.1:8000`; in prod, the `/api/(.*)` rewrite in [vercel.json](vercel.json) routes to the Python function.
- FastAPI routes are declared with their **full** `/api/...` path (no router prefix stripping), so the same URL works in both environments.
- JSON is `camelCase` on the wire; the database and Python internals are `snake_case`. Translation happens in `api/schemas.py` (input/output) and `api/serializers.py` (ORM → JSON).
- All code execution is outbound HTTP to Piston. The backend never runs untrusted code itself.
- `api/index.py` also serves `GET /api/health` (proxies Piston health) and `GET /api` (`{"ok": true, "service": "ZAP API"}`).
- A DB-backed fixed-window limiter exists in `api/rate_limit.py`, but the middleware in `api/index.py` is currently **disabled** (`_RATE_LIMIT_ENABLED = False`; the `RATE_LIMIT_ENABLED` read is commented out). See [Known gaps](#known-gaps).

---

## Root — build & tooling

| File | Purpose |
|---|---|
| [index.html](index.html) | Vite entry; loads `src/main.tsx`; page title "ZAP — Online Coding Platform". |
| [package.json](package.json) | Scripts: `setup` (PowerShell `setup.ps1`), `dev` (Vite), `api` (Windows `.venv/Scripts/python.exe -m uvicorn index:app --app-dir api`), `seed`, `build` (`tsc -b && vite build`), `typecheck` (`tsc --noEmit`), `lint` (`biome lint .`), `format`/`check` (Biome `--write`), `preview`. Key deps: React 19, React Router 7, TanStack Query, Monaco, Radix/shadcn, Tailwind 3.4, Lucide, Sonner, `motion`, `@xyflow/react`, jsPDF/autotable, Leaflet. |
| [vite.config.ts](vite.config.ts) | React plugin, `@` → `src` alias, dev proxy `/api` → `127.0.0.1:8000`, `vite-plugin-singlefile` (inlines JS/CSS into one `dist/index.html`). |
| [tsconfig.json](tsconfig.json) / [tsconfig.app.json](tsconfig.app.json) / [tsconfig.node.json](tsconfig.node.json) | Project references; app config is strict with `noUnusedLocals`/`noUnusedParameters`. |
| [tailwind.config.js](tailwind.config.js) | Class-based dark mode, content globs over `src/`, theme tokens wired to CSS variables in `src/index.css`. Fonts: `Plus Jakarta Sans` (sans/display), `Geist Mono` (mono). |
| [postcss.config.js](postcss.config.js) | Tailwind + Autoprefixer. |
| [biome.json](biome.json) | Biome formatter/linter config; `pnpm lint` and `pnpm check` use Biome. |
| [eslint.config.js](eslint.config.js) | Leftover flat ESLint config; no npm script invokes ESLint. |
| [components.json](components.json) | shadcn CLI config (new-york, TSX, Lucide, aliases). |
| [bundle-artifact.sh](bundle-artifact.sh) | Builds and copies `dist/index.html` into `render/`; not part of Vercel, calls `pnpm`; `render/` is absent. |
| [package-lock.json](package-lock.json) / [bun.lock](bun.lock) | Both exist. npm is the driven toolchain; `bun.lock` is a leftover (see [Stale](#stale--questionable)). |
| [vercel.json](vercel.json) | `buildCommand: npm run build`, `outputDirectory: dist`, framework `vite`; function `api/index.py` with `maxDuration: 30` and `excludeFiles` (venvs, `.postgres`, `render`, `problems`, `node_modules`, `dist`, `src`, `public`, `__pycache__`, `*.pyc`); rewrites `/api/(.*)` → `/api/index.py` and everything else → `/index.html`. |
| [.vercelignore](.vercelignore) | Excludes local venvs, the local Postgres cluster, `render/`, `node_modules`, and `.env` files from uploads. |
| [.python-version](.python-version) | Pins Vercel Python to 3.12; the local `api/.venv` is 3.9. |
| [.gitignore](.gitignore) | Ignores `node_modules`, `dist`, venvs, `.postgres/`, `render/`, `problems/`, `problem_bank/`, `api/problem_bank/`, `solutions/`, `dsa-graph/`, `course-materials/`, `.env`, `__pycache__`. |

---

## Root — environment & deployment

| File | Purpose |
|---|---|
| `.env` | **Untracked** single source of config: `DATABASE_URL`, `JWT_SECRET`, `PISTON_ENDPOINTS`, `PISTON_API_KEY`, `CORS_ORIGINS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `VITE_API_BASE_URL`. Note: `RATE_LIMIT_ENABLED` is not actually read (the limiter is hardcoded off). In production these belong in Vercel settings. |
| `.env.example` | Committed template documenting backend vs frontend vars. |
| [README.md](README.md) | Real project README (badges, rationale, feature overview) — not the stock Vite template. |
| [context.md](context.md) | Design/architecture note. Partly stale: it references `src/data/mock.ts` and says Monaco is unavailable, both false. |
| [docs/INTERACTIVE_PEDAGOGY.md](docs/INTERACTIVE_PEDAGOGY.md) | Design theory, micro-interaction pillars, pedagogy roadmap. |
| [docs/dev-to-blog.md](docs/dev-to-blog.md) | Public Dev.to announcement in Markdown. |
| `docs/COURSE_EXPERIENCE_ROADMAP.md` | Local/untracked planning doc; not a source of truth. |
| [.agents/](.agents) | Agent layer: 4 rules + 12 skills. Indexed in `AGENTS.md`. |
| [.vscode/](.vscode) | Editor settings and `mcp.json` (not used by the app). |

---

## `api/` — FastAPI backend

Modules use **flat imports** (`from database import ...`, `import models`). `api/index.py` puts `api/` on `sys.path`, so this works under `uvicorn --app-dir api` and on Vercel. The app is adapted to Lambda-style invocation with Mangum when available.

| File | Purpose |
|---|---|
| [api/index.py](api/index.py) | Entrypoint/handler. Loads `.env` before env-dependent imports, CORS from `CORS_ORIGINS` (default `*`), rate-limit middleware on `POST /api/code/run` and `/api/submissions` (currently disabled), startup `create_all` + admin bootstrap inside `try/except` (failures log `[startup] DB init skipped…` and continue), mounts 10 routers in order (`auth`, `problems`, `contests`, `submissions`, `admin`, `profile`, `public`, `quizzes`, `design_scenarios`, `presence`), adds `/api/health` and `/api`, and exports `handler = Mangum(app)` when importable. |
| [api/database.py](api/database.py) | Normalizes `postgres://` → `postgresql+psycopg://`. Supports SQLite (`check_same_thread=False`) and Postgres (`pool_size=1`, `max_overflow=2`, `pool_recycle=280`, `connect_timeout=5`). `engine`/`SessionLocal` are `None` when `DATABASE_URL` is unset; `get_db()` raises `RuntimeError` then. `Base` is the declarative base. |
| [api/models.py](api/models.py) | All ORM tables: `User`, `Problem`, `ProblemStage`, `TestCase`, `Contest`, `ContestModerator`, `ContestProblem`, `ContestParticipant`, `ContestChainProgress`, `CodeDraft`, `Submission`, `SubmissionTestResult`, `ContestActivityLog`, `ContestNotification`, `RateLimit`, `ExecutionLog`, `Quiz`, `QuizQuestion`, `QuizSubmission`, `DesignScenario`, `ActivePresence`. IDs are 32-char hex generated in Python; timestamps are timezone-aware UTC; soft-delete state lives in `status` fields. |
| [api/schemas.py](api/schemas.py) | Pydantic request/response models with camelCase field names (e.g. `startTime`, `contestId`), including validation such as end-after-start. |
| [api/serializers.py](api/serializers.py) | ORM → camelCase JSON. Enforces test-case privacy: hidden cases return only `{id, name, hidden, marks}` unless `include_hidden=True`. |
| [api/security.py](api/security.py) | passlib + bcrypt hashing; JWT HS256 with 12-hour expiry; raises if `JWT_SECRET` is unset when issuing a token. |
| [api/deps.py](api/deps.py) | `get_current_user`, `get_optional_user`, `require_admin` — the authorization boundary for protected/admin routes. |
| [api/scoring.py](api/scoring.py) | Judging: `run_public` (custom stdin, unscored), `visible_test_cases` (non-hidden, `perf_tier` small/none), `run_samples` (first case compile check, then parallel), `judge_submission` (all cases, marks, per-case results), `compute_problem_score` (`full` all-or-nothing, `partial` proportional). |
| [api/piston_service.py](api/piston_service.py) | HTTP client for Piston: round-robin/failover across `PISTON_ENDPOINTS`, `MAX_ATTEMPTS = 3` with `0.75 * attempt` backoff, language→filename mapping (`java` → `Main.java`), output normalization, and a health check. |
| [api/problem_import.py](api/problem_import.py) | ZIP parser/validator: 20 MB archive / 100 MB uncompressed / 5,000 entries / 5 MB per file; time limit 1–15s, memory 16–1024 MB; rejects zip-slip paths, accepts camelCase or snake_case keys, natural-sorts `tc1…tc10`, strips a common root folder, derives languages from `boilerplate/` filenames. |
| [api/rate_limit.py](api/rate_limit.py) | DB fixed-window limiter (defaults `RATE_LIMIT_REQUESTS=20`, `RATE_LIMIT_WINDOW_SECONDS=10`), hashed identities, probabilistic expiry sweep, in-memory fallback when the DB is unavailable. Currently not wired in by default. |
| [api/analytics_engine.py](api/analytics_engine.py) | Rule-based solver-behavior classifier for progressive chains (attempt counts, solve time, diff-like rework, complexity estimate). Thresholds are named constants (`HIGH_ATTEMPTS_THRESHOLD=5`, `LOW_ATTEMPTS_THRESHOLD=2`, `FAST_SOLVE_SECONDS=90`). Used by admin analytics and `test_analytics_engine.py`; not ML. |
| [api/seed.py](api/seed.py) | Standalone, idempotent seeder (not imported by the app): 5 users (`seed.admin@local.dev` + 4 users, password `Test@12345`), 3 standard contests (live/upcoming/past) + 1 progressive "Code War" contest, 3 problems per contest, and synthetic submissions. Expects `problems/` and skips problem/contest seeding when it is missing. Flags: `--reset` (removes its own rows), `--no-submissions`. |
| [api/load_test.py](api/load_test.py) | Async httpx load test for submissions (`--users`, `--base-url`). Expects a running API and an active contest; hardcodes `admin@zap.dev` / `Z@padmin#1`; its docstring assumes rate limiting is disabled (which matches the current hardcoded default). |
| [api/local_piston.py](api/local_piston.py) | Minimal Piston v2 stub on `127.0.0.1:2000` for local dev. It executes code on the local machine **without a sandbox** — local only, never expose it. |
| [api/requirements.txt](api/requirements.txt) | Runtime dependencies: FastAPI, Uvicorn 0.34, python-dotenv, Pydantic 2.10.4, email-validator, psycopg[binary], SQLAlchemy 2.0.36, PyJWT, passlib[bcrypt] 1.7.4 + bcrypt 4.0.1, httpx 0.28.1, **openpyxl 3.1.5**, python-multipart, Mangum. |
| [api/requirements-dev.txt](api/requirements-dev.txt) | `-r requirements.txt` plus `uvicorn[standard]` and `openpyxl` (explicit). |
| [api/alembic/](api/alembic) | Alembic env/script/mako plus a single revision, `af211b1f1de8_add_college_id_to_users.py`. This is not a full migration chain; see [Known gaps](#known-gaps). |

---

## `api/routers/` — HTTP route modules

All routers are mounted with a `/api` prefix except `presence`, whose routes are full paths. Routes are still declared with full `/api/...` paths.

| File | Surface (full paths) | Notes |
|---|---|---|
| [auth.py](api/routers/auth.py) | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Registration always assigns the `user` role; admins come from startup bootstrap or a direct DB change. |
| [problems.py](api/routers/problems.py) | Public `GET /api/problems...`; admin `GET /api/admin/problems`, `/search`, `POST /api/admin/problems`, `PUT /api/admin/problems/{id}`, `DELETE .../{id}?hard=`, `POST /api/admin/problems/import-zip` (multipart `file` + `dry_run`) | Server-side search with escaped LIKE wildcards; ZIP import supports a dry-run preview; delete is soft (`archived`) unless `hard=true`. |
| [contests.py](api/routers/contests.py) | Public `GET /api/contests`, `GET /api/contests/{id_or_slug}`, `POST /{id}/start`, `GET /{id}/session`, `POST /{id}/finish`, `POST /{id}/unlock`, `GET /{id}/problems`, `GET/PUT /{id}/problems/{pid}/draft`, `GET /{id}/my-submissions`, `POST /{id}/activity` (202), `GET /{id}/notifications`, `GET /{id}/leaderboard`; admin CRUD/publish/participants/results/activity/notifications under `/api/admin/contests...` | One attempt per user; 403 before/after the window, 409 after completion; expiry auto-completes; drafts are per user/problem/language; leaderboard is public unless `leaderboard_visible=false` and sorts score/solved/duration. |
| [submissions.py](api/routers/submissions.py) | `POST /api/code/run`, `POST /api/submissions` (201), `GET /api/submissions/{id}` | `/code/run` is unscored (custom stdin or visible samples); `/submissions` enforces language/contest membership/start state/lock/expiry, a 3s cooldown per (user, problem, stage), judges, and records late submissions with score 0. |
| [admin.py](api/routers/admin.py) | `GET /api/admin/statistics`, `/submissions`, `/logs`, `/users`; `GET /api/admin/contests/{id}/results/export?format=csv\|xlsx`; `GET /api/admin/analytics/users`, `/analytics/events`; `GET /api/admin/contests/{id}/progressive-analytics[/{user_id}]` | All require `require_admin`. Exports are streamed attachments (`contest-<slug>-results.<ext>`); XLSX uses openpyxl (now in `requirements.txt`). Analytics includes the rule-based progressive classifier. |
| [profile.py](api/routers/profile.py) | `GET /api/me/profile` | Aggregates contests, per-contest score/solved counts, per-problem breakdown, and leaderboard rank; excludes late submissions. |
| [public.py](api/routers/public.py) | `GET /api/public/home` | Unauthenticated landing snapshot (upcoming/live contests, sample problems, headline counts). |
| [quizzes.py](api/routers/quizzes.py) | `GET /api/quizzes/submissions/me`, `GET /api/quizzes`, `POST /api/quizzes`, `GET /api/quizzes/{id}`, `DELETE /api/quizzes/{id}`, `POST /api/quizzes/{id}/submit`, `GET /api/quizzes/{id}/submissions/me`, `GET /api/quizzes/{id}/leaderboard` | `/submissions/me` is declared before `/{quiz_id}` to avoid capture. Quizzes are client-graded: submit stores the client's `answers`/`score`/`totalQuestions`, returns 409 on a second submission, and reads include `correctOptionIndex`. Delete is a hard delete. |
| [design_scenarios.py](api/routers/design_scenarios.py) | `GET/POST /api/design-scenarios`, `PUT/DELETE /api/design-scenarios/{id}` | Public + own-private scenarios; writes require auth and owner-or-admin; JSON `config` blob. |
| [presence.py](api/routers/presence.py) | `POST /api/presence/heartbeat`, `POST /api/presence/leave`, `GET /api/presence/online` | No router prefix; full paths. 60s TTL in `active_presence`, with an in-memory fallback when the DB is unavailable (counts are approximate/per-process). |

---

## `api/tests/` & load scripts

There is **no pytest** dependency; these are standalone scripts.

| Script | Needs | Covers |
|---|---|---|
| [test_analytics_engine.py](api/tests/test_analytics_engine.py) | nothing (pure) | Analytics classifier unit logic. |
| [test_db.py](api/tests/test_db.py) | env/DB | Engine/model/DB connectivity smoke. |
| [test_run_samples.py](api/tests/test_run_samples.py) | reachable judge (e.g. `local_piston.py`) | `Run` returns per-sample actual vs expected, including compile/crash/wrong-answer cases. |
| [test_progressive_unlock.py](api/tests/test_progressive_unlock.py) | in-process `TestClient` + judge stack | Progressive unlock behavior without a live server. |
| [test_progressive.py](api/tests/test_progressive.py) | **live API** (`ZAP_BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) | Admin stage round-trips, candidate stage gating, submissions; exits 1 on failure. |

Run from `api/` with the venv and `.env` loaded. `load_test.py` is a separate live load generator. `local_piston.py` is the unsandboxed local judge stub.

---

## `src/` — frontend entry & shared code

| File / dir | Purpose |
|---|---|
| [src/main.tsx](src/main.tsx) | React entry: `<App/>` in StrictMode inside the TanStack Query provider. |
| [src/App.tsx](src/App.tsx) | Router using `HashRouter` (deep links on static hosting), plus `RequireAuth` / `RequireAdmin` guards. |
| [src/index.css](src/index.css) | Design system: light/dark CSS variables, Plus Jakarta Sans + Geist Mono, fonts, and utility classes (`card-glow`, `verdict-*`, `diff-*`, `sidebar-item`). |
| [src/App.css](src/App.css) | Stub ("all styles via index.css"). |
| [src/styles/zap-home.css](src/styles/zap-home.css) | Home-specific styles, imported by `HomePage` and `LoadingScreen`. |
| [src/lib/api.ts](src/lib/api.ts) | Single HTTP client: base `VITE_API_BASE_URL` or `/api`, bearer token (`codearena_token` in localStorage), `ApiError`, 401 clears the token, `get/post/put/delete`, `upload` (FormData), `download` (authenticated blob) / `downloadUrl`. |
| [src/lib/utils.ts](src/lib/utils.ts) | `cn()` = `twMerge(clsx(...))`. |
| [src/lib/architectureSynthesizer.ts](src/lib/architectureSynthesizer.ts) | Prompt/config → architecture nodes/edges/views; pipeline steps, starters, Netflix/Spotify configs, built-in scenarios, topology detection. |
| [src/lib/monaco-themes.ts](src/lib/monaco-themes.ts) | Monaco theme definitions. |
| [src/lib/proctor.ts](src/lib/proctor.ts) | Proctoring event tracker/blocklist logic. |
| [src/lib/soundEffects.ts](src/lib/soundEffects.ts) | Web Audio 8-bit synth (no audio assets). |
| [src/lib/sqlWorkflowData.ts](src/lib/sqlWorkflowData.ts), [workflowData.ts](src/lib/workflowData.ts) | Data for the SQL workflow and workflow puzzle pages. |
| [src/lib/christmas.ts](src/lib/christmas.ts) | Dec 18–25 seasonal flag + subscription hook. |
| [src/store/auth.ts](src/store/auth.ts) | Pub/sub auth store; JWT in localStorage; restores via `/auth/me`; `useAuth()` login/register/logout. |
| [src/store/theme.ts](src/store/theme.ts) | Dark-mode store; `zap-theme` in localStorage; toggles `.dark` on `<html>`. |
| [src/store/snow.ts](src/store/snow.ts), [quiz.ts](src/store/quiz.ts) | Snowfall toggle state and quiz client state. |
| [src/hooks/use-mobile.tsx](src/hooks/use-mobile.tsx) | `useIsMobile()` at ≤767px. |
| [src/hooks/useGuideLogic.ts](src/hooks/useGuideLogic.ts) | Guide focus mode, keyboard nav, language switching (`data-lang`), sidebar sync, progress. |
| [src/hooks/useProctoring.ts](src/hooks/useProctoring.ts) | Contest proctoring: blocking events, tab-switch count, lock state, fullscreen tracking. |
| [src/types/index.ts](src/types/index.ts) | Shared domain types (`Problem`, `Contest`, `Submission`, leaderboard, etc.). |
| [src/types/quiz.ts](src/types/quiz.ts) | Quiz/answer/submission types. |
| [src/config/features.ts](src/config/features.ts) | `FeatureFlags` + `FEATURES` + `isFeatureEnabled`; `VITE_FEATURE_*` parsing. |
| [src/data/](src/data) | 24 content/data modules: per-guide code strings (`*GuidePageCode.ts`, `treeDsaCode.ts`, `treeMediumCode.ts`, `dp1dCode.ts`, `dp2dCode.ts`, `htmlCodeBlocks.ts`), `algoReels.ts`, `conceptStories.ts`, `codewar-problems.ts`, `debugging-problems.ts`, `deepWalkthroughData.ts`, `designSystemGraphData.ts`, `systemDesignHierarchy.json`, and `uber/spotify/netflixArchitectureData.ts`. |

---

## `src/pages/` — participant pages (18)

| File | Purpose |
|---|---|
| [HomePage.tsx](src/pages/HomePage.tsx) | Public landing: hero, stats, live/upcoming contests, featured problems (`/api/public/home`). |
| [LoginPage.tsx](src/pages/LoginPage.tsx) | Sign-in with visibility toggle and redirect-back. |
| [RegisterPage.tsx](src/pages/RegisterPage.tsx) | Self-service registration (min 8-char password); new accounts are `user`. |
| [ForgotPasswordPage.tsx](src/pages/ForgotPasswordPage.tsx) | Forgot-password entry flow. |
| [ContestLandingPage.tsx](src/pages/ContestLandingPage.tsx) | Contest landing/briefing entry. |
| [ContestEntryPage.tsx](src/pages/ContestEntryPage.tsx) | Pre-contest briefing, admin instructions, and the Start Contest action. |
| [ContestsPage.tsx](src/pages/ContestsPage.tsx) | Browse/list contests. |
| [ContestWorkspacePage.tsx](src/pages/ContestWorkspacePage.tsx) | The contest IDE: Monaco, boilerplates, resizable panels, custom stdin, Run/Submit, timer, fullscreen guard, drafts, leaderboard, proctoring overlay. |
| [ContestResultPage.tsx](src/pages/ContestResultPage.tsx) | Post-contest summary: score, rank, solved, per-problem results. |
| [ProfilePage.tsx](src/pages/ProfilePage.tsx) | User profile: lifetime stats and per-contest results. |
| [CodeWarPage.tsx](src/pages/CodeWarPage.tsx) | Debugging battleground UI. |
| [DebuggingWarPage.tsx](src/pages/DebuggingWarPage.tsx) | Debugging-war game/flow. |
| [CurriculumDSAPage.tsx](src/pages/CurriculumDSAPage.tsx) | DSA curriculum/course index. |
| [QuizListPage.tsx](src/pages/QuizListPage.tsx) | Quiz catalog with filters and progress. |
| [QuizTakingPage.tsx](src/pages/QuizTakingPage.tsx) | Quiz take/grade/result/leaderboard view (client-graded). |
| [SqlWorkflowPage.tsx](src/pages/SqlWorkflowPage.tsx) | SQL workflow/practice page. |
| [WorkflowPuzzlePage.tsx](src/pages/WorkflowPuzzlePage.tsx) | Workflow puzzle page. |
| [NotFound.tsx](src/pages/NotFound.tsx) | 404 card. |

---

## `src/pages/admin/` — admin pages (12)

All wrapped in `AdminLayout` and guarded by `RequireAdmin`.

| File | Purpose |
|---|---|
| [AdminDashboard.tsx](src/pages/admin/AdminDashboard.tsx) | Overview: counts, recent submissions/contests/execution logs. |
| [AdminProblems.tsx](src/pages/admin/AdminProblems.tsx) | Problem bank CRUD, test cases, boilerplate, archive, and ZIP import with dry-run. |
| [AdminContests.tsx](src/pages/admin/AdminContests.tsx) | Contest create/edit, publish, problem picker, reorderable problems with scores, copy URL, cancel. |
| [AdminContestDetail.tsx](src/pages/admin/AdminContestDetail.tsx) | Single-contest report and CSV/XLSX export. |
| [AdminParticipants.tsx](src/pages/admin/AdminParticipants.tsx) | Participants across contests with submission detail. |
| [AdminSubmissions.tsx](src/pages/admin/AdminSubmissions.tsx) | Global submission browser with filters and source viewer. |
| [AdminLogs.tsx](src/pages/admin/AdminLogs.tsx) | Execution audit trail with filters and aggregate timings. |
| [AdminUsers.tsx](src/pages/admin/AdminUsers.tsx) | Read-only user directory. |
| [AdminQuizzes.tsx](src/pages/admin/AdminQuizzes.tsx) | Quiz create/edit/delete. |
| [AdminAnalytics.tsx](src/pages/admin/AdminAnalytics.tsx) | Platform analytics. |
| [ProgressiveAnalyticsPage.tsx](src/pages/admin/ProgressiveAnalyticsPage.tsx) | Progressive-chain solving-behavior analytics. |
| [AdminCodeWar.tsx](src/pages/admin/AdminCodeWar.tsx) | Code War/progressive management surface. |

---

## `src/pages/guide/` — guide pages (24)

- **DSA pattern guides:** `SlidingWindowDsaGuidePage`, `TwoPointerDsaGuidePage`, `GraphDsaGuidePage`, `HashingDsaGuidePage`, `LinkedListDsaGuidePage`, `QueueDsaGuidePage`, `RecursionDsaGuidePage`, `StackDsaGuidePage`, `TreeDsaGuidePage`, `TreeMediumDsaGuidePage`, `TrieBasicsDsaGuidePage`.
- **DP:** `DP1DGuidePage`, `DP2DGuidePage`.
- **CS/internals:** `OopsGuidePage`, `OopsVisualGuidePage`, `SdlcGuidePage`, `SqlGuidePage`, `SystemDesignGuidePage`, `DjangoReactGuidePage`, `FlaskApiGuidePage`, `AIBasicsGuidePage`, `ApiBasicsGuidePage`.
- **Course indexes:** `TreeMediumCourseIndexPage`, `TrieBasicsCourseIndexPage`.

Guides use `CodeColumn`/`QuickLangSwitch`, `className="question"` + `id` for focus mode, and the `useGuideLogic` engine.

---

## `src/components/` — shared components

- **App components (17):** `AdminLayout`, `Navbar`, `LivePresenceBadge`, `ContestTimer`, `VerdictBadge`, `DifficultyBadge`, `ThemeToggle`, `ThemeColorPicker`, `LoadingScreen`, `RouteTransitionLoader`, `ChristmasBanner`, `Snowfall`, `SnowfallToggle`, `Logo`, `ZapWordmark`, `ThunderLogo`, `FormattedText`.
- [`src/components/ui/`](src/components/ui) — 53 shadcn/ui primitives (Radix + `cva` + `cn`), generated by the shadcn CLI and excluded from lint. Not all are used.
- [`src/components/guide/`](src/components/guide) — 33 direct modules plus topic folders:
  - Engines/gallery/shared: `AlgoVisualizer`, `GraphVisualizer`, `TreeVisualizer`, `RecursionVisualizer`, `SqlVisualizer`, `GraphTypesGallery`, `TreeTypesGallery`, `JoinTypesGallery`, `OopsDiagrams`, `CodeColumn`, `ConceptStoryDeck`, `QuickLangSwitch`, `FullscreenButton`, `useElementFullscreen`, `ArchitectureBuilderModal`, `ArchitectureDeepWalkthrough`, `DesignSystemGraphCanvas`, `UberArchitectureCanvas`, and `*Visualizations.ts` step generators plus `sqlEngine`/`sqlExamples`.
  - `dp/` (14): `DpVisualizerShell`, per-problem DP visualizers, and `data.ts` (code strings/presets).
  - `graph/` (3): `NumberOfIslandsVisualizer`, `RottenOrangesVisualizer`, `data.ts`.
  - `hashmap/` (9): eight hashmap visualizers + `data.ts`.
  - `trie/` (11): `Q1…Q10` trie components + `data.ts`.
- [`src/components/home/`](src/components/home) — `HeroSection`, `ProgramsSection`, `StatsBar`, `DSASection`, `ContactSection`, `MouseFX`.
- [`src/components/reels/`](src/components/reels) — `AlgoReelsPlayer`, `AlgoReelsTray`.

---

## `problems/` — local-only, absent

`api/seed.py` expects a root-level `problems/` bank (`PROBLEMS_DIR = <root>/problems`) and zips it in memory for the real importer. The folder is gitignored and **not present in this checkout**; seed prints a warning and skips problem/contest creation (users still seed). If you add it, use the layout the importer expects:

```
problems/<slug>/
├── problem.json          title, difficulty, io format, constraints, examples, tags, languages, limits, maxScore
├── statement.md
├── boilerplate/          c.c · cpp.cpp · java.java · python.py
└── testcases/            tc1..tc4.json — { name, input, expected_output, hidden, marks, order }
```

It is sample/upload content, not read at runtime; `vercel.json` also excludes `problems/**` from the function bundle.

---

## Stale / questionable

- [context.md](context.md) still references `src/data/mock.ts` and claims Monaco is unavailable; both are false. Treat it as historical.
- `bun.lock` and `package-lock.json` coexist; npm is the driven toolchain. `eslint.config.js` is likewise leftover — lint is Biome.
- `bundle-artifact.sh` targets `render/`, which does not exist, and calls `pnpm`; it is not part of the Vercel build.
- `problems/` is absent, so `api/seed.py` skips problem/contest seeding. Add the folder (or seed data another way) if you need a seeded demo.
- `__pycache__` directories are tracked in this checkout (20 files) despite `.gitignore`; clean them if packaging/deploying.
- `public/course-materials/` and the root `course-materials/` are local/ignored copies (e.g. `workflow_puzzle.html`), not runtime imports.
- `docs/COURSE_EXPERIENCE_ROADMAP.md` is untracked planning material.

---

## Generated / ignored directories

| Path | What it is |
|---|---|
| `node_modules/` | npm dependencies. `npm install`. |
| `dist/` | Vite production build — single inlined `index.html`. `npm run build`. |
| `api/.venv/` | Backend virtualenv (local 3.9). `python -m venv api/.venv` + `pip install -r api/requirements-dev.txt`. |
| `.postgres/` | Local PostgreSQL 18 binaries/cluster (no Docker/admin rights needed). |
| `.playwright-mcp/` | Scratch output from browser tooling, if present. |
| `render/` | Target of `bundle-artifact.sh`; not present and not part of Vercel. |
| `problems/`, `solutions/`, `dsa-graph/`, `course-materials/` | Gitignored local-only content; absent here. |

---

## Conventions worth knowing

1. **Naming boundary.** DB/Python: `snake_case`; API JSON: `camelCase`. Translate only in `schemas.py`/`serializers.py`.
2. **Deletes.** Problems → `archived` and contests → `cancelled` by default (soft delete, history kept). Problem admin delete has a `hard=true` escape hatch. Quizzes and design scenarios are hard-deleted (cascading children).
3. **Parent before child.** `db.add(parent)` + `db.flush()` before children that need the generated id (`Contest` → participants/problems; `Problem` → stages/test cases).
4. **IDs.** 32-char hex generated in Python (`uuid4().hex`), not DB sequences. Dashed UUIDs from clients must be stripped for `String(32)` columns (quizzes do this in `_clean_id`).
5. **Schema changes.** Startup `create_all` creates missing **tables** only, never adds columns to existing tables. Alembic has a single revision. Author/apply a revision or run reviewed SQL per environment; verify the target DB. See the `db-schema` skill.
6. **Late submissions.** Judged and stored with `is_late=true`, score 0, and excluded from participant totals, leaderboard, and profile stats. The clock is re-checked right before writing because judging is slow.
7. **Scoring/contest rules.** One attempt per contest; `participant.score` is a best-per-problem ledger (delta vs prior best), not a sum. `full` = all-or-nothing per problem; `partial` = proportional. 3s submit cooldown per (user, problem, stage). Progressive chains enforce `current_stage_order` (409) and unlock on full pass or >90% of max.
8. **Quizzes.** Client-graded: submit stores the client's `score`; reads include `correctOptionIndex`; one submission per user (409); hard delete. Treat as existing design; server-side grading needs coordinated API+UI changes.
9. **Presence.** 60s heartbeat TTL in `active_presence`; in-memory fallback when the DB is unavailable; counts are approximate and per-process when the DB is down.
10. **Authorization.** `require_admin` is the boundary. `ContestModerator` rows are stored/displayed but grant no extra route access (moderators are cosmetic).
11. **Time.** Timezone-aware UTC; never compare aware/naive datetimes or use local time for windows.
12. **Rate limiting.** The limiter module exists (defaults 20 requests / 10s), but the middleware is currently hardcoded off. If enabling it, uncomment/read `RATE_LIMIT_ENABLED` and update `load_test.py`'s assumption.

---

## Known gaps

- **Moderators are cosmetic** — `ContestModerator` is stored/displayed, but every admin route still checks `require_admin`.
- **Cold-start DDL/bootstrap.** `create_all` + admin bootstrap run on startup inside `try/except`; failures are logged and swallowed, and `create_all` is not retried per request. Serverless cold starts add latency, and a DB unreachable at startup can leave the app running without tables.
- **No full migration chain.** Alembic has one revision; existing environments need manual `ALTER TABLE`/reviewed migrations for new columns.
- **Rate limiting is off by default** (`_RATE_LIMIT_ENABLED = False`), despite the limiter module and `load_test.py`'s documentation.
- **`problems/` absent** → `api/seed.py` skips problems/contests; a seeded demo has users but no content/contests.
- **Quizzes are client-graded** with the answer key exposed via list/get and the score client-asserted; one submission per user and hard delete.
- **Presence is approximate** (60s TTL, per-process fallback when the DB is unavailable).
- **No pytest/e2e suite.** Backend checks are standalone scripts; some need a live API and/or a judge. UI verification is manual (both themes, 390 px/desktop).
- **`load_test.py` hardcodes admin credentials** and assumes rate limiting is disabled; treat it as a local/dev tool.