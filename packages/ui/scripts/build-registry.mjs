// Builds a shadcn-compatible registry straight from the library source, so the
// registry can never drift from the components. Run: pnpm registry:build
//
// Output: apps/docs/public/r/<name>.json (served at <origin>/r/<name>.json)
//         packages/ui/registry.json      (the checked-in index)
//         packages/ui/COMPONENTS.md      (the export index that ships in the package)
//         apps/docs/public/AGENTS.md     (served at <origin>/AGENTS.md)
//         apps/docs/public/COMPONENTS.md (served at <origin>/COMPONENTS.md)

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { join, dirname, basename, extname } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const UI = join(here, "..")
const SRC = join(UI, "src")
const PUBLIC = join(UI, "..", "..", "apps", "docs", "public")
const OUT = join(PUBLIC, "r")

/** Where links to files that exist only in the repo, not on the docs site, point. */
const GITHUB_UI = "https://github.com/glowitd/glowitd/blob/main/packages/ui"

// The public origin the registry is served from. The default is the `homepage`
// of packages/ui/package.json, the one place the production host is written
// down (the docs site reads the same field). Override with GLOW_REGISTRY_URL at
// build time so a preview deploy or localhost advertises itself, not production.
const pkg = JSON.parse(readFileSync(join(UI, "package.json"), "utf8"))
const HOME = (process.env.GLOW_REGISTRY_URL || pkg.homepage).replace(/\/+$/, "")

/** Read source as LF, so a Windows checkout with CRLF files builds the same output as CI. */
const readSource = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n")

/** Files whose imports must not be rewritten into registry dependencies. */
const EXTERNAL_ONLY = new Set(["react", "react-dom"])

/** Human titles for the handful of names that do not read well title-cased. */
const TITLES = {
  utils: "cn (class utility)",
  "theme-provider": "GlowProvider",
  "theme-toggle": "ThemeToggle",
  "empty-state": "EmptyState",
  "page-header": "PageHeader",
  "use-media-query": "useMediaQuery",
  "use-copy-to-clipboard": "useCopyToClipboard",
  sonner: "Toaster (sonner)",
}

const DESCRIPTIONS = {
  "theme-provider": "The single provider a Glow app needs: theming, tooltips and toasts.",
  "theme-toggle": "Light / dark / system switcher.",
  "empty-state": "The standard 'nothing here yet' block.",
  "page-header": "Consistent page title block with eyebrow, description and actions.",
  stat: "A single headline metric with an optional trend.",
  eyebrow: "Small uppercase monospace label that sits above a heading.",
  spinner: "Indeterminate loading indicator.",
  kbd: "A keyboard key.",
  code: "Inline code and code blocks.",
  utils: "The cn() helper every component uses.",
  "menu-styles": "The class strings DropdownMenu and ContextMenu share.",
}

const titleCase = (n) =>
  TITLES[n] ?? n.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join(" ")

/**
 * Where a source file lands in the consuming app, and how other files should
 * import it once it is there.
 */
function placement(dir, name, ext) {
  switch (dir) {
    case "components":
      return { target: `components/ui/${name}${ext}`, alias: `@/components/ui/${name}` }
    case "lib":
      return { target: `lib/${name}${ext}`, alias: `@/lib/${name}` }
    case "hooks":
      return { target: `hooks/${name}${ext}`, alias: `@/hooks/${name}` }
    case "theme":
      return { target: `components/${name}${ext}`, alias: `@/components/${name}` }
    case "marketing":
      return { target: `components/marketing/${name}${ext}`, alias: `@/components/marketing/${name}` }
    case "auth":
      return { target: `components/auth/${name}${ext}`, alias: `@/components/auth/${name}` }
    case "docs":
      return { target: `components/docs/${name}${ext}`, alias: `@/components/docs/${name}` }
    default:
      throw new Error(`Unknown source dir: ${dir}`)
  }
}

/** Every file the registry knows about, keyed by its registry item name. */
function collectSources() {
  const items = new Map()
  for (const dir of ["lib", "hooks", "components", "theme", "marketing", "auth", "docs"]) {
    for (const file of readdirSync(join(SRC, dir))) {
      if (!/\.tsx?$/.test(file)) continue
      if (file.endsWith(".stories.tsx")) continue
      const ext = extname(file)
      const name = basename(file, ext)
      if (dir === "lib" && name === "tokens") continue // shipped with the theme item
      items.set(name, { name, dir, ext, path: join(SRC, dir, file) })
    }
  }
  return items
}

const IMPORT_RE = /from\s+"([^"]+)"/g

/**
 * Rewrite this library's relative imports to the aliases the consuming app will
 * have, and report which registry items and npm packages the file needs.
 */
function analyse(content, items) {
  const dependencies = new Set()
  const registryDependencies = new Set()

  const rewritten = content.replace(IMPORT_RE, (match, spec) => {
    if (spec.startsWith(".")) {
      const name = basename(spec, extname(spec))
      const dep = items.get(name)
      if (!dep) throw new Error(`Unresolved local import: ${spec}`)
      registryDependencies.add(name)
      return `from "${placement(dep.dir, dep.name, dep.ext).alias}"`
    }
    if (!EXTERNAL_ONLY.has(spec)) {
      // "@scope/pkg/sub" -> "@scope/pkg";  "pkg/sub" -> "pkg"
      const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]
      dependencies.add(pkg)
    }
    return match
  })

  return { rewritten, dependencies: [...dependencies].sort(), registryDependencies }
}

/** Pin each npm dependency to the version this library was built against. */
const versionOf = (name) => {
  const range = pkg.dependencies?.[name] ?? pkg.peerDependencies?.[name]
  return range ? `${name}@${range}` : name
}

function build() {
  const items = collectSources()
  const registryItems = []

  for (const item of items.values()) {
    const raw = readSource(item.path)
    const { rewritten, dependencies, registryDependencies } = analyse(raw, items)
    const { target } = placement(item.dir, item.name, item.ext)

    registryItems.push({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: item.name,
      type: item.dir === "lib" || item.dir === "hooks" ? "registry:lib" : "registry:ui",
      title: titleCase(item.name),
      description: DESCRIPTIONS[item.name] ?? `${titleCase(item.name)} from the Glow design system.`,
      dependencies: dependencies.map(versionOf),
      registryDependencies: [...registryDependencies]
        .sort()
        .map((n) => `${HOME}/r/${n}.json`),
      files: [
        {
          path: `src/${item.dir}/${item.name}${item.ext}`,
          target,
          type: item.dir === "lib" || item.dir === "hooks" ? "registry:lib" : "registry:ui",
          content: rewritten,
        },
      ],
    })
  }

  // The theme: the full token stylesheet, installable on its own.
  registryItems.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "glow-theme",
    type: "registry:style",
    title: "Glow theme",
    description: "The complete Glow token layer — light and dark palettes plus Tailwind mapping.",
    dependencies: [versionOf("tw-animate-css")],
    registryDependencies: [],
    files: [
      {
        path: "src/styles/globals.css",
        target: "app/globals.css",
        type: "registry:file",
        content: readSource(join(SRC, "styles", "globals.css")),
      },
      {
        path: "src/lib/tokens.ts",
        target: "lib/glow-tokens.ts",
        type: "registry:lib",
        content: readSource(join(SRC, "lib", "tokens.ts")),
      },
    ],
  })

  // "everything" — one command to install the whole system.
  registryItems.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "glow",
    type: "registry:style",
    title: "Glow (everything)",
    description: "The entire Glow design system: theme, hooks and every component.",
    dependencies: [],
    registryDependencies: [
      `${HOME}/r/glow-theme.json`,
      ...[...items.keys()].sort().map((n) => `${HOME}/r/${n}.json`),
    ],
    files: [],
  })

  rmSync(OUT, { recursive: true, force: true })
  mkdirSync(OUT, { recursive: true })
  for (const entry of registryItems) {
    writeFileSync(join(OUT, `${entry.name}.json`), JSON.stringify(entry, null, 2) + "\n")
  }

  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "glow",
    homepage: HOME,
    items: registryItems.map(({ name, type, title, description, registryDependencies }) => ({
      name,
      type,
      title,
      description,
      registryDependencies,
    })),
  }
  writeFileSync(join(OUT, "index.json"), JSON.stringify(index, null, 2) + "\n")
  writeFileSync(join(UI, "registry.json"), JSON.stringify(index, null, 2) + "\n")

  const rows = readBarrel()
  writeComponentIndex(rows)
  // After writeComponentIndex: the served COMPONENTS.md is a copy of the fresh one.
  writeServedDocs()
  console.log(`Registry built: ${registryItems.length} items -> ${OUT}`)
  checkComponentPages(rows)
}

/**
 * Every value `src/index.ts` exports, grouped by the module it comes from, in
 * barrel order. Type-only exports are left out.
 */
function readBarrel() {
  const barrel = readFileSync(join(SRC, "index.ts"), "utf8")
  const rows = []

  for (const m of barrel.matchAll(/export\s*\{([^}]+)\}\s*from\s*"([^"]+)"/g)) {
    const from = m[2].replace(/^\.\//, "")
    const names = m[1]
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean)
      .filter((n) => !n.startsWith("type "))
      .map((n) => n.split(/\s+as\s+/).pop().trim())
      .filter(Boolean)
    if (names.length) rows.push({ from, names })
  }
  return rows
}

/**
 * A flat, greppable list of every symbol `@glowitd/ui` exports and the file it
 * lives in. Generated so it can never drift from the barrel.
 */
function writeComponentIndex(rows) {
  const lines = [
    "<!-- GENERATED by pnpm registry:build. Do not edit. -->",
    "",
    "# @glowitd/ui — exported symbols",
    "",
    "Every name below is imported from `@glowitd/ui` directly. The only other entry points are the",
    "stylesheets and `@glowitd/ui/tokens`, which re-exports names listed here — see [`AGENTS.md`](./AGENTS.md).",
    "",
    "```ts",
    'import { Button, Card, PageHeader } from "@glowitd/ui"',
    "```",
    "",
    "| Source | Exports |",
    "| --- | --- |",
    ...rows.map((r) => `| \`${r.from}\` | ${r.names.map((n) => `\`${n}\``).join(", ")} |`),
    "",
    `Total: ${rows.reduce((n, r) => n + r.names.length, 0)} exports across ${rows.length} modules.`,
    "",
  ]

  writeFileSync(join(UI, "COMPONENTS.md"), lines.join("\n") + "\n")
}

/** The docs pages that list the app layer: apps/docs/content/docs/components/*.mdx */
const COMPONENT_PAGES = join(UI, "..", "..", "apps", "docs", "content", "docs", "components")

/**
 * Fail the build when an app-layer export is missing from the components pages,
 * so a new component cannot ship undocumented. For every module the barrel
 * re-exports, except the marketing, auth and docs layers (they have their own
 * pages):
 *
 * - one of its exports names a `##` or `###` heading on a sub-page, so search
 *   and the table of contents land on it;
 * - one of its exports is named on the overview, `components/index.mdx`;
 * - every one of its exports is named somewhere on the pages.
 */
function checkComponentPages(rows) {
  const read = (file) => readSource(join(COMPONENT_PAGES, file))
  const files = readdirSync(COMPONENT_PAGES).filter((f) => f.endsWith(".mdx"))
  const all = files.map(read).join("\n")
  const overview = read("index.mdx")

  // Headings outside fenced code, with inline-code backticks removed.
  const headings = []
  for (const file of files.filter((f) => f !== "index.mdx")) {
    let fenced = false
    for (const line of read(file).split("\n")) {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
      const h = !fenced && line.match(/^#{2,3}\s+(.+)$/)
      if (h) headings.push(h[1].replace(/`/g, ""))
    }
  }

  // Whole-word match, so `Tabs` is not satisfied by `TabsList`.
  const named = (text, name) => new RegExp(`(^|[^\\w$])${name}($|[^\\w$])`).test(text)
  const problems = []

  for (const { from, names } of rows) {
    if (/^(marketing|auth|docs)\//.test(from)) continue
    const list = names.map((n) => `\`${n}\``).join(", ")
    if (!names.some((n) => headings.some((h) => named(h, n))))
      problems.push(`${from}: no ## or ### heading on a sub-page names ${list}`)
    if (!names.some((n) => named(overview, n)))
      problems.push(`${from}: index.mdx names none of ${list}`)
    for (const n of names.filter((n) => !named(all, n)))
      problems.push(`${from}: \`${n}\` is not named on any page`)
  }

  if (problems.length) {
    console.error(
      [
        "",
        "apps/docs/content/docs/components/ is missing app-layer exports. Give each module a",
        "heading on the sub-page for its group, and name it in the overview table in index.mdx.",
        "",
        ...problems.map((p) => `  - ${p}`),
        "",
      ].join("\n")
    )
    process.exitCode = 1
  }
}

/**
 * Copy the agent contract and the export index to the docs site root, so an
 * agent given only the site URL can fetch them at /AGENTS.md and /COMPONENTS.md.
 *
 * The package copies keep their relative links (they must resolve inside
 * node_modules/@glowitd/ui). From the site root, ./AGENTS.md and ./COMPONENTS.md
 * still resolve, but ./src/... does not, so the served copy points those at GitHub.
 */
function writeServedDocs() {
  const agents = readSource(join(UI, "AGENTS.md")).replace(/\]\(\.\/src\//g, `](${GITHUB_UI}/src/`)
  writeFileSync(join(PUBLIC, "AGENTS.md"), agents)
  writeFileSync(join(PUBLIC, "COMPONENTS.md"), readSource(join(UI, "COMPONENTS.md")))
}

build()
