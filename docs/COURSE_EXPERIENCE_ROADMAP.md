# Course Experience Roadmap

Status: started 2026-12-20. This is the working plan for making the DSA guides
feel as distinctive and interactive as the ZAP design system.

## Principles

1. **One idea per screen.** A step should teach exactly one state change.
2. **State is visible.** Never make a learner hold a number in their head that
   the UI could display: queue, dp row, input row, counters, dependencies.
3. **Everything is reversible.** Back, scrub, replay and jump-to-step must
   always work; no dead ends.
4. **Code and picture stay in sync.** Highlighting is bidirectional: steps
   highlight code, and code lines and cells jump back to steps.
5. **Predict before reveal.** The strongest learning moment is committing to an
   answer, then seeing it validated or corrected.
6. **Time-to-first-insight under 30 seconds.** Open on the optimal approach,
   with a sensible example already loaded.

## Shipped (this pass)

- [x] 1D/2D DP pages: core logic for every question, optimal-first tabs,
      optimal-first visualizer, per-question icons.
- [x] `AlgoVisualizer`: topic `icon`, dual-row `secondary` state (input beside
      the dp table), clickable code lines, clickable array cells, arrow-key
      stepping.
- [x] `DPGridVisualizer`: topic `icon`, `defaultApproach`, speed slider,
      row/column index headers, filtered legend, clickable code lines,
      clickable grid cells.
- [x] Rich per-question DP traces: call paths for brute force, dependency
      highlights, decision variables, and a final `done` summary for every run.
- [x] New practice problems: Climbing Stairs (1D) and Unique Paths II (2D).
- [x] Bespoke per-problem DP visualizers in `src/components/guide/dp/` built on
      `DpVisualizerShell` (narration, state/decision panel, synchronized Python
      line highlighting, transport/scrub/presets/speed), replacing the generic
      DP engines. Clickable inputs: houses, bars, digits, coins, grids, walls,
      tolls, letters and knapsack items.
- [x] Courses reordered easy → hard (1D: Climbing Stairs → House Robber →
      Maximum Subarray → Decode Ways → Coin Change → LIS; 2D: Unique Paths →
      Unique Paths II → Minimum Path Sum → LCS → Edit Distance → Knapsack).
- [x] Verification harnesses for code samples and visualizer runners (kept
      outside the repo for now; see "Next").

## Next

1. **Predict-before-reveal mode.** A toggle that hides the value the next step
   is about to compute and offers 3 choices (or a numeric input). Reveal shows
   the correct value plus the recurrence substitution. Applies to
   `AlgoVisualizer` and `DPGridVisualizer` via a `predict?: (step) => …` field
   on the runner.
2. **Path reconstruction overlay.** On the final DP step, trace back from the
   goal and paint the chosen path/alignment/items. Needs each optimal runner to
   emit a `traceback: GridHighlight[]` on its done step.
3. **"Why this cell?" hover card.** For a DP cell, evaluate the recurrence with
   real numbers (`dp[2][3] = 5 + min(4, 2)`) and list the contributors.
4. **Cross-approach diff.** Show brute vs optimal step counts side by side, and
   mark the first step where the tabulation stops repeating work.
5. **Completion + resume.** Persist per-question completion and the last step in
   `localStorage`; show a course completion ring in the sidebar and a
   "continue where you left off" CTA.
6. **Deep links to a step.** Encode the approach and step (`?approach=optimal&step=12`)
   so a learner can share an exact state.
7. **Narration levels.** "Concise" vs "explain like I'm new" variants of each
   step description, toggled in the visualizer header.
8. **Sticky mobile transport.** Pin Back/Play/Next to the bottom of the viewport
   on small screens so the controls stay reachable while the trace scrolls.
9. **Checked-in QA harness.** Move the code-sample and runner checks into
   `scripts/` (`verify-guides.ts`) and wire them to a `pnpm verify:guides`
   script so new questions cannot ship with broken snippets or dead steps.
10. **Authoring helper.** A `defineQuestion({ icon, title, code, steps })`
    wrapper so each new question is one small config instead of 200 lines of
    JSX, and the icon becomes a required field.

## Later

- Adaptive practice: track which question types a learner gets wrong and
  reorder the course accordingly.
- In-browser execution for edited code (the backend already has Piston plumbing)
  so learners can modify a snippet and see the trace regenerate.
- Per-step "ask a question" tutor anchored to the current state.
- A unified progress model across all DSA courses, not just per guide.

## How to add a question

1. Pick a topic icon and use it in the header, visualizer and index card.
2. Write the Java and Python solutions, then run the Python one against the
   documented example.
3. Build the step runner: brute force with call-path steps, optimal with
   dependency highlights, both ending in a `done` step.
4. Put the optimal approach first in the page markup and pass it as the
   visualizer default.
5. Verify desktop, 390 px, light and dark; then run `pnpm typecheck` and
   `pnpm build`.
