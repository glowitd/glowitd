# @glowitd/ui

The Glow design system. See the [repo README](https://github.com/glowitd/glowitd#readme) for
the overview and [`AGENTS.md`](./AGENTS.md) for the rules.

**Coding agents:** `AGENTS.md` and [`COMPONENTS.md`](./COMPONENTS.md) ship in this package
and match the installed version. Point your app's own `AGENTS.md` or `CLAUDE.md` at
`node_modules/@glowitd/ui/AGENTS.md` (in `CLAUDE.md`: `@node_modules/@glowitd/ui/AGENTS.md`).

## Install

Glow needs Tailwind CSS 4.1 or later; Tailwind runs in your app's PostCSS pipeline.

```bash
pnpm add @glowitd/ui lucide-react
pnpm add -D tailwindcss @tailwindcss/postcss
```

```js
// postcss.config.mjs
export default {
  plugins: { "@tailwindcss/postcss": {} },
}
```

```ts
// next.config.ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
}

export default nextConfig
```

```css
/* app/globals.css — the app's only stylesheet entry; replace the whole file */
@import "@glowitd/ui/styles.css";
```

```tsx
// app/layout.tsx
import { Inter, JetBrains_Mono } from "next/font/google"
import { GlowProvider } from "@glowitd/ui"
import "./globals.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-glow-sans", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-glow-mono", display: "swap" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <GlowProvider>{children}</GlowProvider>
      </body>
    </html>
  )
}
```

`styles.css` already imports Tailwind and points it at Glow's own source, so `globals.css`
needs no `@import "tailwindcss"` of its own; adding one emits Tailwind's base styles twice.
Put your app's own CSS in `globals.css`, after the Glow import.

## Exports

These are the only entry points; any other `@glowitd/ui/…` path fails to resolve.

| Path | Contents |
| --- | --- |
| `@glowitd/ui` | Everything — components, `cn`, hooks, `toast`, theming, token helpers |
| `@glowitd/ui/styles.css` | Tailwind plus the token layer. Import once, from `app/globals.css` |
| `@glowitd/ui/fumadocs.css` | Fumadocs theme bridge. Import after `styles.css` |
| `@glowitd/ui/prose.css` | Tailwind Typography + the Glow prose theme, for apps without Fumadocs |
| `@glowitd/ui/prose-theme.css` | The `.prose-glow` theme alone (already in `fumadocs.css` and `prose.css`) |
| `@glowitd/ui/tokens` | `palette`, `getToken`, `chartColors`, `tokenVar` — also exported from the root, which is preferred |

[`COMPONENTS.md`](./COMPONENTS.md) lists every exported symbol (generated).

## Layout

```
src/index.ts       the root entry point: every export
src/components     the app components; tokens only, so your app never writes a dark: variant
src/marketing      the marketing blocks: Hero, PricingTable, SiteNav, SiteFooter and the rest
src/auth           the auth screens and createBetterAuthHandlers
src/docs           the documentation, blog and changelog components
src/theme          GlowProvider, ThemeToggle
src/hooks          useMediaQuery, useIsMobile, useCopyToClipboard, useDataTableUrlState,
                   useFilterState, useLocalStorageViews, useWizardUrlState
src/lib            cn(), the token, date and number helpers, and the modules behind DataTable,
                   the charts, Wizard and the other larger components
src/styles         globals.css (the palette, the one source of truth), fumadocs.css, prose.css,
                   prose-theme.css
registry.json      the shadcn registry index
AGENTS.md          the contract for coding agents
COMPONENTS.md      every exported name (generated)
```

Internal imports are relative (`../lib/utils`), never `@/…`: consuming apps compile this
source directly and have no such alias.
