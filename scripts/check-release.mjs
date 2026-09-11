#!/usr/bin/env node
/**
 * Verifies that the version, the changelog and the docs site agree.
 *
 *   node scripts/check-release.mjs
 *
 * This exists because they drifted once already: `packages/ui/package.json` sat
 * at 0.1.0 while the docs site documented 0.1.0, 0.2.0 and 0.3.0. Nothing was
 * watching, so nothing noticed. CI runs this on every pull request.
 */

import { readFileSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const CHANGELOG_DIR = join(ROOT, "apps/docs/content/changelog")

const pkg = JSON.parse(readFileSync(join(ROOT, "packages/ui/package.json"), "utf8"))
const root = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"))

const problems = []

/* 1. The two package.json files agree. ---------------------------------- */
if (pkg.version !== root.version) {
  problems.push(
    `Version mismatch: packages/ui is ${pkg.version}, the workspace root is ${root.version}.`
  )
}

/* 2. Every changelog entry's filename, title and frontmatter agree. ------ */
const entries = readdirSync(CHANGELOG_DIR)
  .filter((f) => f.endsWith(".mdx"))
  .map((file) => {
    const body = readFileSync(join(CHANGELOG_DIR, file), "utf8")
    const version = /^version:\s*"?([^"\n]+)"?/m.exec(body)?.[1]
    const date = /^date:\s*"?([^"\n]+)"?/m.exec(body)?.[1]
    const fromName = file.replace(/^v/, "").replace(/\.mdx$/, "").replace(/-/g, ".")
    return { file, version, date, fromName }
  })

for (const entry of entries) {
  if (!entry.version) {
    problems.push(`${entry.file}: no \`version\` in the frontmatter.`)
    continue
  }
  if (entry.version !== entry.fromName) {
    problems.push(
      `${entry.file}: frontmatter says ${entry.version}, but the filename says ${entry.fromName}.`
    )
  }
  if (!entry.date || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    problems.push(`${entry.file}: \`date\` must be YYYY-MM-DD, got ${entry.date ?? "nothing"}.`)
  }
}

/* 3. The released version has an entry. ---------------------------------- */
const versions = new Set(entries.map((e) => e.version))
if (!versions.has(pkg.version)) {
  problems.push(
    `No changelog entry for the current version ${pkg.version}. ` +
      `Expected apps/docs/content/changelog/v${pkg.version.replace(/\./g, "-")}.mdx — ` +
      `run \`pnpm release <patch|minor|major>\` rather than editing the version by hand.`
  )
}

/* 4. No duplicates. ------------------------------------------------------ */
const seen = new Set()
for (const entry of entries) {
  if (seen.has(entry.version)) problems.push(`Two changelog entries claim version ${entry.version}.`)
  seen.add(entry.version)
}

/* ----------------------------------------------------------------- report */

if (problems.length) {
  console.error("\n  Release metadata is inconsistent:\n")
  for (const problem of problems) console.error(`  ✗ ${problem}`)
  console.error("")
  process.exit(1)
}

console.log(
  `\n  ✓ Version ${pkg.version} is consistent across both package.json files ` +
    `and has a changelog entry (${entries.length} releases documented).\n`
)
