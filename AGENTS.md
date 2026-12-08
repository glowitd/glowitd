# Glow — instructions for coding agents

Glow is an open-source design system for Next.js App Router apps.

**The contract lives in [`packages/ui/AGENTS.md`](packages/ui/AGENTS.md).** Read it before
writing or reviewing any UI, in this repo or in an app: the five rules, app setup, recipes,
and the marketing, auth and docs layers. It ships in the npm package, so apps read the same
file at `node_modules/@glowitd/ui/AGENTS.md`.

This file covers working on Glow itself.

---

## Working on Glow itself

| Task | Command |
| --- | --- |
| Storybook (every component, light/dark/side-by-side) | `pnpm storybook` |
| Docs site, demos and registry | `pnpm docs:dev` → http://localhost:3200 |
| Types | `pnpm typecheck` |
| Contrast audit of every token pair, both themes | `pnpm check:contrast` |
| `cn()` merges every custom `text-*` utility correctly | `pnpm check:merge` |
| The date helpers give the right day for every preset, month end, leap day and time zone | `pnpm check:dates` |
| `DataTable`'s URL parser reads what its hook writes, and drops what it cannot read | `pnpm check:url` |
| `DataTable`'s CSV export formats, quotes and escapes formulas, and saved views compare and reopen | `pnpm check:csv` |
| `parseWizardStep` never lets a URL skip ahead, and lands a missing step where the reader left off | `pnpm check:wizard` |
| Rebuild the registry, `COMPONENTS.md` and the site's copies of the contract | `pnpm registry:build` |
| Verify version ↔ changelog consistency | `pnpm check:release` |
| Every marketing, auth and docs export is named on its docs page | `pnpm check:docs` |
| Types and all eight checks above (contrast, merge, dates, URL, CSV, wizard, release, docs) | `pnpm check` |
| `next build` of `apps/cache-components`, an app with `cacheComponents` on that renders the components a prerender once failed on. CI runs it; `pnpm check` does not | `pnpm check:cache-components` |
| Search ranking regression check, against a running docs site | `pnpm --filter @glowitd/docs check:search [url]` |
| Preview a release without changing anything | `pnpm release <patch\|minor\|major> --dry-run` |

The registry is served from the docs site at `/r/*.json`, so `registry:build` writes into
`apps/docs/public/r`. It also copies `packages/ui/AGENTS.md` and `COMPONENTS.md` to
`apps/docs/public`, served at `/AGENTS.md` and `/COMPONENTS.md` (with `./src/…` links
rewritten to GitHub). CI fails if a component or the contract changed without regenerating
them.

**The registry host is written in one place: `homepage` in `packages/ui/package.json`.**
`registry:build` bakes it into every item URL and `registryDependencies` entry, and the docs
site (`apps/docs/lib/site.ts`) uses it for metadata and the registry commands it shows. Two
environment variables override it:

| Variable | Read by | Effect |
| --- | --- | --- |
| `GLOW_REGISTRY_URL` | `registry:build` and the docs site | Moves the generated JSON and the commands in the docs together. Set it on preview deploys |
| `NEXT_PUBLIC_REGISTRY_URL` | The docs site only | Overrides the host in the docs' commands, not in the JSON |

To try the registry locally: `GLOW_REGISTRY_URL=http://localhost:3200 pnpm registry:build`,
then `GLOW_REGISTRY_URL=http://localhost:3200 pnpm docs:dev`. Do not commit the JSON that
writes; CI expects it built against the default host.

**Commits use [Conventional Commits](https://www.conventionalcommits.org)** — `feat:`,
`fix:`, `perf:`, `docs:`, `refactor:`, `deprecate:`, `remove:`, `security:`, and `!` or a
`BREAKING CHANGE:` footer for breaking changes. The docs site's changelog is generated
from these subjects, so a vague message becomes a vague release note. `chore`, `ci`,
`build`, `test` and `style` are omitted from the changelog on purpose; the exception is a
Dependabot `chore(deps)` bump that crosses a major of a package dependency, which is listed
under Changed.

**Describe every break in a `BREAKING CHANGE:` footer**: what broke and what to change it
to. The footer text is copied into the release entry's breaking-changes callout verbatim.
A `!` with no footer puts the subject there instead, and the release script warns.

**Never edit a version number by hand.** `packages/ui/package.json`, the workspace root and
the changelog entry under `apps/docs/content/changelog/` must agree; `pnpm check:release`
fails CI when they do not. Releases are cut by the Release workflow, which writes all three.

Rules for changing the library:

- **Palette changes go in `packages/ui/src/styles/globals.css` and nowhere else.** Then run
  `pnpm check:contrast` — it fails the build on any WCAG AA regression.
- **Components must not contain raw colours either.** Same rule 2 applies inside the library.
- **Never read the clock or a random number while rendering.** `new Date()`, `Date.now()`
  and `Math.random()` during a render fail the build of an app with `cacheComponents` on.
  Read them in an event handler, or after hydration with `useSyncExternalStore` and a
  server snapshot, as `useToday` in `calendar.tsx` does. Add a page that renders a new
  component of this kind to `apps/cache-components`, which CI builds.
- **Never name a utility class `text-*` unless it really is a text colour or size.**
  `tailwind-merge` groups by prefix and will silently strip it when a colour is applied
  alongside. This is why the eyebrow utility is `.eyebrow`, not `.text-eyebrow`. A real
  text size or colour (a new `--text-*` in `@theme`, or a `.text-*` class) must be
  registered in `packages/ui/src/lib/utils.ts`; `pnpm check:merge` fails until it is.
- Add a new component to `src/components/`, export it from `src/index.ts`, and add a story
  under `stories/`. The registry and `COMPONENTS.md` pick it up automatically. An app-layer
  component also needs a heading on its group's page in `apps/docs/content/docs/components/`
  and a link in the overview table in that folder's `index.mdx`: `pnpm registry:build`
  fails until it has both.
- Internal imports are **relative** (`../lib/utils`), never `@/…` — consuming apps compile
  this source and have no such alias.
- **`exports` in `packages/ui/package.json` lists every public entry point; there is no
  catch-all.** A new stylesheet or sub-path needs its own entry, plus a row in rule 1 of
  `packages/ui/AGENTS.md` and in the `packages/ui/README.md` Exports table.
- **`packages/ui/AGENTS.md` and `README.md` ship in the tarball, so every link in them must
  resolve inside `node_modules/@glowitd/ui`.** Link files the package ships (`src`,
  `COMPONENTS.md`) relatively (`./src/…`); link everything else by absolute GitHub URL
  (`https://github.com/glowitd/glowitd/blob/main/…`).

**Before writing or editing prose or a code sample, read [`WRITING.md`](WRITING.md).** That
covers docs pages, blog posts, changelog entries, `packages/ui/AGENTS.md`, the README, doc
comments, and commit, pull request and issue text. It is the house style, and the checklist
that keeps a page from going back for another review.
