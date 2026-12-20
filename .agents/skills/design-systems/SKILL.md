---
name: design-systems
description: >-
  Use when editing the design-systems/architecture canvas: Uber/Netflix/Spotify
  data, DesignSystemGraphCanvas, ArchitectureBuilderModal, architectureSynthesizer,
  or /api/design-scenarios.
---

# Design Systems & Architecture Canvas

Use this skill for the system-design course: the architecture data files, the
interactive graph canvas, the prompt-to-architecture builder, and community
design scenarios.

## Shape of the subsystem

- Content (serializable data, no React):
  - `src/data/uberArchitectureData.ts` (~2.4k lines), `spotifyArchitectureData.ts`
    (~1.4k), `netflixArchitectureData.ts` (~1.1k)
  - `src/data/designSystemGraphData.ts` (~390 lines): `HIERARCHY_DOMAINS`,
    `GRAPH_WORLD_W/H`, `buildDesignSystemGraph()`, `GraphNodeData` — the large
    ~3,674-node hierarchy behind the canvas.
  - `src/data/systemDesignHierarchy.json` (single-line, large).
- Engine (`src/lib/architectureSynthesizer.ts`, ~2.4k lines):
  `PIPELINE_STEPS`, `BUILDER_STARTERS`, `NETFLIX_CONFIG`, `SPOTIFY_CONFIG`,
  `parsePromptToConfig`, `inferGraphDecisions`, `compileArchitectureFromConfig`,
  `BUILTIN_SCENARIOS`. It detects a topology archetype (`media` | `ai` |
  `portal`) and emits nodes/edges/views per scale tier (`startup` | `growth` |
  `global`).
- UI: `DesignSystemGraphCanvas` (custom canvas/depth filters `all|deep|core`,
  selection, hover, sticky coordinates), `ArchitectureBuilderModal`,
  `ArchitectureDeepWalkthrough`, `UberArchitectureCanvas`, plus the guide page
  `src/pages/guide/SystemDesignGuidePage.tsx` and the design-scenarios explorer.
- Persistence: `/api/design-scenarios` CRUD. Each row stores a JSON `config`
  blob plus title/summary/public flag/creator. List returns public scenarios plus
  the caller's private ones; writes require auth; update/delete are owner-or-admin.
- Feature flags: `FEATURES.designSystems.showCourse` and `.showBuilder`
  (`VITE_FEATURE_DESIGN_SYSTEMS`, `VITE_FEATURE_DESIGN_SYSTEMS_BUILDER`, both
  default `true`). Gate both the nav/trigger and the rendered section when
  disabling; keep the implementation.

## Rules

- Treat the data files as content. Keep them serializable (no functions/React
  elements) so they can be persisted as a scenario config and rendered anywhere.
- The canvas is real-scale: ~3,674 nodes. Preserve world bounds, depth filtering
  and lazy/bounded rendering; do not add unconditional full-graph rendering or
  per-frame layout work. Check performance after adding nodes/edges.
- Keep the node/edge/view shape stable. Read `GraphNodeData` and the compiler's
  output type in `designSystemGraphData.ts` / `architectureSynthesizer.ts` before
  changing fields; the canvas and the builder both depend on them.
- `compileArchitectureFromConfig` is a pure compiler (no network). Don't put
  per-user state or secrets in built-in scenarios/configs.
- `BUILTIN_SCENARIOS` drives the quick-open ids the canvas expects (`uber`,
  `netflix`, `spotify`). Add a new built-in there and, if it should be one-click
  from the canvas, add its id to that set.
- Scenario `config` is opaque JSON: validate shape in the UI/compiler, not by
  mutating the server row. Ownership is enforced server-side; don't trust
  `isOwner` from the client for writes.
- The builder's output must stay consistent with the guide's walkthrough content.
  If you change pipeline steps or archetypes, update the deep-walkthrough data
  and any copy that enumerates steps.

## Verification

1. `pnpm typecheck`, `pnpm lint`, `pnpm build`.
2. Open the canvas at desktop and 390 px: filters, selection, expand/collapse,
   scenario open/quick-open, builder open/close, and fullscreen if present.
   Confirm no page-level horizontal overflow and no console errors.
3. Create/edit/delete a private scenario as a user; confirm it disappears from
   other users' lists and an edit attempt by a non-owner gets 403.
4. Both themes; the canvas is a dark "canvas" exception, so verify text contrast
   inside it in light mode too.