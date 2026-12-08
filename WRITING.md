# Writing guide

How to write anything a person or an agent will read and act on in this repo:
- docs pages (`apps/docs/content/docs`), blog posts and changelog entries;
- the package docs (`packages/ui/AGENTS.md`, `packages/ui/README.md`);
- doc comments and CSS comments;
- commit, pull request and issue text.

Readers, agents most of all, act on these sentences literally. A wrong default, a
rounded number or a sample missing an import costs someone a debugging session. So the
bar is the same everywhere: every sentence is **verified**, and every sample is
**complete**.

## Steps

1. **Verify before you write.** Trace every factual claim to its source in this
   session: a prop, a default, a count, a ratio, a version range, a command, a path, a
   behaviour. Read the component's source, run the script, or open the installed or
   published package's types. When a ticket, an existing page, `AGENTS.md` or your memory
   disagrees with the code, **the code wins**: write what the code says, and record the
   difference in the pull request. *Done when* every claim you are about to write maps to
   a file and line, a command's output, or a package version you checked.
2. **Write to the reference below**, in the voice of the pages around yours. *Done when*
   each section below that applies to your change has been applied, line by line.
3. **Check the result.** *Done when* all of these hold:
   - every sample type-checks against the workspace. Paste it into a scratch file and run
     `tsc`, deleting the file before you commit. A sample that is deliberately partial
     says so in the sentence before it;
   - every link resolves, every `#anchor` exists, and every link to a heading you renamed
     is updated;
   - every number matches what its tool prints today;
   - `pnpm check` passes and `pnpm registry:build` leaves no diff. Between them they cover
     the contrast audit, the export-coverage checks on the docs pages, `COMPONENTS.md`,
     and the copy of the contract the site serves;
   - for docs pages: the docs build passes, and the page is looked at in a browser at
     1440 and 390 px, light and dark. If you changed a title, description or heading, run
     the search ranking check (`check:search` in `apps/docs/package.json`).
4. **Report what you did**: see [Pull requests](#pull-requests).

## Voice

- **Plain and direct.** Second person, present tense, active voice. One idea per
  sentence.
- **A rule carries its reason**, in the same sentence or the next: "Import from the root:
  any other path fails to resolve." A rule without a reason gets "improved" away by the
  next editor.
- **Specifics carry the claim.** Write "16.80:1", "five steps", "96 exports", not
  "excellent contrast", "a few steps", "everything".
- **State limits plainly.** Say what does not work, which versions you checked, and what
  is not done. A claim of support covers exactly what was verified: "Password reset works
  with Better Auth 1.2 to 1.7; reset by code needs 1.4 or later."
- **Name things exactly as the code does**, in backticks: `PageHeader`, `tone="muted"`,
  `text-brand`, `pnpm registry:build`.
- **British English**: colour, behaviour, organisation, licence (noun).
- **Docs describe the current release.** History goes in the changelog or the blog.

## Docs pages

- **Frontmatter**: `title`, a one-sentence `description` saying what the page covers and
  for whom, and an `eyebrow` naming its sidebar group, as every page has. The description stands alone, because it
  is the meta description and the search snippet. Quote it if it contains `: `, or the
  YAML breaks.
- **Open with an orientation sentence**: what the page covers, and what to read first,
  with a link. A page has to make sense when it is the only one read.
- **Name each heading after its subject**: "Set a band's background with `tone`", not
  "tone, not className". Search and the table of contents match on headings, and
  `checkComponentPages` requires each component family's name in a `##` or `###` heading.
- **Define a term where it first appears.** Shared terms live in the
  [glossary](apps/docs/content/docs/index.mdx); link to it rather than redefining.
- **Use the callout levels as defined** in
  [Docs components](apps/docs/content/docs/docs-components.mdx), under "Callouts: five
  levels". `danger` is only for
  a security hole, data loss, or something that will not work. A page with many red
  callouts reads as a page where nothing matters.

## Samples

- **A sample is a whole file**, with its imports, titled with its path in the app:
  `` ```tsx title="app/projects/page.tsx" ``. Agents copy samples verbatim, so a missing
  import is a broken build.
- **Samples obey the contract** in `packages/ui/AGENTS.md`: import from `@glowitd/ui`,
  use token utilities, no raw colours, no `dark:`. A sample is the strongest instruction
  on the page.
- **Put the source beside every demo.** Wrap a fenced sample in `<ComponentPreview>`; the
  site renders the preview from that same code (`apps/docs/lib/remark-preview.ts`), so the
  two cannot drift.
- **Install commands use `<InstallCommand>`**, and registry commands use
  `<RegistryCommand>`. One snippet then covers every package manager, and the registry
  host stays defined in one place (`homepage` in `packages/ui/package.json`).
- **Effects that read the theme** run in an effect after the theme class is applied (see
  the `chartColors` recipe on the components pages). A sample that reads colours during
  render returns empty strings on the server.

## Facts and figures

- **Quote numbers as the tool prints them**: contrast ratios as `pnpm check:contrast`
  prints them (`1.19:1`, `16.80:1`), and counts from the source or a script, never from
  memory or a ticket.
- **Count only what cannot drift**, or let a check enforce the count. "Three steps. There
  is no fourth" broke the day the install page gained two.
- **Third-party APIs are checked against the published package**: install it outside the
  repo and read its types. Write the version range you checked.
- **Name a file only after confirming it exists**, and give the path from the repo root.

## Links

- **Link by name, never by position.** Write "see [Install](/docs/install)", not "see
  above" or "this one": search results, agents and the Markdown routes read pages in
  pieces.
- **Docs pages link with site paths**: `/docs/tokens#which-token-to-use`.
- **The package docs ship in the npm tarball.** Link from them as the root `AGENTS.md`
  says: relative for files the package ships, absolute GitHub URLs for everything else.
  Doc comments that ship never link GitHub issues; state the fact instead.

## Blog and changelog

- **A blog post keeps its slug.** Its `date` is the day it was first published. When a
  post is materially corrected, add a dated "Updated" callout at the top saying what
  changed.
- **Changelog entries are generated from commit subjects** by the release script. Write
  the subject, and any `BREAKING CHANGE:` footer, for someone upgrading: see
  [Commit messages](CONTRIBUTING.md#commit-messages). When you hand-edit a past entry,
  leave its `version` and `date` frontmatter alone, because `pnpm check:release` compares
  them.

## Package docs and comments

- **`packages/ui/AGENTS.md` and the docs pages say the same thing.** The component tables
  on the marketing, auth and docs-components pages are copied from it, and
  `pnpm check:docs` fails when an export is missing from its page. Change both together.
- **Every exported component has a doc comment with a worked example.** Agents read it
  when they use the library, and it is often a component's only documentation.

## Pull requests

Commit subjects follow [Commit messages](CONTRIBUTING.md#commit-messages). A pull request
body has these sections, in this order. Leave one out only when it is empty, and say so:

- **Summary**: what changed and why, in two or three sentences. Reference the issue
  (`Fixes #n`, or `Part of #n` for an epic).
- **What changed**: per file or area.
- **How it was verified**: the commands you ran and what they printed, with real numbers
  ("light-theme active item 1.19:1 → 7.60:1"). Say which widths and themes you looked at.
- **Where the code disagreed with the ticket**: every place you followed the code
  instead.
- **Decisions for the reviewer**: choices you made that someone else may want to make
  differently.
- **Left undone**: anything in scope you did not finish, and why.

## Examples

Before → after, from this repo's own corrections:

- "no component in Glow contains a single `dark:` variant" → "The tokens re-point between
  themes, so you never write a `dark:` variant." The first was false (11 files contain
  one); the second is true and is the point.
- "Badge and Alert take the same five tones" → "They share four status tones: `success`,
  `warning`, `info`, `destructive`. `Badge` also has `muted`, `secondary` and `outline`."
  Checked against `alert.tsx` and `badge.tsx`.
- "Lime on white is 1.4:1" → "Lime on white is 1.19:1", as `pnpm check:contrast` prints
  it.
- "Bitbucket needs Better Auth 1.6; 1.7 removed its route" → "Bitbucket signs in through
  `signIn.social` on Better Auth 1.6 and 1.7." The first was read from the package's
  exports; the second was run against a server on each version.
