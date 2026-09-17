/**
 * Chromatic modes — the variations every story is snapshotted in.
 *
 * A mode is just a set of Storybook globals. These two drive the `theme`
 * global that `preview.tsx` reads, so each story is captured once in light and
 * once in dark.
 *
 * Both themes matter here more than in most design systems: the whole premise
 * is that components carry no `dark:` variants and the token layer handles it.
 * A regression that only shows in one theme is exactly the kind this catches.
 *
 * ---------------------------------------------------------------------------
 * COST
 * ---------------------------------------------------------------------------
 * Snapshots = stories × modes. At ~103 stories that is ~206 per build. If that
 * becomes expensive there are two levers, in order of preference:
 *
 *   1. Turn on TurboSnap (`onlyChanged` in chromatic.config.json), which only
 *      snapshots stories affected by the diff.
 *   2. Drop to a single mode. Do NOT use the toolbar's "split" view for this —
 *      it renders each story at half width, so the marketing blocks would be
 *      snapshotted in their tablet layout rather than their real one.
 */
export const themeModes = {
  light: { theme: "light" },
  dark: { theme: "dark" },
} as const
