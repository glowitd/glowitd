#!/usr/bin/env node
/**
 * Cut a release.
 *
 *   node scripts/release.mjs <patch|minor|major|prerelease> [options]
 *
 *   --dry-run            Print what would change; write nothing.
 *   --summary "text"     One line for the changelog entry's description.
 *                        Overrides the release notes file's `summary`.
 *   --since <ref>        Override the starting point (default: the last v* tag).
 *
 * What it does, in order:
 *
 *   1. Works out the next version from `packages/ui/package.json`.
 *   2. Reads the commits since the last release tag, merges left out, and
 *      buckets them into Keep a Changelog sections using their
 *      conventional-commit type. The breaking-changes callout takes the text of
 *      each `BREAKING CHANGE:` footer, and major bumps of the package's
 *      dependencies are listed even though `chore(deps)` is otherwise omitted.
 *      A subject that is not a Conventional Commit is listed under Changed,
 *      with a warning.
 *   3. Reads the version's release notes from `apps/docs/content/release-notes/`,
 *      if they exist (see RELEASE NOTES below).
 *   4. Writes `apps/docs/content/changelog/vX-Y-Z.mdx`, so the docs site's
 *      release history is part of the release rather than an afterthought.
 *   5. Writes the new version to both package.json files.
 *
 * RELEASE NOTES. The workflow writes the entry and publishes it in one run, so
 * anything a person writes for a release has to be in the repository first.
 * For version X.Y.Z, two optional files:
 *
 *   apps/docs/content/release-notes/vX-Y-Z.md
 *     Frontmatter `summary: "…"` is the entry's description when `--summary` is
 *     not passed. The body is MDX, placed after the breaking-changes callout,
 *     so it reaches the docs site and the GitHub Release.
 *   apps/docs/content/release-notes/vX-Y-Z-exclude.txt
 *     One commit SHA (7 or more characters) per line; `#` starts a comment.
 *     Those commits are left out of the entry's sections: a fix to a component
 *     that is new in the same release, for example. A breaking commit's footer
 *     stays in the callout even when it is listed.
 *
 * It deliberately does NOT commit, tag, push or publish. The release workflow
 * does those, so that running this locally is always safe.
 */

import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const PKG = join(ROOT, "packages/ui/package.json")
const ROOT_PKG = join(ROOT, "package.json")
const CHANGELOG_DIR = join(ROOT, "apps/docs/content/changelog")
const NOTES_DIR = join(ROOT, "apps/docs/content/release-notes")

/* ------------------------------------------------------------------ args */

const argv = process.argv.slice(2)
const bump = argv.find((a) => !a.startsWith("-"))
const dryRun = argv.includes("--dry-run")
const flag = (name) => {
  const i = argv.indexOf(`--${name}`)
  return i === -1 ? undefined : argv[i + 1]
}

const BUMPS = ["patch", "minor", "major", "prerelease"]
if (!BUMPS.includes(bump)) {
  console.error(`Usage: node scripts/release.mjs <${BUMPS.join("|")}> [--dry-run]`)
  process.exit(1)
}

/* --------------------------------------------------------------- versions */

const pkg = JSON.parse(readFileSync(PKG, "utf8"))
const current = pkg.version

/** Minimal semver bump. No dependency, and the shapes we allow are narrow. */
function nextVersion(version, kind) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/.exec(version)
  if (!match) throw new Error(`Cannot parse version: ${version}`)
  const [, major, minor, patch, pre] = match
  const [M, m, p] = [Number(major), Number(minor), Number(patch)]

  switch (kind) {
    case "major":
      return `${M + 1}.0.0`
    case "minor":
      return `${M}.${m + 1}.0`
    case "patch":
      // A prerelease promotes to its own release rather than bumping past it.
      return pre ? `${M}.${m}.${p}` : `${M}.${m}.${p + 1}`
    case "prerelease": {
      if (!pre) return `${M}.${m}.${p + 1}-rc.0`
      const n = /(\d+)$/.exec(pre)
      return n
        ? `${M}.${m}.${p}-${pre.replace(/\d+$/, String(Number(n[1]) + 1))}`
        : `${M}.${m}.${p}-${pre}.0`
    }
  }
}

const version = nextVersion(current, bump)

/* ----------------------------------------------------------------- commits */

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim()

function lastTag() {
  if (flag("since")) return flag("since")
  try {
    return git("describe", "--tags", "--abbrev=0", "--match", "v*")
  } catch {
    return null // no releases yet
  }
}

const since = lastTag()
const range = since ? `${since}..HEAD` : "HEAD"

// %H unit-separated from %s and %b so multi-line bodies survive the split.
// Merge commits are left out: their subjects ("Merge v1 into feat/…") say
// nothing to someone upgrading, and the commits they merge are listed anyway.
const RECORD = "\x1e"
const FIELD = "\x1f"
const raw = git("log", "--no-merges", range, `--pretty=format:%H${FIELD}%s${FIELD}%b${RECORD}`)

const commits = raw
  .split(RECORD)
  .map((entry) => entry.trim())
  .filter(Boolean)
  .map((entry) => {
    const [full, subject, body = ""] = entry.split(FIELD)
    return { full, sha: full.slice(0, 7), subject, body }
  })

/* ---------------------------------------------------------- release notes */

const slug = `v${version.replace(/\./g, "-")}`
const notesPath = join(NOTES_DIR, `${slug}.md`)
const excludePath = join(NOTES_DIR, `${slug}-exclude.txt`)
const relative = (path) => path.replace(ROOT, "").replace(/\\/g, "/").replace(/^\//, "")

/** The notes file's `summary` and its MDX body, or nothing. */
function readNotes() {
  if (!existsSync(notesPath)) return { summary: undefined, body: "" }
  const text = readFileSync(notesPath, "utf8").replace(/\r\n/g, "\n")
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text)
  const front = match?.[1] ?? ""
  const value = /^summary:\s*(.+)$/m.exec(front)?.[1].trim()
  const summary = value?.startsWith('"') ? JSON.parse(value) : value
  return { summary, body: text.slice(match ? match[0].length : 0).trim() }
}

/** SHA prefixes from the exclude list, with the line each came from. */
function readExcludes() {
  if (!existsSync(excludePath)) return []
  return readFileSync(excludePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, "").trim())
    .filter(Boolean)
    .map((sha) => {
      if (!/^[0-9a-f]{7,40}$/i.test(sha)) {
        console.error(`\n  ✗ ${relative(excludePath)}: "${sha}" is not a commit SHA of 7 or more characters.\n`)
        process.exit(1)
      }
      return sha.toLowerCase()
    })
}

const notes = readNotes()
const excludes = readExcludes()
const isExcluded = (commit) => excludes.some((sha) => commit.full.startsWith(sha))
const unmatchedExcludes = excludes.filter((sha) => !commits.some((c) => c.full.startsWith(sha)))

/* ------------------------------------------------- conventional commits */

/**
 * Conventional type → Keep a Changelog section.
 *
 * The vocabulary is deliberately small. Anything not listed here — `chore`,
 * `ci`, `build`, `test`, `style` — is left out of the changelog entirely: a
 * reader upgrading the package does not care that the CI matrix changed.
 */
const SECTION = {
  feat: "added",
  fix: "fixed",
  perf: "changed",
  refactor: "changed",
  revert: "changed",
  docs: "changed",
  deprecate: "deprecated",
  remove: "removed",
  security: "security",
}

const HEADER = /^(?<type>[a-z]+)(?:\((?<scope>[^)]+)\))?(?<breaking>!)?:\s*(?<summary>.+)$/

/**
 * A footer line starts with a token and `: ` or ` #` (git trailer syntax):
 * `BREAKING CHANGE: …`, `Closes #9`, `Co-Authored-By: …`.
 */
const FOOTER_TOKEN = /^(?:BREAKING[ -]CHANGE|[A-Za-z][\w-]*)(?::\s| #)/
const BREAKING_FOOTER = /^BREAKING[ -]CHANGE:\s*/

/**
 * The text of every `BREAKING CHANGE:` / `BREAKING-CHANGE:` footer in a body.
 * A footer runs over continuation lines until a blank line or the next footer
 * token, and is joined into one line.
 */
function breakingFooters(body) {
  const notes = []
  let current = null
  for (const line of body.split(/\r?\n/)) {
    if (BREAKING_FOOTER.test(line)) {
      if (current) notes.push(current)
      current = [line.replace(BREAKING_FOOTER, "").trim()]
    } else if (current && line.trim() && !FOOTER_TOKEN.test(line)) {
      current.push(line.trim())
    } else if (current) {
      notes.push(current)
      current = null
    }
  }
  if (current) notes.push(current)
  return notes.map((lines) => lines.filter(Boolean).join(" ")).filter(Boolean)
}

function parse(commit) {
  const match = HEADER.exec(commit.subject)
  const notes = breakingFooters(commit.body)
  const breaking = Boolean(match?.groups.breaking) || notes.length > 0

  if (!match) {
    // Not a conventional commit. Keep it under Changed rather than drop a real
    // change, and warn (below), because the section is a guess.
    return { ...commit, type: null, section: "changed", breaking, notes, text: commit.subject }
  }

  const { type, scope, summary } = match.groups
  return {
    ...commit,
    type,
    scope,
    breaking,
    notes,
    section: SECTION[type] ?? null,
    text: scope ? `**${scope}:** ${summary}` : summary,
  }
}

/* ---------------------------------------------------- dependency bumps */

/**
 * `chore(deps)` is omitted like any other chore, but a major bump of something
 * the package depends on changes what an app gets, and apps import some of
 * these (lucide-react) directly. Those are listed under Changed.
 *
 * Only Dependabot-shaped messages are recognised: a subject of
 * `bump <name> from <a> to <b>`, or `Updates <name> from <a> to <b>` lines in
 * a grouped update's body. Anything else typed `deps` is reported in a warning
 * so the releaser reads it by hand.
 */
const UI_DEPS = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
])

const BUMP_SUBJECT = /\bbump `?(?<name>[^\s`]+)`? from `?v?(?<from>[\d.]+[^\s`]*)`? to `?v?(?<to>[\d.]+[^\s`]*)`?/i
const BUMP_BODY = /^\s*Updates? `?(?<name>[^\s`]+)`? from `?v?(?<from>[\d.]+[^\s`]*)`? to `?v?(?<to>[\d.]+[^\s`]*)`?/gim

/** Breaking under semver's caret rules: the major moved, or the minor in 0.x. */
function crossesMajor(from, to) {
  const [fM, fm] = from.split(".").map(Number)
  const [tM, tm] = to.split(".").map(Number)
  if (![fM, fm, tM, tm].every(Number.isFinite)) return null
  return fM !== tM || (fM === 0 && fm !== tm)
}

function dependencyBumps(commit) {
  const found = []
  const subject = BUMP_SUBJECT.exec(commit.subject)
  if (subject) found.push(subject.groups)
  else for (const m of commit.body.matchAll(BUMP_BODY)) found.push(m.groups)
  return found
}

const isDepsCommit = (c) => c.type === "chore" && /^deps\b/.test(c.scope ?? "")

const parsed = commits.map(parse)
const depsCommits = parsed.filter(isDepsCommit)
const uncheckedDeps = []
const majorBumps = []

for (const commit of depsCommits) {
  const bumps = dependencyBumps(commit)
  if (!bumps.length) {
    uncheckedDeps.push(commit)
    continue
  }
  for (const { name, from, to } of bumps) {
    if (!UI_DEPS.has(name)) continue
    const major = crossesMajor(from, to)
    if (major === null) { if (!uncheckedDeps.includes(commit)) uncheckedDeps.push(commit) }
    else if (major) {
      majorBumps.push({
        ...commit,
        section: "changed",
        breaking: false,
        text: `**deps:** \`${name}\` ${from} → ${to}, a major version. Check its release notes if your app uses it directly.`,
      })
    }
  }
}

/**
 * Footer text is prose a person wrote, not a subject line, so it is more likely
 * to mention `<Button>` or `{ asChild }`. Outside code spans those would be
 * parsed as JSX by MDX and break the docs build, so escape them.
 */
function mdxText(text) {
  return text
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/[{}<>]/g, (ch) => `\\${ch}`)))
    .join("")
}

/**
 * The callout carries each breaking commit's footer text. A commit marked with
 * `!` and no footer falls back to its subject, and then is not repeated under
 * its section, because the callout already says everything it would.
 */
const breaking = parsed.filter((c) => c.breaking)
const fallbackBreaking = breaking.filter((c) => !c.notes.length)
const calloutLines = breaking.flatMap((c) =>
  c.notes.length
    ? c.notes.map((note) => (c.scope ? `**${c.scope}:** ${mdxText(note)}` : mdxText(note)))
    : [c.text]
)

const listed = [
  ...parsed.filter((c) => c.section !== null && !(c.breaking && !c.notes.length)),
  ...majorBumps,
]
const excluded = listed.filter(isExcluded)
const included = listed.filter((c) => !isExcluded(c))

/** Types the changelog leaves out on purpose; see SECTION. */
const OMITTED = new Set(["chore", "ci", "build", "test", "style"])
const nonConventional = parsed.filter((c) => c.type === null)
const unknownType = parsed.filter((c) => c.type && !(c.type in SECTION) && !OMITTED.has(c.type))

/* ----------------------------------------------------- bump sanity check */

const suggested = breaking.length
  ? "major"
  : included.some((c) => c.type === "feat")
    ? "minor"
    : "patch"

const RANK = { patch: 0, prerelease: 0, minor: 1, major: 2 }
if (RANK[bump] < RANK[suggested]) {
  console.warn(
    `\n  ⚠ Commits since ${since ?? "the first commit"} suggest a ${suggested} bump, ` +
      `but you asked for ${bump}.\n` +
      (breaking.length ? `    ${breaking.length} commit(s) marked breaking.\n` : "")
  )
}

/* --------------------------------------------------------- changelog MDX */

const ORDER = ["added", "changed", "deprecated", "removed", "fixed", "security"]

function changelogEntry() {
  const date = new Date().toISOString().slice(0, 10)
  const kind = bump === "prerelease" ? "prerelease" : bump
  const summary =
    flag("summary") ??
    notes.summary ??
    (included.length === 1
      ? included[0].text.replace(/\*\*/g, "")
      : `${included.length} changes.`)

  const lines = [
    "---",
    `title: "${version}"`,
    `description: ${JSON.stringify(summary)}`,
    `version: "${version}"`,
    `date: "${date}"`,
    `kind: ${kind}`,
    "---",
    "",
  ]

  if (breaking.length) {
    lines.push(
      '<Callout type="danger" title="Breaking changes">',
      "",
      ...calloutLines.map((line) => `- ${line}`),
      "",
      "</Callout>",
      ""
    )
  }

  if (notes.body) lines.push(notes.body, "")

  for (const section of ORDER) {
    const items = included.filter((c) => c.section === section)
    if (!items.length) continue
    lines.push(
      `<ReleaseSection type="${section}">`,
      "",
      ...items.map((c) => `- ${c.text}`),
      "",
      "</ReleaseSection>",
      ""
    )
  }

  if (!included.length && !breaking.length) {
    lines.push(
      "<ReleaseSection type=\"changed\">",
      "",
      "- Maintenance release. No user-facing changes.",
      "",
      "</ReleaseSection>",
      ""
    )
  }

  return lines.join("\n")
}

const entryPath = join(CHANGELOG_DIR, `${slug}.mdx`)

/* ------------------------------------------------------------------ write */

console.log(`\n  ${current} → ${version}  (${bump})`)
console.log(`  ${commits.length} commit(s) since ${since ?? "the first commit"}, merges left out`)
console.log(
  `  ${included.length} in the changelog, ${breaking.length} breaking` +
    (excluded.length ? `, ${excluded.length} excluded` : "")
)
console.log(
  `  release notes: ${existsSync(notesPath) ? relative(notesPath) : "none"}` +
    (excludes.length ? `; exclude list: ${relative(excludePath)}` : "") +
    "\n"
)

for (const section of ORDER) {
  const items = included.filter((c) => c.section === section)
  if (items.length) {
    console.log(`  ${section}:`)
    for (const item of items) console.log(`    ${item.sha}  ${item.text.replace(/\*\*/g, "")}`)
  }
}

if (breaking.length) {
  console.log(`  breaking (callout):`)
  for (const line of calloutLines) console.log(`    ${line.replace(/\*\*/g, "")}`)
}

if (excluded.length) {
  console.log(`  excluded (${relative(excludePath)}):`)
  for (const item of excluded) console.log(`    ${item.sha}  ${item.text.replace(/\*\*/g, "")}`)
}

if (nonConventional.length) {
  console.warn(
    `\n  ⚠ ${nonConventional.length} commit(s) are not Conventional Commits, so they are listed under Changed.\n` +
      `    Check each belongs there, or list it in ${relative(excludePath)}:\n` +
      nonConventional.map((c) => `      ${c.sha}  ${c.subject}`).join("\n") +
      "\n"
  )
}

if (unknownType.length) {
  console.warn(
    `\n  ⚠ ${unknownType.length} commit(s) have a type the changelog does not know, so they are left out.\n` +
      `    The types it lists are ${Object.keys(SECTION).join(", ")}:\n` +
      unknownType.map((c) => `      ${c.sha}  ${c.subject}`).join("\n") +
      "\n"
  )
}

if (unmatchedExcludes.length) {
  console.warn(
    `\n  ⚠ ${unmatchedExcludes.length} SHA(s) in ${relative(excludePath)} match no commit since ` +
      `${since ?? "the first commit"}:\n` +
      unmatchedExcludes.map((sha) => `      ${sha}`).join("\n") +
      "\n"
  )
}

if (fallbackBreaking.length) {
  console.warn(
    `\n  ⚠ ${fallbackBreaking.length} breaking commit(s) have no BREAKING CHANGE: footer, ` +
      `so the callout repeats the subject.\n` +
      `    Edit the callout to say what broke and how to migrate:\n` +
      fallbackBreaking.map((c) => `      ${c.sha}  ${c.subject}`).join("\n") +
      "\n"
  )
}

if (uncheckedDeps.length) {
  console.warn(
    `\n  ⚠ ${uncheckedDeps.length} dependency commit(s) could not be read as a version bump.\n` +
      `    Check them by hand for a major bump of a package dependency:\n` +
      uncheckedDeps.map((c) => `      ${c.sha}  ${c.subject}`).join("\n") +
      "\n"
  )
}

if (dryRun) {
  console.log(`\n  --dry-run: nothing written.\n`)
  console.log(changelogEntry())
  process.exit(0)
}

if (existsSync(entryPath)) {
  console.error(`\n  ✗ ${entryPath} already exists. Is ${version} already released?\n`)
  process.exit(1)
}

writeFileSync(entryPath, changelogEntry(), "utf8")

for (const file of [PKG, ROOT_PKG]) {
  const json = JSON.parse(readFileSync(file, "utf8"))
  json.version = version
  writeFileSync(file, JSON.stringify(json, null, 2) + "\n", "utf8")
}

console.log(`\n  ✓ wrote ${relative(entryPath)}`)
console.log(`  ✓ set version to ${version} in both package.json files\n`)

// The workflow reads these to tag, publish and title the GitHub Release.
if (process.env.GITHUB_OUTPUT) {
  writeFileSync(
    process.env.GITHUB_OUTPUT,
    `version=${version}\nprevious=${since ?? ""}\nbreaking=${breaking.length}\n`,
    { flag: "a" }
  )
}
