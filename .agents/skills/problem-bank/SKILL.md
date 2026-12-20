---
name: problem-bank
description: >-
  Use this skill when creating, importing, or editing competitive programming problems,
  test cases, or multi-language starter code templates.
---

# Competitive Problem Bank & Test Case Authoring Guide

Use this skill when creating or maintaining contest problems and judge configurations.

## Problem Anatomy

Every problem in ZAP consists of:
1. **Metadata**: Title, slug, difficulty (`Easy` | `Medium` | `Hard`), category/tag, points.
2. **Statement (`statement.md`)**:
   - Description with real-world or intuitive context.
   - Input format and Output format.
   - Constraints ($1 \le N \le 10^5$, etc.).
   - Examples with input, output, and step-by-step explanations.
3. **Multi-Language Boilerplates**:
   - **Python** (`solution.py`): Standard `sys.stdin.read` or `input()` parsing.
   - **C++** (`solution.cpp`): Fast I/O (`cin.tie(NULL)`), solution function.
   - **Java** (`Main.java`): Public class `Main` with `Scanner` or `BufferedReader`.
   - **C** (`solution.c`): `scanf` / `printf` wiring.
4. **Test Suite**:
   - **Public Samples** (`hidden = false`, `marks = 0`): Clean, small inputs displayed to the user in the contest IDE.
   - **Hidden Test Cases** (`hidden = true`, `marks > 0`): Comprehensive test suite evaluating:
     - Edge cases (empty array, single element, negative numbers, all duplicates).
     - Boundary constraints ($N = 10^5$, values up to $10^9$ requiring 64-bit integers).
     - Adversarial cases (worst-case inputs causing $O(N^2)$ to trigger Time Limit Exceeded).

## Marks & Scoring Rules
- Total marks across all hidden test cases should sum to 100 points per problem.
- Public sample test cases must always have `marks: 0`.

## JSON Problem Format for Bulk Import
```json
{
  "title": "Reverse String",
  "slug": "reverse-string",
  "difficulty": "Easy",
  "description": "# Reverse String\n\nGiven a string `s`, return the reversed string.",
  "boilerplates": {
    "python": "def solve():\n    pass",
    "cpp": "#include <iostream>\nusing namespace std;\nint main() { return 0; }",
    "java": "public class Main {\n    public static void main(String[] args) {}\n}",
    "c": "#include <stdio.h>\nint main() { return 0; }"
  },
  "testCases": [
    { "input": "hello", "expectedOutput": "olleh", "hidden": false, "marks": 0 },
    { "input": "racecar", "expectedOutput": "racecar", "hidden": true, "marks": 50 },
    { "input": "a", "expectedOutput": "a", "hidden": true, "marks": 50 }
  ]
}
```

## Progressive / chain problems

Some problems are chains: `Problem.is_progressive` is true and the problem has
`ProblemStage` rows instead of (or in addition to) problem-level test cases.

- Each stage has its own `test_cases`, `time_limit`, `max_score`, and
  `stage_order`. Problem-level test cases have `stage_id = NULL`; stage cases
  belong to a stage. Do not copy the same cases into both.
- The candidate submits with a `stageId`; the server rejects a stage that isn't
  the participant's current `current_stage_order` (409) and unlocks the next
  stage on a full pass or a score above 90% of the max.
- Admin APIs must return every stage in full (statements, cases, perf tiers).
  Candidate responses must hide later stages and hidden IO.
- When authoring a chain, write the stages in dependency order and keep the
  final stage independently solvable; a chain attached mid-attempt must still
  work (lazy `ContestChainProgress` row).

## Bulk ZIP importer (admin upload)

`POST /api/admin/problems/import-zip` (multipart `file` + `dry_run`) is the
path used by `AdminProblems.tsx`. `dry_run=true` validates and returns
per-problem results without writing; only then run with `dry_run=false`.

- Limits (`api/problem_import.py`): 20 MB archive, 100 MB uncompressed,
  5,000 entries, 5 MB/file; time limit 1–15s, memory 16–1024 MB.
- Layout: `<slug>/problem.json`, `statement.md`, `boilerplate/` (c/cpp/java/python),
  `testcases/tc1..tcN.json` (`name`, `input`, `expected_output`, `hidden`,
  `marks`, `order`). A single wrapping root folder is tolerated.
- Keys may be camelCase or snake_case; test files are natural-sorted (`tc1…tc10`).
- Zip-slip paths (absolute/`..`) are rejected.
- `problems/` in the repo is sample content only, zipped and uploaded by a human;
  it is not read at runtime.
