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
| Docs site, demos and registry | `pnpm docs` → http://localhost:3200 |
| Types | `pnpm typecheck` |
| Contrast audit of every token pair, both themes | `pnpm check:contrast` |
| `cn()` merges every custom `text-*` utility correctly | `pnpm check:merge` |
| Rebuild the registry, `COMPONENTS.md` and the site's copies of the contract | `pnpm registry:build` |
| Verify version ↔ changelog consistency | `pnpm check:release` |
| Every marketing, auth and docs export is named on its docs page | `pnpm check:docs` |
| Types and all four checks above (contrast, merge, release, docs) | `pnpm check` |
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
then `GLOW_REGISTRY_URL=http://localhost:3200 pnpm docs`. Do not commit the JSON that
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

Rules for writing the docs (`apps/docs/content/docs`; the blog and changelog can be looser).
The [Contributing page](apps/docs/content/docs/contributing.mdx) gives the reason for each:

- One-sentence frontmatter `description` saying what the page covers and for whom.
- Every `##` heading names its subject. Renaming one? Update links to its anchor.
- Open each page with one orientation sentence: what it covers, what to read first.
- Give a reason with every rule.
- Source beside every demo: wrap a fenced sample in `<ComponentPreview>`, which renders it
  live from that code (`apps/docs/lib/remark-preview.ts`). Never a demo without source.
- Complete samples, titled with their path: `title="components/deploy-button.tsx"`.
- Callout levels as defined on the docs-components page; `danger` only for a security hole,
  data loss, or something that will not work.
- British spelling. No instruction that depends on position ("above", "below", "this one"):
  name the thing and link it. Define a term where it is first used; the glossary is on the
  docs introduction page.
