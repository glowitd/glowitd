<div align="center">

# Glow

**One system, every app.**

An open-source design system for Next.js App Router apps — one stylesheet, one provider,
one import path, and a semantic token layer that makes dark mode free.

[![MIT licence](https://img.shields.io/badge/licence-MIT-D4FB4F)](LICENSE)
[![npm](https://img.shields.io/npm/v/@glowitd/ui?color=D4FB4F)](https://www.npmjs.com/package/@glowitd/ui)
[![CI](https://github.com/glowitd/glowitd/actions/workflows/ci.yml/badge.svg)](https://github.com/glowitd/glowitd/actions/workflows/ci.yml)

[Documentation](https://glowitd.dev/docs) · [Components](https://glowitd.dev/demo) ·
[Registry](https://glowitd.dev/r/index.json) · [Changelog](https://glowitd.dev/changelog) ·
[Versioning](https://glowitd.dev/docs/versioning)

</div>

---

Built on **Tailwind CSS v4**, **shadcn/ui** and **Radix**, for **Next.js App Router** and
React 19.

```bash
pnpm add @glowitd/ui
pnpm add -D tailwindcss @tailwindcss/postcss
```

```js
// postcss.config.mjs
export default { plugins: { "@tailwindcss/postcss": {} } }
```

```ts
// next.config.ts
export default { transpilePackages: ["@glowitd/ui"] }
```

```css
/* app/globals.css — Glow's stylesheet already imports Tailwind; don't import it again */
@import "@glowitd/ui/styles.css";
```

```tsx
// app/layout.tsx
import "./globals.css"
import { GlowProvider } from "@glowitd/ui"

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

That is the entire setup. Tailwind v4 runs in your app's PostCSS pipeline, which is why the
first two steps are there. `GlowProvider` gives you light/dark/system switching with no
flash, tooltip context and the toast portal.

```tsx
import { Button, PageHeader, Stat } from "@glowitd/ui"
```

> **Coding agents:** read [`packages/ui/AGENTS.md`](packages/ui/AGENTS.md). It is the whole
> contract, in five rules. It ships in the package, so in an app it is at
> `node_modules/@glowitd/ui/AGENTS.md`.

---

## What is in it

**256 exports across 95 modules** ([full index](packages/ui/COMPONENTS.md)), in four layers:

| Layer | What it covers |
| --- | --- |
| **App components** | The shadcn/Radix primitives, plus `PageHeader`, `Stat`, `EmptyState`, `Eyebrow`, `Spinner`, `Kbd`, `Code` |
| **Marketing blocks** | Whole bands of a landing page: `Hero`, `PricingTable`, `BentoGrid`, `SplitSection`, `Faq`, `SiteNav`, `SiteFooter` and 15 more |
| **Auth screens** | `SignInForm`, `SignUpForm`, password reset, magic links, five social providers — wired to Better Auth with a one-line adapter |
| **Docs components** | `Prose`, `CodeBlock`, `Callout`, `Steps`, `PropsTable`, `DocSearch` — for Fumadocs, Tailwind Typography and Shiki |

See them all running at [glowitd.dev/demo](https://glowitd.dev/demo).

### Or pull components in with the shadcn CLI

```bash
npx shadcn@latest add https://glowitd.dev/r/button.json   # one component
npx shadcn@latest add https://glowitd.dev/r/glow.json     # the whole system
npx shadcn@latest add https://glowitd.dev/r/glow-theme.json  # just the tokens
```

The registry is generated from this repository's source on every build, so it cannot
drift from the components.

---

## The idea

A fragmented front end is expensive for people and impossible for agents. Every
inconsistency a human learns to work around is context an agent has to be told. Glow
removes the choices so neither has to make them.

**One rule does most of the work: never write a raw colour.** Every component draws from
semantic tokens that re-point themselves between light and dark — so no component in Glow
contains a single `dark:` variant, and changing the palette is an edit to one file.

```tsx
// Wrong — two colours to maintain, and neither is a token
<div className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100" />

// Right — one declaration, correct in both themes
<div className="bg-card text-card-foreground" />
```

---

## Decisions worth knowing

- **One import path.** `@glowitd/ui` exports everything. The only other entry points are the
  stylesheets (`styles.css`, `fumadocs.css`, `prose.css`) and `tokens`, which re-exports
  names the root already has.
- **Source, not a bundle.** The package ships TypeScript; your app compiles it via
  `transpilePackages`, so `"use client"` boundaries stay exactly where they were written.
- **`primary` is not `brand`.** `primary` is the lime as a *surface* (near-black label,
  16.8:1 in both themes). `brand` is the same identity as *ink* — dark lime on light,
  bright lime on dark. Lime text on white is 1.4:1, so the split is deliberate.
- **Contrast is enforced, not hoped for.** `pnpm check:contrast` parses the token file and
  fails the build on any WCAG AA regression.
- **Marketing blocks are Server Components.** Only the pieces that hold state run on the
  client, and nothing above the fold animates — entrance animations server-render at
  `opacity: 0`, which would make the LCP element invisible until JavaScript ran.
- **Auth is presentational.** The library has no `better-auth` dependency: the forms take
  callbacks, and `createBetterAuthHandlers` is a structurally-typed bridge.
- **Auth error copy never confirms an account exists.** `USER_NOT_FOUND` and
  `INVALID_PASSWORD` map to the same sentence, and a reset request always reports success —
  otherwise the screens become an account-enumeration oracle.
- **The changelog is generated, and checked.** Release notes come from the commits since the
  last tag, bucketed by their conventional-commit type. A CI check fails if the package
  version, the workspace root and the docs changelog ever disagree — which they did once,
  silently, before the check existed.
- **Every story is visually tested, in both themes.** Chromatic snapshots all ~103 stories
  in light and dark on every pull request. Entrance animations are switched off there, so a
  block below the fold is captured rendered rather than at `opacity: 0`.
- **Published with Trusted Publishing.** No `NPM_TOKEN` exists in this repository; npm
  verifies the workflow's OIDC identity directly. Every release the workflow publishes
  carries a provenance attestation, and the workflow fails if the registry does not have
  one. 0.3.0 was published by hand to bootstrap the package, so it has none.

---

## Working on Glow

```bash
git clone https://github.com/glowitd/glowitd.git
cd glowitd && pnpm install
```

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Storybook on :6006 — every component, light / dark / side-by-side |
| `pnpm docs:dev` | The documentation site on :3200, including the live demos |
| `pnpm check` | Typecheck + contrast audit |
| `pnpm check:contrast` | WCAG AA audit of every token pairing, in both themes |
| `pnpm registry:build` | Regenerate the shadcn registry and `COMPONENTS.md` |
| `pnpm chromatic` | Publish Storybook to Chromatic and run visual tests |
| `pnpm release <bump> --dry-run` | Preview the next release and its changelog entry |

```
packages/ui     @glowitd/ui — tokens, components, hooks, Storybook, registry generator
apps/docs       the docs site, the live demos, and the registry at /r/*.json
scripts         the contrast audit
```

[`CONTRIBUTING.md`](CONTRIBUTING.md) has the details. The short version: no raw colours, no
`dark:` variants, add a story, and look at what you built in both themes.

---

## Licence

[MIT](LICENSE). Provider brand marks in `packages/ui/src/auth/providers.tsx` are
trademarks of their respective owners and are included for identification only — check
each provider's brand guidelines before shipping a public product.
