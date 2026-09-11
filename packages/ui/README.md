# @glow/ui

The Glow design system. See the [repo README](../../README.md) for the overview and
[`AGENTS.md`](../../AGENTS.md) for the rules.

## Install

```bash
pnpm add @glow/ui
```

```ts
// next.config.ts
export default { transpilePackages: ["@glow/ui"] }
```

```tsx
// app/layout.tsx
import "@glow/ui/styles.css"
import { GlowProvider } from "@glow/ui"
// wrap children in <GlowProvider>
```

## Exports

| Path | Contents |
| --- | --- |
| `@glow/ui` | Everything — components, `cn`, hooks, `toast`, theming |
| `@glow/ui/styles.css` | The token layer. Import once, in the root layout |
| `@glow/ui/tokens` | `palette`, `getToken`, `chartColors`, `tokenVar` |

[`COMPONENTS.md`](./COMPONENTS.md) lists every exported symbol (generated).

## Layout

```
src/components   the components; no raw colours, no dark: variants
src/theme        GlowProvider, ThemeToggle
src/hooks        useMediaQuery, useIsMobile, useCopyToClipboard
src/lib          cn(), the token helpers
src/styles       globals.css — the single source of truth for the palette
stories          Storybook: Foundations, Components, Patterns
scripts          registry + COMPONENTS.md generator
```

Internal imports are relative (`../lib/utils`), never `@/…`: consuming apps compile this
source directly and have no such alias.
