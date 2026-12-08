# Contributing to Glow

Thanks for considering it. This file covers how to get the repository running, what the
non-negotiable rules are, and what a good pull request looks like.

The design rules themselves live in [`packages/ui/AGENTS.md`](packages/ui/AGENTS.md) — read that first. It is the
contract the whole library is built on, and it is short.

---

## Getting set up

Glow is a pnpm workspace. You need **Node 20+** and **pnpm 10+**.

```bash
git clone https://github.com/glowitd/glowitd.git
cd glowitd
pnpm install
```

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Storybook on :6006 — every component, with a light / dark / side-by-side toolbar |
| `pnpm docs:dev` | The documentation site on :3200, including the live demos |
| `pnpm check` | Typecheck every package, then the contrast, merge, release and docs checks |
| `pnpm check:contrast` | WCAG AA audit of every token pairing, in both themes |
| `pnpm registry:build` | Regenerate the shadcn registry and `COMPONENTS.md` |
| `pnpm chromatic` | Publish Storybook to Chromatic and run visual tests |
| `pnpm build` | Build everything |

Storybook is the fastest loop for component work. The docs site is the one to run when you
are changing the token layer, because it exercises prose, code blocks and the Fumadocs
bridge as well.

---

## The rules that are not negotiable

These are enforced, not just encouraged. A pull request that breaks one will fail CI.

1. **No raw colours.** No hex, no `rgb()`, no `bg-zinc-800`. Semantic tokens only. The one
   exception in the entire library is `packages/ui/src/auth/providers.tsx`, where social
   logos carry their own brand colours — a recoloured Google "G" is both unrecognisable
   and against Google's brand terms.
2. **No `dark:` variants.** If you used tokens, dark mode is already correct. A `dark:`
   class is a signal that a raw colour crept in.
3. **Contrast must pass.** `pnpm check:contrast` parses the token file and checks every
   pairing the components can produce, in both themes. It fails on a regression.
4. **Internal imports are relative.** `../lib/utils`, never `@/lib/utils` — consuming apps
   compile this source and have no such alias.
5. **Never name a utility class `text-*`** unless it really is a text colour or size.
   `tailwind-merge` groups by prefix and will silently strip it when a colour is applied
   alongside. This is why the eyebrow utility is `.eyebrow`, not `.text-eyebrow`.

---

## Adding a component

<!-- These steps are the whole checklist; there is no hidden ceremony. -->

1. Put it in the right folder under `packages/ui/src/`:

   | Folder | For |
   | --- | --- |
   | `components/` | App primitives — buttons, inputs, dialogs |
   | `marketing/` | Whole bands of a landing page |
   | `auth/` | Sign-in and account screens |
   | `docs/` | Documentation, blog and release-note components |

2. Export it from `packages/ui/src/index.ts`. Components have one entry point and no per-component sub-paths.
3. Add a story under `packages/ui/stories/`, covering the states that differ — not just the
   happy path. Disabled, loading, error and empty are usually where the bugs are.
4. Run `pnpm registry:build`. The shadcn registry and `COMPONENTS.md` are generated from
   source, so both pick up the new component automatically. Commit the result.
5. Run `pnpm check`.

**Write a doc comment.** Every exported component in Glow has one, with a worked example.
This is not decoration: the doc comments are what an agent reads when it uses the library,
and they are often the only documentation a component gets.

---

## Look at what you built

The failures that matter in a component library are rarely type errors. Three bugs shipped
into Glow that no amount of reading the code would have caught, and all three were found by
looking at rendered output:

- A utility named `text-eyebrow` was silently stripped by `tailwind-merge`.
- `Label` is a flex container with `gap-2`, so a terms line with two links rendered with
  gaps around each one.
- A checkbox labelled by that rich text had the accessible name "I agree to the and ."

So: open the story. Flip the theme. Tab through it. Read the accessibility tree if the
component has any interactive part — it is the fastest way to catch a control with no name.

---

## Pull requests

- **One change per pull request.** A refactor and a feature in the same diff is two reviews
  pretending to be one.
- **Say what you looked at.** "Checked in both themes, tabbed through it" is worth more than
  a screenshot.
- **Report failures honestly.** If a check fails and you could not work out why, say so in
  the description. That is useful information, not an admission.
- **Write the description to [`WRITING.md`](WRITING.md#pull-requests):** summary, what
  changed, how it was verified, where the code disagreed with the issue, decisions for the
  reviewer, and anything left undone.

CI runs every step in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on every pull
request, and all of them must pass.

---

## Visual regression tests

Every story is published to [Chromatic](https://www.chromatic.com) on every pull request
and snapshotted **in both themes**. If a change alters how anything looks, the Chromatic
check on the pull request shows you exactly what and where.

The job itself does not fail on visual changes — reviewing them is the Chromatic check's
job. Approve or reject there. Merging to `main` accepts the new snapshots as the baseline,
so review happens before merge, not after.

### Running it yourself

```bash
CHROMATIC_PROJECT_TOKEN=<token> pnpm chromatic
```

Handy before opening a pull request if you have touched the token layer and want to see the
blast radius.

### Why animations are switched off there

`Reveal`, `Stagger` and `StaggerItem` start at `opacity: 0` and reveal on scroll. In a
snapshot that is two problems: the capture can land mid-animation, and anything below the
fold never enters the viewport, so it would be captured invisible.

`.storybook/preview.tsx` forces them visible when `isChromatic()` is true — the same rule
`GlowProvider` ships in its `<noscript>` block, for the same reason. Chromatic pauses CSS
animations itself, so the marquee and the spinners are already deterministic.

If you add a new animated primitive, give it a `data-slot` and add that slot to the
override, or its stories will snapshot blank.

### Snapshot cost

Snapshots = stories × modes. At ~103 stories and two themes that is ~206 per build. If it
gets expensive, turn on TurboSnap (`onlyChanged` in `packages/ui/chromatic.config.json`)
before dropping a mode — catching a regression in only one theme is most of the value here.

---

## Commit messages

Glow uses [Conventional Commits](https://www.conventionalcommits.org). This is not
bureaucracy: the changelog on the docs site is generated from these subjects, so a vague
commit message becomes a vague changelog entry that nobody can act on.

```
feat(button): add a loading state
fix: stop the tooltip flashing on mount
feat(tokens)!: rename --brand to --brand-ink
```

| Type | Goes under | Use it for |
| --- | --- | --- |
| `feat` | Added | Anything new that a user of the package can reach |
| `fix` | Fixed | A defect in existing behaviour |
| `perf` | Changed | Same behaviour, measurably faster or smaller |
| `refactor` | Changed | Internal restructuring with no behavioural change |
| `docs` | Changed | The docs site, the README, doc comments |
| `deprecate` | Deprecated | Something still works but is on its way out |
| `remove` | Removed | Something that used to exist and no longer does |
| `security` | Security | A vulnerability fix, or a hardening change |
| `revert` | Changed | Undoing an earlier commit |
| `chore`, `ci`, `build`, `test`, `style` | *(omitted)* | Housekeeping nobody upgrading needs to read about |

**Breaking changes** get a `!` after the type — `feat(tokens)!:` — and a
`BREAKING CHANGE:` footer that says what broke and what to change it to:

```
feat(tokens)!: rename --brand to --brand-ink

BREAKING CHANGE: the `--brand` custom property is now `--brand-ink`. Rename any
`var(--brand)` in your own CSS; the `text-brand` utility is unchanged.
```

The footer text is copied verbatim into a prominent callout at the top of the release
entry, so write it for someone upgrading. It runs until a blank line or the next footer
(`Closes #12`, `Co-Authored-By: …`). A `!` with no footer falls back to the subject, which
rarely says what to migrate, and the release script warns about it. A breaking commit
forces a major bump.

`chore(deps)` commits are left out like other chores, except a Dependabot bump that crosses
a major version of something in the package's `dependencies` or `peerDependencies`: that
is listed under **Changed**. A `deps` commit the script cannot read as a bump is listed in a
warning, so check it by hand.

A commit without a conventional prefix is not rejected; it lands under **Changed** with its
raw subject, and the release script warns about it. That is a fallback, not a plan — it
reads exactly as well as you would expect. Merge commits are left out of the changelog
altogether.

The **scope** in brackets is optional and freeform; use the component or the area
(`button`, `tokens`, `auth`, `marketing`, `docs`).

---

## Changing the palette

Palette changes go in `packages/ui/src/styles/globals.css` and nowhere else. Then run the
contrast audit.

Be aware that `primary` and `brand` are deliberately different tokens: `primary` is the
brand colour as a *surface* (with a near-black label), `brand` is the same identity as
*ink* (links, icons, eyebrows). Lime text on white is 1.4:1, which is why the split exists.
Collapsing them back into one token will fail the audit.

---

## Releasing

Maintainers only. Releases are manual, from the **Actions** tab → **Release** →
*Run workflow*. Pick `patch`, `minor` or `major` and optionally write a one-line summary.

The workflow verifies everything first — `pnpm check`, a fresh registry, a Storybook build,
the Cache Components app and a docs build, the same steps as CI — and only then touches a
version number. A broken release costs far more than a delayed one.

Then it:

1. Generates `apps/docs/content/changelog/vX-Y-Z.mdx` from the commits since the last tag,
   bucketed by their conventional-commit type, with the version's release notes if it has
   any (see [Release notes](#release-notes)).
2. Writes the new version to both `package.json` files.
3. Commits as `chore(release): vX.Y.Z` and tags `vX.Y.Z`.
4. Publishes to npm with **Trusted Publishing** — the workflow's OIDC identity is exchanged
   for a short-lived credential, so there is no `NPM_TOKEN` in this repository to leak or
   rotate. Publishing also attaches a provenance attestation.
5. Pushes the commit and the tag, and opens a GitHub Release using the changelog entry.
6. Checks the registry has an SLSA provenance attestation for the new version, and fails
   the run if it does not. This runs last because a publish cannot be undone: failing
   earlier would leave a version on npm with no tag behind it.

Publishing happens *before* the push, so a failed publish leaves nothing tagged remotely.

### Release notes

The workflow writes the changelog entry and publishes it in the same run, so nobody can
edit the entry before it is public. Anything written by hand goes into two optional files
for the version, committed before the release:

| File | What `scripts/release.mjs` does with it |
| --- | --- |
| `apps/docs/content/release-notes/vX-Y-Z.md` | Its frontmatter `summary` becomes the entry's description, unless the workflow's summary field is filled in. Its body, MDX, goes after the breaking-changes callout, so it reaches the changelog page and the GitHub Release |
| `apps/docs/content/release-notes/vX-Y-Z-exclude.txt` | One commit SHA per line, with `#` comments. Those commits are left out of the entry's sections: for example a `fix` to a component that is new in the same release, which nobody upgrading ever had |

`pnpm release <bump> --dry-run` prints which files it read, every excluded commit, and a
warning for a SHA that matches nothing. Breaking changes need no file: each
`BREAKING CHANGE:` footer is copied into the callout.

### Cutting a release

These are the steps for 1.0.0, in order. They are the maintainer's: an agent or contributor
prepares the release notes, and never runs them.

1. **Merge `v1` into `main` with a merge commit, not a squash.** A squash collapses the
   changelog to one line, and changes every SHA the exclude list names. Until the merge,
   the links `AGENTS.md` makes to `blob/main/` files that exist only on `v1` are dead.
2. **Confirm CI is green on `main`.**
3. **Confirm the docs are live on `https://glowitd.dev`**, the `homepage` in
   `packages/ui/package.json`: `https://glowitd.dev/r/button.json` returns the registry
   item. On the production deployment `GLOW_REGISTRY_URL` must be unset or
   `https://glowitd.dev`, so the registry's JSON and the docs' commands name the same host.
4. **Preview the entry.** On `main`, `pnpm release major --dry-run` should print
   `release notes: apps/docs/content/release-notes/v1-0-0.md`, two breaking changes, the
   excluded commits, and no warnings. Read the MDX it prints.
5. **Run the Release workflow from `main`** with bump `major`. Leave the summary field blank:
   the summary comes from `v1-0-0.md`. Text typed into the field replaces it.
6. **Check the result**: the npm page (`https://www.npmjs.com/package/@glowitd/ui`) shows
   1.0.0 with a provenance badge, the GitHub Release `v1.0.0` has the notes, and
   `https://glowitd.dev/changelog` lists 1.0.0 once the docs redeploy from `main`.

### Trying it without publishing

Tick **dry run** in the workflow, or locally:

```bash
pnpm release minor --dry-run
```

That prints the commits it found, how it bucketed them, and the exact MDX it would write —
and changes nothing.

### If the bump looks wrong

The script compares your choice against the commits and warns when they disagree — a
breaking change with a `patch` bump, say. It warns rather than refuses, because there are
legitimate reasons to override, but read the warning before you do.

### Setting up Trusted Publishing

One-time, on npmjs.com: **@glowitd/ui → Settings → Trusted Publisher → GitHub Actions**,
with this repository and `release.yml` as the workflow. Note that npm requires the package
to exist first, so the very first version has to be published by hand:

```bash
cd packages/ui && npm publish --access public
```

That bootstrap version cannot carry provenance — provenance needs a CI OIDC identity, and a
laptop has none. For Glow that version is 0.3.0; provenance starts with the first workflow
release. Configure the Trusted Publisher on npmjs.com *before* that first run, or the
publish step fails.

---

## Reporting bugs

Open an issue with the component, what you expected, what happened, and — if it is visual —
which theme. A minimal reproduction in a CodeSandbox or a StackBlitz is ideal but not
required.

For security issues, see [`SECURITY.md`](SECURITY.md). Do not open a public issue.
