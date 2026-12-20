---
name: algo-visualizer
description: >-
  Use this skill when building, updating, or debugging interactive algorithm visualizers
  or step-by-step state animations in src/components/guide/.
---

# Interactive Algorithm Visualizer Development Guide

This skill guides you through creating or modifying interactive algorithm visualizers and state generators in `src/components/guide/`.

## Topic Icon (required for every new question)

Every new question's visualizer must pass an `icon` that represents the problem,
and the question header should show the same icon:

```tsx
<AlgoVisualizer icon="🏠" title="House Robber" … />
<KnapsackVisualizer icon="🎒" title="0/1 Knapsack" … />
```

- Never leave the generic `⚡` default when the problem has an obvious subject.
- Pick one icon and reuse it in the `<h2>`, the visualizer title, and any course
  index card. Do not mix 🔤 and 🔠 for the same problem.
- Examples used in this codebase: 🏠 House Robber, 📈 Maximum Subarray,
  🪙 Coin Change, 📊 LIS, 🪜 Climbing Stairs, 🔤 Decode Ways, 🎒 Knapsack,
  ✏️ Edit Distance, 🧱 obstacles, 🤖 robot paths, 🍊 Rotten Oranges,
  🏝️ Number of Islands, 🕸️ Graphs.

## Architecture & File Locations

- **Visualizer Engines** (flat, in `src/components/guide/`):
  - `AlgoVisualizer.tsx`: Generic array, pointer, and window state visualizer.
  - `GraphVisualizer.tsx`: Node/edge network, BFS/DFS traversal step inspector.
  - `TreeVisualizer.tsx`: Binary trees, BSTs, and traversals.
  - `RecursionVisualizer.tsx`: Stack frame simulation for recursive trees.
  - `SqlVisualizer.tsx`: SQL execution/plan walkthrough.
- **Topic-specific folders** (co-locate the component with its `data.ts`):
  - `guide/dp/` — bespoke DP visualizers + `DpVisualizerShell` + `data.ts`
    (code strings and presets: climbing stairs, house robber, coin change,
    decode ways, edit distance, knapsack, LCS/LIS, max subarray, minimum path
    sum, unique paths, unique paths II).
  - `guide/graph/` — `NumberOfIslandsVisualizer`, `RottenOrangesVisualizer`,
    `data.ts`.
  - `guide/hashmap/` — the eight hashmap problem visualizers + `data.ts`.
  - `guide/trie/` — `Q1…Q10` trie components + `data.ts`.
- **State Step Generators** (`*Visualizations.ts`, flat): sliding-window,
  two-pointer, graph, hashing, linked list, queue, recursion, stack, tree,
  tree-medium, trie, trie-basic. The older `dp1DVisualizations.ts` /
  `dp2DVisualizations.ts` were consolidated into `dp/data.ts` + per-problem
  components; don't reintroduce them unless a page still imports them.

## `DpVisualizerShell` (bespoke DP)

`src/components/guide/dp/DpVisualizerShell.tsx` is the shared shell for the DP
set. Props:

```tsx
interface DpStepBase {
  line: number;        // 0-based index into pythonCode
  msg: string;
  chips: DpChip[];
  finished?: string | null;
}
interface DpVisualContext<TInput, TStep> {
  snap: TStep; input: TInput; setInput: (next: TInput) => void; stepIndex: number;
}
// props: icon, title, codeLabel, pythonCode: string[], presets: Record<string, TInput>,
// simulate: (input) => TStep[], renderVisual(ctx), renderSide?(ctx),
// sideTitle?, legend?, hint?, randomInput?, ariaLabel, footerNote?
```

- `simulate` returns snapshots in execution order; `line` is 0-based into
  `pythonCode`, which must be the exact Python shown on the page (split by `\n`).
- `presets` keys become the preset buttons; the first key is the initial input.
- `renderVisual` draws the problem's own objects; `renderSide` shows the
  decision/state. Never generic boxes when a concrete icon exists.
- The shell handles play/pause/speed, presets, random input, fullscreen
  (`useElementFullscreen` + `FullscreenButton`), and the finished banner. Don't
  hand-roll a second player.

## Bespoke DP visualizers

The reference pattern is the graph pair
`src/components/guide/graph/RottenOrangesVisualizer.tsx` and
`NumberOfIslandsVisualizer.tsx`: a narration banner, a problem-specific visual
panel, a state/decision panel, and a synchronized **Python** code panel with line
highlighting (helpers as one-liners). The DP set now lives in
`src/components/guide/dp/` and shares `DpVisualizerShell`; each component imports
its code/presets from `dp/data.ts`.

For DP courses, build one component per problem in `src/components/guide/dp/`
using `DpVisualizerShell`:

- `simulate(input)` returns snapshots in execution order: `{ line, msg, chips, finished, …state }`.
  `line` is the 0-based index into the Python code that the shell highlights.
- Mirror the **actual Python solution shown on the page** line by line. Do not
  invent a separate pseudo-language for the visualizer code.
- `renderVisual` draws the problem's own objects (houses, coins, stairs, letters,
  robot + grid, knapsack items) — never generic boxes when a concrete icon exists.
- `renderSide` shows the decision/state for the current step (queue, candidates,
  take/skip, chosen items, decodings, …).
- Wire the whole visualizer into fullscreen with `useElementFullscreen` +
  `FullscreenButton` (see `DpVisualizerShell`, `GraphVisualizer`,
  `NumberOfIslandsVisualizer`, `RottenOrangesVisualizer`) so learners can play
  fullscreen. The hook uses the native Fullscreen API with a fixed-overlay
  fallback; do not hand-roll a second mechanism.
- End with a `finished` banner and a summary narration step.
- Wire cell clicks to edit the input (cycle values, toggle obstacles, resize
  grids) so learners can tinker, like the orange grid.

Generic engines (`AlgoVisualizer`, `TreeVisualizer`, `GraphVisualizer`) remain
for sliding-window / two-pointer / tree / graph courses where a shared model
fits. DP visualizers are bespoke because the state being taught is the table
itself plus problem-specific objects.

## How to Author a Visualization Approach

In the relevant `*Visualizations.ts` file, export approach configurations satisfying the visualization engine interface:

```typescript
export interface VisualizationStep {
  array: (number | string)[];
  pointers: {
    name: string;
    index: number;
    color?: string; // semantic color e.g. "cyan", "emerald", "amber"
  }[];
  window?: {
    start: number;
    end: number;
  };
  highlights?: number[]; // indices to highlight
  description: string;   // short plain-English explanation of this exact step
  codeLine: number;      // 1-indexed line number in the code snippet
  variables?: Record<string, string | number | boolean>;
}
```

## Critical Rules for Visualizers:

1. **Step Granularity**: Break state transitions into micro-steps. Never jump from loop start to loop end in one step.
2. **Synchronized Code Highlighting**: Always map `codeLine` accurately to the active line of code being executed. Code lines are clickable (they jump to the first matching step), so a wrong mapping is directly visible.
3. **Contrast & Themes**: Do not use hardcoded hex colors for nodes, array bars, or pointers. Use CSS variables or Tailwind tokens (`bg-card`, `text-foreground`, `border-border`, `bg-primary/20`) so light and dark modes look crisp.
4. **Focus Mode**: Ensure the container uses `className="question"` with an `id` when placed inside a curriculum page so `useGuideLogic.ts` can control focus navigation.
5. **Finish every run**: the last step must set `done: true` with a summary `headline`. A run that stops mid-recursion is a bug.
6. **Show the input beside the DP table**: for 1D DP, use the `secondary` field of a step (`{ label, array, highlights }`) so the original array stays visible while the main row shows `dp`.
7. **Open on the optimal approach**: pass `defaultApproach="optimal"` (or `"sub"`) and put the optimal tab first in the page markup. Brute force stays available, but it must not be the first thing a learner sees.
8. **Always Verify**: Run `pnpm typecheck` and `pnpm build` after editing, then open the page in the browser (both themes, 390 px and desktop).
