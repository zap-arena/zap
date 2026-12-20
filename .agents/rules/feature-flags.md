# Feature Flags Governance for ZAP (codezap.in)

## 1. Single Source of Truth
- All feature flags must be defined in `src/config/features.ts`.
- Never create ad-hoc local flags or inline environment checks (`import.meta.env.*`) scattered across UI components.

## 2. Naming & Declaration Schema
- Group flags logically by feature domain. The current registry in
  `src/config/features.ts` is:
  ```typescript
  export interface FeatureFlags {
    reels: { showLikeButton: boolean; showSolveButton: boolean; showGuideButton: boolean };
    conceptStory: { showDeck: boolean };
    designSystems: { showCourse: boolean; showBuilder: boolean };
    presence: { showOnlineCount: boolean };
  }
  ```
- Environment variables must follow the prefix pattern: `VITE_FEATURE_<CATEGORY>_<NAME>`.
  Current mappings: `VITE_FEATURE_REELS_LIKE`, `VITE_FEATURE_REELS_SOLVE`,
  `VITE_FEATURE_REELS_GUIDE`, `VITE_FEATURE_CONCEPT_STORY`,
  `VITE_FEATURE_DESIGN_SYSTEMS` (showCourse), `VITE_FEATURE_DESIGN_SYSTEMS_BUILDER`
  (showBuilder), `VITE_FEATURE_ONLINE_COUNT` (showOnlineCount).
- Defaults are per-flag and not all `false`: `designSystems.showCourse` and
  `showBuilder` default to `true`, and `presence.showOnlineCount` defaults to
  `true`; reels/conceptStory default to `false`. Mirror the actual default when
  adding a flag — don't assume every new flag is off.
- Use the helper `parseEnvBool(import.meta.env.VITE_..., defaultBoolean)` to ensure falsy and string `'false'` values are handled safely.
- Read flags through `FEATURES` or `isFeatureEnabled(category, key)`; never
  duplicate the parsing in a component.

## 3. Safe Gating Practice
- When disabling a feature:
  1. Gate the trigger links/buttons: `{FEATURES.<domain>.<flag> && (<Link ... />)}`.
  2. Gate the rendered section or modal: `{FEATURES.<domain>.<flag> && (<Section ... />)}`.
  3. **Preserve the implementation code** — do not delete components or handlers.
- When querying flag status dynamically in functions, use `isFeatureEnabled(category, key)`.
