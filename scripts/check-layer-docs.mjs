// Fails when a marketing, auth or docs export is not named on its docs-site page.
//
// The pages' component tables are copied from packages/ui/AGENTS.md by hand, so
// a new block, auth form or docs component can ship without the site saying a
// word about it. This reads the generated packages/ui/COMPONENTS.md (CI already
// checks that it is current) and requires every export from each layer to
// appear in backticks on that layer's page. Run: pnpm check:docs

import { readFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const read = (path) => readFileSync(join(root, path), "utf8")

/** Source folder in packages/ui/src -> the page that must name its exports. */
const PAGES = {
  marketing: "apps/docs/content/docs/marketing.mdx",
  auth: "apps/docs/content/docs/auth.mdx",
  docs: "apps/docs/content/docs/docs-components.mdx",
}

const index = read("packages/ui/COMPONENTS.md")
const missing = []
let checked = 0

for (const [, from, names] of index.matchAll(/^\| `([^`]+)` \| (.+) \|$/gm)) {
  const layer = from.split("/")[0]
  const page = PAGES[layer]
  if (!page) continue
  const text = read(page)
  for (const [, name] of names.matchAll(/`([^`]+)`/g)) {
    checked++
    if (!text.includes(`\`${name}\``)) missing.push(`${page}: \`${name}\` (from src/${from})`)
  }
}

if (checked === 0) {
  console.error("check-layer-docs: found no marketing, auth or docs exports in COMPONENTS.md.")
  process.exit(1)
}

if (missing.length) {
  console.error(`check-layer-docs: ${missing.length} export(s) are not named on their page:\n`)
  for (const line of missing) console.error(`  ${line}`)
  console.error(
    "\nAdd each to the page's component table, and to the matching table in packages/ui/AGENTS.md."
  )
  process.exit(1)
}

console.log(`check-layer-docs: all ${checked} marketing, auth and docs exports are named on their pages.`)
