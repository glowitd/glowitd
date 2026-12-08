#!/usr/bin/env node
/**
 * Search ranking regression check.
 *
 * Asks a running docs site's `/api/search` the questions readers actually ask,
 * and fails if the page they want is not the first result. Run it against
 * `pnpm docs:dev` (or any deployment) after changing content or `lib/search.ts`:
 *
 *   pnpm --filter @glowitd/docs check:search                  # http://localhost:3200
 *   pnpm --filter @glowitd/docs check:search https://glowitd.dev
 *
 * A case's `first` lists the acceptable first results, matched against the
 * start of the URL. `includes` requires a page anywhere in the results.
 */

const base = (process.argv[2] ?? process.env.SEARCH_URL ?? "http://localhost:3200").replace(
  /\/$/,
  "",
)

const cases = [
  // From issue #41.
  { query: "button", first: ["/docs/components/actions"] },
  { query: "dark mode", first: ["/docs/tokens", "/docs/components/theming"] },
  { query: "install", first: ["/docs/install"] },
  { query: "toast", first: ["/docs/components/feedback"] },
  { query: "PricingTable", first: ["/docs/marketing"] },
  { query: "sign-in", first: ["/docs/auth"] },
  { query: "breaking", first: ["/docs/versioning", "/changelog"] },
  // Component names land on the page that documents them.
  { query: "Dialog", first: ["/docs/components/overlays"] },
  { query: "Tabs", first: ["/docs/components/navigation"] },
  { query: "Stat", first: ["/docs/components/data-display"] },
  { query: "PageHeader", first: ["/docs/components/layout"] },
  { query: "Hero", first: ["/docs/marketing"] },
  { query: "SignInForm", first: ["/docs/auth"] },
  // The blog and the changelog are indexed.
  { query: "0.4.0", first: ["/changelog#v0-4-0"] },
  { query: "primary vs brand", includes: ["/blog/primary-vs-brand"] },
  { query: "agents", includes: ["/docs/agents", "/blog/agents-and-conventions"] },
  { query: "CodeBlock", includes: ["/changelog#v0-3-0"] },
]

const SECTIONS = new Set(["Docs", "Blog", "Changelog"])

let failures = 0

for (const { query, first, includes } of cases) {
  const response = await fetch(`${base}/api/search?query=${encodeURIComponent(query)}`)
  if (!response.ok) {
    console.error(`✗ ${query}: HTTP ${response.status}`)
    failures++
    continue
  }
  const pages = (await response.json()).filter((result) => result.type === "page")
  const urls = pages.map((page) => page.url)
  const problems = []

  if (first && !first.some((expected) => urls[0]?.startsWith(expected)))
    problems.push(`first is ${urls[0] ?? "nothing"}, expected ${first.join(" or ")}`)
  for (const expected of includes ?? [])
    if (!urls.some((url) => url.startsWith(expected))) problems.push(`missing ${expected}`)
  for (const page of pages)
    if (!SECTIONS.has(page.breadcrumbs?.[0]))
      problems.push(`${page.url} is not labelled Docs, Blog or Changelog`)

  if (problems.length > 0) {
    failures++
    console.error(`✗ ${query}: ${problems.join("; ")}`)
    console.error(`    got: ${urls.slice(0, 5).join(", ")}`)
  } else {
    console.log(`✓ ${query} → ${urls[0]}`)
  }
}

if (failures > 0) {
  console.error(`\n${failures} of ${cases.length} search checks failed against ${base}.`)
  process.exit(1)
}
console.log(`\nAll ${cases.length} search checks passed against ${base}.`)
