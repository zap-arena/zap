---
name: quizzes
description: >-
  Use when editing the quiz feature: QuizListPage, QuizTakingPage, quizzes in
  api/routers/quizzes.py or the quiz/quiz_question/quiz_submission tables.
---

# Quizzes (client-graded)

Use this skill for quiz listings, taking/grading flow, submissions, leaderboards,
and quiz content. The important thing to internalise: **ZAP quizzes are graded
in the browser and the client's score is stored as-is.**

## Data model

- Tables: `quizzes`, `quiz_questions`, `quiz_submissions` (`api/models.py`).
- IDs are 32-char hex. `_clean_id()` strips dashes so dashed UUIDs from the
  client fit `String(32)` columns.
- `QuizQuestion` stores `options`, `correct_option_index`, `explanation`, `order`.
- `QuizSubmission` stores the client's `answers` map, `score`, and
  `total_questions`.

## Endpoints (`api/routers/quizzes.py`, prefix `/api/quizzes`)

| Method | Path | Notes |
|---|---|---|
| GET | `/submissions/me` | All of the current user's quiz submissions (used by results/leaderboard views) |
| GET | `/` | Paginated list (`skip`, `limit`, `filter=all\|completed\|pending`, `category`). Returns each question **with `correctOptionIndex` and `explanation`**. Logged-in users can filter completed/pending; anonymous users see everything. |
| POST | `/` | Admin-only create; takes `title`, `description`, `category`, `status`, `questions[]`; assigns `order` by array index |
| GET | `/{quiz_id}` | Single quiz — also returns `correctOptionIndex` per question |
| DELETE | `/{quiz_id}` | Admin-only, **hard delete** (cascade questions/submissions) |
| POST | `/{quiz_id}/submit` | Stores client-supplied `answers`, `score`, `totalQuestions`. Returns 409 if the user already submitted |
| GET | `/{quiz_id}/submissions/me` | The current user's submission for one quiz (404 if none) |
| GET | `/{quiz_id}/leaderboard` | Top 10, score desc then earliest `submitted_at` asc; includes user id/name |

There is no timer, proctoring, question shuffling, or retry limit beyond the
one-submission rule. Quizzes are not attached to contests.

## Grading contract (do not break casually)

- `QuizTakingPage` fetches the quiz (which includes correct indices), compares
  each answer to `correctOptionIndex`, computes `score` = correct count, and posts
  it with the answers. The server never recomputes.
- Consequences: the answer key is visible to any client that can call
  `GET /api/quizzes` or `GET /api/quizzes/{id}`, and the stored score is
  client-asserted. This is the existing design, not an oversight to "fix"
  silently.
- If you ever add server-side grading you must: stop returning
  `correctOptionIndex` in list/get, recompute on submit from a server-side key,
  and update `QuizTakingPage`/result views. That is a breaking API+UI change —
  plan it, don't half-do it.
- `answers` is an object keyed by question id; submit accepts it verbatim. Keep
  that shape when changing the UI.

## Adding/editing a quiz

- Admin UI (`AdminQuizzes`) or `POST /api/quizzes` with a JSON body. Questions:
  `text`, `options` (array of strings), `correctOptionIndex` (0-based),
  optional `explanation`.
- IDs: pass a dash-free hex id or let the server generate one; the server strips
  dashes on create/submit.
- Deleting a quiz is permanent and cascades its questions/submissions. There is
  no soft delete and no archive for quizzes (unlike problems/contests).
- Content is stored in the database and seeded from course material; the
  `course-materials/*.json` files are sources, not runtime imports.

## Verification

1. `pnpm typecheck` / `pnpm build` for UI changes.
2. Browser: take a quiz, submit, confirm the score matches manual grading, reload
   the results view, check the leaderboard ordering (top 10, ties → earlier first).
3. API: submit twice → expect 409; submit with an altered `score` and confirm the
   server stores it (this is expected); call the list endpoint and confirm the
   answer key is present (known behaviour, do not "accidentally" remove it
   without updating the taking flow).
4. If changing the data model or endpoints, check the `db-schema` skill first.