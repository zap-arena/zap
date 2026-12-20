# Coding Standards & Feature Flags Rules for ZAP (codezap.in)

## 1. Strict TypeScript & Quality Standards
- `tsconfig.app.json` has `noUnusedLocals` and `noUnusedParameters` enabled.
- Never leave unused imports, unreferenced variables, or unhandled types.
- Always run `pnpm tsc --noEmit` and `pnpm build` before completing any task.
- Code should pass with 0 errors.

## 2. Feature Flags System (`src/config/features.ts`)
- All experimental, canary, or WIP features **must** be declared and managed in `src/config/features.ts`.
- Declare feature flags in `FeatureFlags` with environment variable overrides (`VITE_*`) and an explicit default. WIP flags usually default to `false`, but not always: `designSystems.showCourse`/`showBuilder` and `presence.showOnlineCount` ship `true` — match the current registry in `src/config/features.ts`.
- When disabling or hiding features, gate both navigation triggers (sidebar links, buttons) and rendered DOM sections using `FEATURES.<category>.<flag> && (...)`.
- Never delete working experimental code; preserve it behind feature flags so it can be re-enabled instantly.

## 3. Safe Development Commands

Frontend (npm):
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Lint: `pnpm lint` (`biome lint .`)
- Production Build: `pnpm build` (`tsc -b && vite build`)
- Dev Server: `pnpm run dev --port 5173`

Backend:
- Dev Server: `cd api && .venv/bin/uvicorn index:app --reload --port 8000`
  (with `.env` loaded; on Windows the venv python is `.venv/Scripts/python.exe`).
- There is no pytest. `api/tests/*.py` are standalone scripts; some need a live
  API and/or a judge. See the `verification` skill before claiming a backend
  change is verified.

Warnings:
- `pnpm check` / `pnpm format` write files (`biome check --write` /
  `biome format --write`). They rewrite the whole repo — use only when you
  intend to reformat, not as a blind "fix".
- Never commit `.env`, secrets, JWT seeds, or local database dumps. `.env` is
  untracked; `.env.example` is the committed template.
- Don't edit both `package-lock.json` and `bun.lock` for one change; the project
  is npm-driven and `bun.lock` is a leftover. Pick one toolchain per task.
