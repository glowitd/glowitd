# Glow

The shared design system and component library for GFS Next.js apps.
Built on **Tailwind CSS v4**, **shadcn/ui** and **Radix**, for **Next.js App Router** and React 19.

The palette comes from the Carrier Proxy Replatform deck: a cool near-black neutral ramp and
a single lime accent (`#D4FB4F`). Dark mode is the deck's native palette; light mode is
derived from the same ramps, with the brand colour switching from surface-lime to a dark
lime wherever it has to work as ink.

> **Coding agents: read [`AGENTS.md`](AGENTS.md).** It is the whole contract in five rules.

---

## Use it in an app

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <GlowProvider>{children}</GlowProvider>
      </body>
    </html>
  )
}
```

That is the entire setup. `GlowProvider` gives you light/dark/system switching with no
flash, tooltip context and the toast portal.

```tsx
import { Button, PageHeader, Stat } from "@glow/ui"
```

Every export is listed in [`packages/ui/COMPONENTS.md`](packages/ui/COMPONENTS.md)
(generated — 156 exports across 47 modules).

### Or pull components in with the shadcn CLI

```bash
npx shadcn@latest add https://glow.gfsdeliver.com/r/button.json   # one component
npx shadcn@latest add https://glow.gfsdeliver.com/r/glow.json     # the whole system
npx shadcn@latest add https://glow.gfsdeliver.com/r/glow-theme.json  # just the tokens
```

The registry is generated from this repo's source on every build, so it cannot drift.

---

## This repo

```
packages/ui     @glow/ui — tokens, components, hooks, Storybook, registry generator
apps/web        kitchen-sink app; also hosts the registry at /r/*.json
scripts         contrast audit
```

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Storybook on :6006 — every component, with a light / dark / side-by-side toolbar |
| `pnpm dev` | The kitchen-sink app on :3100 |
| `pnpm check` | Typecheck + contrast audit |
| `pnpm check:contrast` | WCAG AA audit of every token pairing, in both themes |
| `pnpm registry:build` | Regenerate the shadcn registry and `COMPONENTS.md` |
| `pnpm build` | Build everything |

## Design decisions worth knowing

- **One import path.** `@glow/ui` exports everything. No sub-paths to guess at.
- **Source, not a bundle.** The package ships TypeScript; the app compiles it via
  `transpilePackages`. `"use client"` boundaries stay exactly where they were written.
- **Semantic tokens only.** Components contain no raw colours and no `dark:` variants, so a
  theme change is a change to one CSS file.
- **`primary` vs `brand`.** `primary` is lime as a *surface* (with a near-black label — 16.8:1
  in both themes). `brand` is the brand as *ink*: dark lime on light, bright lime on dark.
  Lime text on white fails contrast, so that split is deliberate.
- **Contrast is enforced, not hoped for.** `pnpm check:contrast` parses the token file and
  fails on any AA regression. Boundary-contrast items (hairlines, the lime button's edge)
  are reported as advisory notes with the reasoning.

## Licence

Internal to GFS.
