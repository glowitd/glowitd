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
(generated — 256 exports across 95 modules).

### Two layers

**App components** — the shadcn/Radix primitives plus a few Glow additions: `Button`,
`Card`, `Table`, `Form`, `PageHeader`, `Stat`, `EmptyState`, `Eyebrow`.

**Auth screens** — `AuthLayout` (centred or split), `SignInForm`, `SignUpForm`,
`ForgotPasswordForm`, `ResetPasswordForm`, `CheckEmail`, `VerifyEmailNotice`,
`SocialButtons`, `PasswordField`. Email + password, magic link, and social sign-in with
Google, Microsoft, GitHub, Facebook and Bitbucket. Presentational — wire them to Better
Auth with the one-line `createBetterAuthHandlers` adapter. Demo routes under
[`apps/web/app/auth`](apps/web/app/auth).

**Docs components** — `Prose`, `CodeBlock`, `InstallCommand`, `Callout`, `Steps`,
`DocCards`, `FileTree`, `TableOfContents`, `PropsTable`, `Endpoint`, `ComponentPreview`,
`DocSearch`, `PostHeader`, `Changelog`. For Fumadocs + Tailwind Typography + Shiki, with a
theme bridge that runs Fumadocs entirely on Glow's tokens. Glow's own docs site is
[`apps/docs`](apps/docs).

**Marketing blocks** — whole bands of a landing page: `Hero`, `CtaSection`, `LogoCloud`,
`FeatureGrid`, `SplitSection`, `BentoGrid`, `StatsBand`, `Testimonial`, `PricingTable`,
`ComparisonTable`, `ProcessSteps`, `Timeline`, `ContentGrid`, `CaseStudyCard`, `BlogCard`,
`IntegrationGrid`, `TeamGrid`, `NewsletterSection`, `Faq`, `SiteNav`, `SiteFooter`,
`BrowserFrame`. A landing page is a flat stack of them — see
[`apps/web/app/marketing/page.tsx`](apps/web/app/marketing/page.tsx) for a complete one.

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
apps/docs       the docs site — Fumadocs, MDX, Shiki
scripts         contrast audit
```

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Storybook on :6006 — every component, with a light / dark / side-by-side toolbar |
| `pnpm dev` | The demo app on :3100 — kitchen sink at `/`, a landing page at `/marketing`, auth screens under `/auth` |
| `pnpm docs` | The documentation site on :3200 |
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
- **Marketing blocks are Server Components.** Only the pieces that hold state — `SiteNav`,
  `PricingTable`, `NewsletterForm` and the motion primitives — run on the client.
- **Nothing above the fold animates.** Entrance animations necessarily server-render at
  `opacity: 0`, so `Hero` does not animate by default and the LCP element paints on first
  byte. `GlowProvider` also ships a `<noscript>` rule that reveals every animated element
  when scripts never run, so the page is never blank.
- **`tone="inverted"` is always dark, in both themes.** It works by putting the literal
  `dark` class on the band, which re-points every token underneath it.
- **Auth is presentational; Better Auth is an adapter.** `@glow/ui` has no `better-auth`
  dependency — the forms take plain callbacks, and `createBetterAuthHandlers` is a
  structurally-typed bridge. Storybook drives every auth state with no client at all.
- **Fumadocs runs on Glow's tokens.** Its `shadcn.css` theme re-points `--color-fd-*` at
  the exact token names Glow already defines, so the bridge only has to fill the gaps —
  status colours, the overlay, diff highlighting. Re-theme the palette and the docs site
  follows.
- **Auth error copy never confirms an account exists.** `USER_NOT_FOUND` and
  `INVALID_PASSWORD` map to the same sentence, and a reset request always reports
  success — otherwise the screens become an account-enumeration oracle.

## Licence

Internal to GFS.
