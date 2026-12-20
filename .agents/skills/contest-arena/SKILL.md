---
name: contest-arena
description: >-
  Use when changing contest lifecycle, submissions/scoring, late submissions,
  progressive chain problems, leaderboards, or proctoring/locks in api/routers/contests.py,
  api/scoring.py, api/routers/submissions.py and src/pages/ContestWorkspacePage.tsx.
---

# Contest Arena

Use this skill for anything involving a contest: starting one, submitting code,
scoring it, handling late submissions, progressive ("Code War") chains,
leaderboards, or proctoring/locks.

## Mental model: one attempt, best score per problem

- A candidate gets **one attempt per contest**. Starting creates a
  `ContestParticipant` row; finishing is final even while the contest window is
  still open (`start` returns 409 with the final score).
- Contest window is derived, not stored: `compute_status()` maps `draft`/`cancelled`
  through, otherwise `scheduled` / `active` / `completed` from `start_time` /
  `end_time`. `duration` is a per-attempt cap in minutes, not the window.
- `expires_at = min(now + duration*60, contest.end_time)` at start. Resuming does
  not extend the timer. Expiry is enforced lazily: `/session` flips the participant
  to `auto_completed` and returns its state, while guarded actions (problems,
  drafts, submissions) auto-complete and reject with 403.
- `participant.score` is **not** the sum of submissions. It accumulates the
  positive delta versus that user's best previous score for the same
  (problem, stage). `problems_solved` increments once on a full solve, not per
  resubmission. Treat it as a running best-per-problem ledger.
- Late submissions are still judged and persisted (`is_late = true`, `score = 0`)
  but are excluded from participant totals, the leaderboard, and profile stats.

## Scoring rules (api/scoring.py, api/routers/submissions.py)

- `judge_submission()` runs **all** test cases (public + hidden) via Piston. It
  runs the first case alone to catch compile errors, then fires the rest
  concurrently. Hidden input/output never leaves the server: the client gets
  `name`, `hidden`, `passed`, `status`, timing and errors only.
- `compute_problem_score(scoring_mode, max_score, passed_marks, max_marks, passed_all)`:
  - `full` → `max_score` if every case passed, else `0`.
  - `partial` → `round((passed_marks / max_marks) * max_score)`.
  - `max_marks <= 0` → `0`.
- A contest problem can override the problem's `max_score`; a progressive stage
  overrides it again with `stage.max_score` and `stage.time_limit`.
- Compilation error or judge outage → score `0`, status `COMPILATION_ERROR` /
  `JUDGE_UNAVAILABLE`, and the run is aborted early.
- Submit cooldown is `MIN_SUBMIT_INTERVAL_SECONDS = 3` per
  (user, problem, stage) → HTTP 429. Judgement is slow, so the clock is
  re-checked immediately before writing: anything after `end_time` is stored
  late and scored 0.

## Progressive / chain problems

- `Problem.is_progressive` + `ProblemStage` rows (own test cases, `stage_order`,
  `time_limit`, `max_score`). A chain problem has no problem-level test cases;
  submissions must carry `stageId`, or the API returns 400.
- Server enforces the cursor: `ContestChainProgress.current_stage_order` must
  equal the submitted stage, else 409 "locked or already completed". Rows are
  created lazily (on start for existing chains, and on demand for chains attached
  mid-attempt).
- Unlock when the submission is fully accepted **or** scores above 90% of the
  stage/contest max score. Advancing past the last stage marks the chain
  `completed` and increments `problems_solved` once.
- Admin edit endpoints must return every stage in full (statements/test cases/
  perf tiers). Locked stubs for candidates must never leak later stages.

## Proctoring and locks

- `src/hooks/useProctoring.ts` + `src/lib/proctor.ts`: blocks copy/cut/paste,
  Escape, context menu, devtools; counts tab switches via visibility changes;
  reports attempts in batches. At `Contest.max_tab_switches` the participant is
  locked and the workspace shows a blocking overlay.
- The workspace requires fullscreen and blocks exiting it; the timer keeps
  running. Leaving fullscreen is recorded, not punished automatically.
- `POST /api/contests/{id}/unlock` accepts the `proctor_password` or any admin;
  it only clears `participant.locked`. It does not refund time or undo flags.
- Tab-switch counting is client-reported and tamperable; treat it as a deterrent,
  not proof.

## Leaderboard

- `GET /api/contests/{id}/leaderboard` is public but returns 403 when
  `leaderboard_visible` is false.
- Sorts all participants by score desc, solved desc, then shorter duration asc.
  Rank is a plain ordinal 1..n (ties get distinct ranks). `completionTime` is
  `"Xm"` or `"-"`.
- Late submissions never affect score/solved, so they cannot buy rank.

## Files

| Path | Responsibility |
|---|---|
| `api/scoring.py` | `run_public`, `run_samples`, `judge_submission`, `compute_problem_score`, visible-case filtering by `perf_tier` (`small`/none only) |
| `api/routers/submissions.py` | `POST /code/run` (unscored), `POST /submissions`, `GET /submissions/{id}`; guards, 3s cooldown, late handling, participant ledger |
| `api/routers/contests.py` | start/session/finish/unlock/problems/drafts/my-submissions/activity/notifications/leaderboard + admin CRUD/publish/participants/results |
| `api/models.py` | `Contest`, `ContestParticipant`, `ContestProblem`, `ContestChainProgress`, `CodeDraft`, `Submission`, `SubmissionTestResult`, `ExecutionLog`, `ContestActivityLog`, `ContestNotification`, `ProblemStage` |
| `src/pages/ContestWorkspacePage.tsx` | IDE UI: fullscreen guard, draft restore, Ctrl+S, run/submit, proctoring overlay, leaderboard |
| `src/hooks/useProctoring.ts`, `src/lib/proctor.ts` | client-side detection/blocking |

## Invariants and gotchas

- FastAPI paths are the full `/api/...` path; there is no router prefix stripping.
- camelCase on the wire, snake_case in Python/Postgres. Translate only in
  `schemas.py` / `serializers.py`.
- Flush the parent before attaching children that need its generated id
  (contest → participants/problems; problem → stages).
- Times are timezone-aware UTC (`now_utc()`). Never compare an aware datetime to
  a naive one, and never use local time for windows.
- Do not leak hidden test input. Use `serialize_problem(..., include_hidden=False)`
  for candidates; admin views may include it.
- `finish` only works from `in_progress`; starting a completed contest is 409.
  Submitting outside an active attempt is 403; a locked participant is 403.
- Soft-deleted contests are `cancelled`; participants and submissions are kept.
- Changing scoring changes leaderboards and analytics. Keep `compute_problem_score`
  and the 90% unlock threshold consistent, and update the progressive tests.
- `api/tests/test_progressive.py` is a live HTTP regression suite (needs a running
  API and env); `test_progressive_unlock.py` exercises in-process flows. Run both
  after scoring/chain changes.

## Verification

1. `pnpm typecheck` and `pnpm build` for frontend edits.
2. Start the API (`cd api && .venv/bin/uvicorn index:app --port 8000` with `.env`
   loaded), then:
   `cd api && .venv/bin/python tests/test_progressive.py`
3. Manual smoke: start contest → wrong submit → improved submit → full solve →
   finish → submit again (expect 400/403). For late behaviour, temporarily move
   `end_time` into the past, submit, and confirm `is_late` + score 0 + no
   leaderboard movement.
4. Check the leaderboard after a late submission and after a partial improvement;
   confirm the ledger moves only on improvement.