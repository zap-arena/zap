---
name: ui-components
description: >-
  Use this skill when building, editing or reviewing UI in ZAP: shadcn/Radix
  primitives in src/components/ui, app-level components, pages, design tokens,
  Tailwind styling, dark/light theming, responsive layouts, accessibility and
  motion.
---

# ZAP UI Component Guide

Use this skill for any change that renders pixels: a new component, a page
section, a visualizer shell, a dialog, a button variant or a CSS token.

## 1. Where things live

| Path | What belongs there |
|---|---|
| `src/components/ui/` | shadcn/ui primitives (Radix + `cva` + `cn`). Copy the existing style; do not reinvent. |
| `src/components/` | App components shared across pages (`Navbar`, `ThunderLogo`, `Snowfall`, …). |
| `src/components/guide/` | Course/visualizer components (`CodeColumn`, `GraphVisualizer`, `SqlVisualizer`, …), with topic subfolders `dp/`, `graph/`, `hashmap/`, `trie/`. Bespoke DP components live in `dp/` and share `DpVisualizerShell`; graph pairs (Rotten Oranges, Number of Islands) live in `graph/`. |
| `src/pages/` | Route-level pages. |
| `src/index.css` | Design tokens (`:root`, `.dark`) and legacy global guide CSS. |
| `tailwind.config.js` | Tailwind theme extensions and font families. |
| `src/lib/utils.ts` | `cn()` = `twMerge(clsx(...))` for conditional/merged classes. |
| `src/config/features.ts` | Feature flags for WIP UI. |
| `src/hooks/useGuideLogic.ts` | Guide behavior: focus mode, language switch, question nav, sidebar toggle. |

`@/` is an alias for `src/` (Vite + tsconfig paths).

Stack: React 19, Vite 7, TypeScript 5.9, Tailwind CSS **3.4** (not v4),
React Router 7, Radix UI, `lucide-react` icons, `motion` for animation.

## 2. The design-system contract

- **Use semantic Tailwind tokens**, never raw palette values for surfaces:
  `bg-background`, `text-foreground`, `border-border`, `bg-card`,
  `text-card-foreground`, `bg-muted`, `text-muted-foreground`, `bg-primary`,
  `text-primary-foreground`, `bg-secondary`, `bg-accent`, `bg-popover`,
  `text-destructive`, `border-input`, `ring-ring`, plus `success`, `warning`
  and `info`.
- Tokens are HSL CSS variables defined in `src/index.css` under `:root` and
  `.dark`, wired into Tailwind in `tailwind.config.js`. Adding a new semantic
  color means adding it in **both** places.
- `--brand` is fixed; `--primary` is user-customizable by the theme color
  picker. Use `brand` when the color must not change.
- Fonts: body `Plus Jakarta Sans` (`font-sans`), code `Geist Mono`
  (`font-mono`, `--font-code`). The ZAP logo uses Playfair Display inline.
- Radius uses `--radius` via `rounded-lg/md/sm`; shadows use the
  `--shadow-*` variables; easing uses `--ease-spring` / `--ease-smooth`.
- `darkMode: ["class"]` — dark mode is the `.dark` class on `<html>`, so always
  supply `dark:` variants when a token alone is not enough.

```tsx
// Good: adapts to theme
<div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">

// Bad: frozen palette, unreadable in one theme
<div style={{ background: "#0d1117", color: "#e6edf3" }}>
```

A few showcases (graph/tree galleries, code panels) intentionally use a dark
"canvas" in both themes. That is an exception: keep the card around it themed
and make sure the text inside the dark canvas is light in both modes.

## 3. Iconography

- Every new question, card or visualization picks an icon that represents its
  subject, not a generic ⚡ or 📊. Use the same icon in the question header, the
  visualizer title and the course index card.
- One icon per topic, reused consistently: 🏠 House Robber, 🪙 Coin Change,
  🪜 Climbing Stairs, 🧱 obstacles, 🤖 robot paths, 🎒 Knapsack, ✏️ Edit
  Distance, 🍊 Rotten Oranges, 🏝️ Number of Islands, 🕸️ Graphs.
- Emoji are fine for course iconography; use `lucide-react` for functional UI
  icons (buttons, menus, status) and always mark decorative icons
  `aria-hidden="true"`.

## 4. Authoring a primitive or component

Follow the existing shadcn "new-york" pattern (`components.json`):

```tsx
const cardVariants = cva("rounded-lg border bg-card text-card-foreground", {
  variants: {
    tone: { default: "border-border", accent: "border-primary/40" },
  },
  defaultVariants: { tone: "default" },
});

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone, ...props }, ref) => (
    <div ref={ref} className={cn(cardVariants({ tone, className }))} {...props} />
  ),
);
Card.displayName = "Card";
```

Rules:
- Merge classes through `cn()`; never concatenate Tailwind class strings.
- Use `asChild` + Radix `Slot` when a component must forward to a child
  (`<Button asChild><Link … /></Button>`).
- Keep primitives uncontrolled by default and accept controlled props when the
  consumer needs them (see `dialog`, `dropdown-menu`).
- Compound components export named parts (`CardHeader`, `CardContent`, …).
- Portals for overlays come from Radix; do not hand-roll `createPortal` unless
  escaping a CSS `transform`/`contain`/`overflow` context (fullscreen players).
- Icons come from `lucide-react`; size them with the `size` prop and
  `aria-hidden="true"` when decorative.

## 5. Accessibility checklist

- Interactive element = real `<button>`, `<a>` or Radix primitive, never a
  clickable `<div>`.
- Every icon-only button needs `aria-label` (and `title` if it has no tooltip).
- Toggles use `aria-pressed`; disclosures use `aria-expanded` +
  `aria-controls`.
- Dialogs/sheets get a title (`DialogTitle`, `SheetTitle`) even if visually
  hidden (`sr-only`).
- Keep a visible focus style: `focus-visible:ring-1 focus-visible:ring-ring` or
  `outline`.
- Respect `prefers-reduced-motion` for any non-trivial animation.

## 6. Responsive & mobile

- Test at **390 px** width (iPhone/Pixel) as well as desktop.
- Prefer fluid grids (`grid-cols-1 lg:grid-cols-2`), `min-w-0` on flex/grid
  children, and `flex-wrap` for control rows.
- Any wide content (tables, code, SVG) must own its overflow
  (`overflow-x-auto` on the container), never the page.
- Check `document.documentElement.scrollWidth === innerWidth` in the browser.

## 7. Light/dark and visual verification

For every UI change, open the page in both themes at desktop and mobile:

```bash
pnpm run dev --port 5173   # http://localhost:5173
pnpm typecheck            # tsc --noEmit
pnpm lint                 # biome lint .
pnpm build                # tsc -b && vite build
```

Screenshot or inspect the page, and check the console for React errors.
Common failure: white text on a light background because a `dark:`-only color
was used for a themed surface.

## 8. Motion and seasonal effects

- CSS transitions for hover/focus; `motion` for orchestrated sequences.
- Christmas UI must stay gated by `isChristmasSeason()` from
  `src/lib/christmas.ts` (Dec 18–25). Do not render seasonal decorations
  outside that window; the snowfall canvas and its toggle already follow it.
- Snowfall/particles use a canvas; ensure the animation loop is cleaned up on
  unmount and `y` only increases (snow falls from the top, wind is horizontal).

## 9. Feature flags

Any WIP/experimental UI goes behind `FEATURES` from `src/config/features.ts`:
gate both the trigger and the rendered section, keep the implementation, and
default to `false`. Never scatter `import.meta.env` checks in components.

## 10. Repo-specific pitfalls

- `src/index.css` contains legacy global rules with high specificity and
  `!important` (notably `.layout span:not(...)` forcing Plus Jakarta Sans).
  New spans inside a guide layout that need another font must either use an
  excluded class (`.code-line`, `.code-tok`, `.code-lang-meta`, `.q-index`),
  add a new exclusion, or scope the rule more tightly. Check the computed
  `font-family` in DevTools.
- Guide code blocks should use `CodeColumn` (`src/components/guide/CodeColumn.tsx`)
  instead of hand-written `<pre><code>`, and per-approach language switches use
  `QuickLangSwitch`. The global language switch works through
  `data-lang` attributes handled by `useGuideLogic`.
- Question sections in guides need `className="question"` and an `id` (`q1`,
  …) so focus mode and the progress counter can find them.
- Sticky headers offset guide anchors; if you change the navbar height, update
  the `top` / `scroll-margin-top` values used by the guide layout.
- Do not hardcode counts ("7 problems") in marketing cards; they drift. Update
  `src/pages/CurriculumDSAPage.tsx` when adding a course question.
- Contest UI: keep the fullscreen guard and the proctoring overlay. The workspace
  must not become usable without fullscreen, and the lock/blocked state must
  cover the IDE rather than rendering inline. `useProctoring` counts tab switches
  and shows the blocked state; the server enforces the real lock (`/unlock`,
  submit guards). Don't "temporarily" bypass either.
- Presence: `LivePresenceBadge` uses `/api/presence/online` (60s TTL, DB with an
  in-memory fallback). Send heartbeat/leave on mount/unmount and clean up on
  navigation; respect `FEATURES.presence.showOnlineCount`.

## 11. Before you call it done

- [ ] Uses semantic tokens; both themes verified.
- [ ] 390 px and desktop verified; no page-level horizontal overflow.
- [ ] Keyboard reachable, labelled, focus visible.
- [ ] No unused imports/vars (`noUnusedLocals` is on).
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm build` pass.
