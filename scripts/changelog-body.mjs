#!/usr/bin/env node
/**
 * Print a changelog entry's body — everything after the YAML frontmatter.
 *
 *   node scripts/changelog-body.mjs 0.4.0
 *   node scripts/changelog-body.mjs apps/docs/content/changelog/v0-4-0.mdx
 *
 * Used by the release workflow to fill in the GitHub Release notes.
 *
 * This lives in a file rather than inline in the workflow YAML on purpose: an
 * earlier version embedded the regex in a `node -e` string and the escape
 * sequences were mangled on the way in, leaving real newlines inside a regex
 * literal. It would have thrown a SyntaxError on the first real release.
 */

import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")

const arg = process.argv[2]
if (!arg) {
  console.error("Usage: node scripts/changelog-body.mjs <version|path>")
  process.exit(1)
}

const path = arg.endsWith(".mdx")
  ? arg
  : join(ROOT, "apps/docs/content/changelog", `v${arg.replace(/\./g, "-")}.mdx`)

if (!existsSync(path)) {
  console.error(`No changelog entry at ${path}`)
  process.exit(1)
}

const lines = readFileSync(path, "utf8").split(/\r?\n/)

// Frontmatter is a `---` on the first line, up to the next `---` on its own.
// Anything else is treated as a body with no frontmatter and printed whole.
let start = 0
if (lines[0]?.trim() === "---") {
  const close = lines.findIndex((line, i) => i > 0 && line.trim() === "---")
  if (close !== -1) start = close + 1
}

process.stdout.write(lines.slice(start).join("\n").trim() + "\n")
