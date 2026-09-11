# Contributing to Glow

Thanks for considering it. This file covers how to get the repository running, what the
non-negotiable rules are, and what a good pull request looks like.

The design rules themselves live in [`AGENTS.md`](AGENTS.md) — read that first. It is the
contract the whole library is built on, and it is short.

---

## Getting set up

Glow is a pnpm workspace. You need **Node 20+** and **pnpm 10+**.

```bash
git clone https://github.com/glowitd/glow.git
cd glow
pnpm install
```

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Storybook on :6006 — every component, with a light / dark / side-by-side toolbar |
| `pnpm docs` | The documentation site on :3200, including the live demos |
| `pnpm check` | Typecheck every package, then audit contrast |
| `pnpm check:contrast` | WCAG AA audit of every token pairing, in both themes |
| `pnpm registry:build` | Regenerate the shadcn registry and `COMPONENTS.md` |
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

2. Export it from `packages/ui/src/index.ts`. There is one entry point and no sub-paths.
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
- Commit messages: a short imperative subject, then a body explaining *why* if it is not
  obvious. No prefix convention is enforced.

CI runs typecheck, the contrast audit, a Storybook build and a docs build on every pull
request. All four must pass.

---

## Changing the palette

Palette changes go in `packages/ui/src/styles/globals.css` and nowhere else. Then run the
contrast audit.

Be aware that `primary` and `brand` are deliberately different tokens: `primary` is the
brand colour as a *surface* (with a near-black label), `brand` is the same identity as
*ink* (links, icons, eyebrows). Lime text on white is 1.4:1, which is why the split exists.
Collapsing them back into one token will fail the audit.

---

## Reporting bugs

Open an issue with the component, what you expected, what happened, and — if it is visual —
which theme. A minimal reproduction in a CodeSandbox or a StackBlitz is ideal but not
required.

For security issues, see [`SECURITY.md`](SECURITY.md). Do not open a public issue.
