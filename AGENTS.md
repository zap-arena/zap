# 🤖 Agent Guidelines & Coding Standards for ZAP (codezap.in)

Welcome, AI Agent! This file is your operational manual when working on the **ZAP**
codebase (`https://codezap.in`) — a competitive-programming contest platform with
interactive DSA guides, algorithm visualizers, micro-learning reels, a real contest
arena, quizzes, and an admin console.

> **Start here.** This file is the hub. The binding rules live in
> `.agents/rules/` and the task-specific workflows live in `.agents/skills/`.
> `CODEBASE.md` is a repo reference that lags behind; when it disagrees with
> the code or a skill, the code and the skill win.

---

## 0. Rules & skills index

| Path | Use when |
|---|---|
| `.agents/rules/pedagogy-and-design.md` | Any teaching/UI change: 4-beat stories, interactivity, theming, mobile, audio. |
| `.agents/rules/backend-and-api.md` | Any `api/` change: routing, security, data integrity, scoring, quizzes, presence, migrations. |
| `.agents/rules/feature-flags.md` | Adding/disabling a feature; where flags live and how to gate them. |
| `.agents/rules/coding-standards.md` | TypeScript/build discipline, commands, toolchain warnings. |
| `.agents/skills/algo-visualizer/` | Building/debugging visualizers, `DpVisualizerShell`, step generators. |
| `.agents/skills/ui-components/` | Any pixel change: components, design tokens, themes, responsive/accessibility. |
| `.agents/skills/problem-bank/` | Authoring/importing problems, test cases, boilerplates, ZIP import. |
| `.agents/skills/problem-generator/` | Bulk generation of new contest questions (any DSA topic/count) in the function-based `/api/v1/questions` JSON format. |
| `.agents/skills/algo-reels/` | Editing `src/data/algoReels.ts` and reel content/trivia. |
| `.agents/skills/concept-story/` | Authoring 4-beat concept story decks and their flagging. |
| `.agents/skills/fastapi-backend/` | Backend architecture, models, routers, judge, scoring, rate limits. |
| `.agents/skills/contest-arena/` | Contest lifecycle, submissions/scoring, late submissions, progressive chains, leaderboards, proctoring. |
| `.agents/skills/admin-console/` | `/admin` pages, problem ZIP import, exports, auth/soft-delete behavior. |
| `.agents/skills/quizzes/` | Quiz list/take/submit/leaderboard and the client-graded contract. |
| `.agents/skills/design-systems/` | Architecture data, graph canvas, builder/synthesizer, design scenarios. |
| `.agents/skills/db-schema/` | Models, constraints, migrations, `create_all` vs Alembic, data integrity. |
| `.agents/skills/verification/` | The repo's actual gates: frontend checks and backend scripts, including what needs a live API/judge. |

Load the skill for the area you're touching before editing. If a workflow isn't
covered, update the relevant skill (or add one) rather than leaving the next agent
to rediscover it.

---

## 1. Core principles

1. **Tinker-first active pedagogy.** Never replace an interactive simulation with
   a wall of text. Ground DSA concepts in spatial, visual, state-manipulating UI.
   Respect the 4-Beat model: **Disaster → The Trap → The Epiphany → The Blueprint**.
2. **Zero breaking changes.** Don't delete WIP/experimental features; gate them in
   `src/config/features.ts`. Keep light and dark themes legible and mobile
   responsive (test ~390 px as well as desktop).
3. **Strict TypeScript.** `tsconfig.app.json` has `noUnusedLocals` and
   `noUnusedParameters`. No unused imports/vars/untyped params. Verify with
   `pnpm typecheck` and `pnpm build`.
4. **Keep the docs honest.** If you change a route, schema, scoring rule, or flag,
   update the matching skill/rule in the same change. Stale agent docs are worse
   than none.

---

## 2. Feature flags (`src/config/features.ts`)

Current registry (defaults are per-flag — not all `false`):

| Category | Flags | Env vars | Default |
|---|---|---|---|
| `reels` | `showLikeButton`, `showSolveButton`, `showGuideButton` | `VITE_FEATURE_REELS_LIKE/SOLVE/GUIDE` | `false` |
| `conceptStory` | `showDeck` | `VITE_FEATURE_CONCEPT_STORY` | `false` |
| `designSystems` | `showCourse`, `showBuilder` | `VITE_FEATURE_DESIGN_SYSTEMS`, `..._BUILDER` | `true` |
| `presence` | `showOnlineCount` | `VITE_FEATURE_ONLINE_COUNT` | `true` |

Rules:
- Declare new flags in `FeatureFlags` with a `VITE_*` parser and an explicit
  default. Never scatter `import.meta.env` checks in components.
- Gate both the trigger (nav/button) and the rendered DOM with
  `FEATURES.<category>.<flag> && (...)`, and keep the implementation.
- Use `isFeatureEnabled(category, key)` for dynamic checks.

---

## 3. Architecture in brief

- **Frontend**: React 19 + Vite 7 + TypeScript 5.9 (strict), Tailwind 3.4,
  React Router (HashRouter), TanStack Query, Monaco, Radix/shadcn, `motion`.
  Entry `src/main.tsx`, router `src/App.tsx`, API client `src/lib/api.ts`
  (token key `codearena_token`, `ApiError`, authenticated blob downloads).
- **Backend**: FastAPI in `api/` (`index.py` entrypoint), SQLAlchemy 2 +
  PostgreSQL, Pydantic camelCase schemas, serializers, `api/routers/*`.
- **Judge**: all untrusted code goes outbound to Piston via
  `api/piston_service.py` (ring failover/retries). Never execute user code in the
  backend process. `api/local_piston.py` is an unsandboxed local-only stub.
- **Deployment**: single Vercel project — static frontend + Python function for
  `/api/*`; dev uses the Vite proxy to `127.0.0.1:8000`.
- **Auth**: JWT HS256 (12h), passlib/bcrypt. Registration always `user`; admins
  are bootstrapped from `ADMIN_EMAIL`/`ADMIN_PASSWORD` or direct DB change.
  `require_admin` is the authorization boundary; moderators grant no extra access.
- **Contest scoring**: `full` = all-or-nothing per problem; `partial` =
  proportional. One attempt per contest; `participant.score` is a best-per-problem
  ledger, not a sum. Late submissions are stored `is_late`/score 0 and excluded
  from totals/leaderboard/profile. Progressive chains use `ProblemStage` rows,
  enforce a cursor (409), and unlock on full pass or >90% of max. Submit
  cooldown is 3s per (user, problem, stage).
- **Quizzes are client-graded**: submit stores the client's `score`, and quiz
  reads include `correctOptionIndex`. One submission per user per quiz (409);
  delete is a hard delete.
- **Presence**: 60s heartbeat TTL in `active_presence`, with an in-memory
  fallback; counts are approximate.
- **Design scenarios**: user-created system-design scenarios (public/private),
  owner-or-admin writes, JSON `config` blob.

---

## 4. Key locations

| Path | What lives there |
|---|---|
| `src/config/features.ts` | Feature flags |
| `src/lib/api.ts`, `src/store/auth.ts`, `src/store/theme.ts` | HTTP client, auth/session, theme |
| `src/pages/guide/` | 24 DSA/CS guide pages (sliding window, two pointer, trees, graphs, hashing, DP, SQL, OOP, SDLC, system design, trie, etc.) |
| `src/components/guide/` | Visualizers + `dp/`, `graph/`, `hashmap/`, `trie/` subfolders; `DpVisualizerShell` |
| `src/components/reels/`, `src/data/algoReels.ts`, `src/data/conceptStories.ts` | Reels and 4-beat story content |
| `src/pages/ContestWorkspacePage.tsx`, `src/hooks/useProctoring.ts`, `src/lib/proctor.ts` | Contest IDE and proctoring |
| `src/pages/admin/` | 12 admin pages (dashboard, problems, contests, detail, participants, submissions, logs, users, quizzes, analytics, progressive analytics, code war) |
| `api/routers/` | `auth`, `problems`, `contests`, `submissions`, `admin`, `profile`, `public`, `quizzes`, `design_scenarios`, `presence` |
| `api/models.py`, `api/scoring.py`, `api/piston_service.py`, `api/problem_import.py` | Domain, judging, importer |
| `api/alembic/` | Alembic config + one revision (`af211b1f1de8_add_college_id_to_users.py`) |
| `api/tests/` | Standalone verification scripts (not pytest) |
| `docs/` | Design/pedagogy notes and the Dev.to post (planning docs are not source of truth) |

---

## 5. Invariants and gotchas

- Full `/api/...` paths on every FastAPI route; no prefix stripping. camelCase on
  the wire, snake_case in Python/Postgres; translate only in `schemas.py`/
  `serializers.py`.
- IDs are 32-char hex generated in Python (`uuid4().hex`), not DB sequences.
  Dashed UUIDs from clients must be stripped where `String(32)` columns are used.
- Flush parents before children that need the generated id. Soft delete by default
  (problems `archived`, contests `cancelled`); keep history.
- Times are timezone-aware UTC; never compare aware/naive datetimes or use local
  time for windows.
- Schema changes: startup `create_all` creates missing **tables** only, never adds
  columns to existing tables. Alembic has a single revision. Author/apply a
  revision or run reviewed SQL per environment; verify the target DB. See `db-schema`.
- `pnpm check` / `pnpm format` **write** files repo-wide; use deliberately.
- No pytest. Backend "tests" are scripts; some need a live API and/or a judge.
  There is no frontend unit-test/e2e suite — verify UI in the browser.
- The repo is npm-driven; `bun.lock` is a leftover. Don't maintain both.
- `.env` is untracked and holds `DATABASE_URL`, `JWT_SECRET`, Piston endpoints,
  admin creds, CORS. Never commit secrets or dumps. `local_piston.py` executes
  code unsandboxed on 127.0.0.1 — local only.
- Don't hardcode counts ("7 problems") in marketing/UI; derive or update the
  curriculum source when content changes.

---

## 6. Verification

```bash
# Frontend
pnpm typecheck        # tsc --noEmit
pnpm lint             # biome lint .
pnpm build            # tsc -b && vite build
pnpm run dev --port 5173

# Backend (no pytest)
cd api && .venv/bin/python -c "import index"
cd api && .venv/bin/python tests/test_run_samples.py          # needs a judge
cd api && .venv/bin/python tests/test_progressive_unlock.py    # in-process
cd api && .venv/bin/python tests/test_progressive.py            # needs live API on :8000
```

- `test_analytics_engine.py` is pure; `test_db.py` checks DB/models;
  `test_run_samples.py` needs a reachable judge (`api/local_piston.py` for local
  dev); `test_progressive_unlock.py` uses in-process `TestClient`;
  `test_progressive.py` is live HTTP and exits non-zero on failure.
- For UI changes: both themes, 390 px and desktop, no page-level horizontal
  overflow, clean console. For scoring/proctoring changes: manual start →
  submit → improve → finish → leaderboard smoke, plus the progressive scripts.
- A green build does not cover Python or UI behavior; run the gates for the area
  you changed (see `verification`).