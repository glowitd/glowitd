// Copies the documented Better Auth samples into generated/<version>/, so that
// `tsc` can check them against each pinned `better-auth`:
//
//   - every code block in the "Auth screens" section of packages/ui/AGENTS.md
//     whose first line names its file (`// lib/auth-client.ts`);
//   - every ts or tsx block with a `title` on apps/docs/content/docs/auth.mdx.
//
// Better Auth 1.7.30 is installed as `better-auth`, and 1.6.35 as
// `better-auth-1.6`; the 1.6 copy has its imports rewritten to match. A
// sample's `@/…` imports resolve to the other samples from the same page, or to
// the stand-ins below for the app's own files (its logo, its mailer).
//
//   node extract-samples.mjs   # then tsc -p tsconfig.1.7.json, tsconfig.1.6.json

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, "../..")

const VERSIONS = {
  "1.7": (code) => code,
  "1.6": (code) => code.replace(/(["'])better-auth(?=["'/])/g, "$1better-auth-1.6"),
}

/** The app's own files that the samples import but do not show. */
const STAND_INS = {
  "components/wordmark.tsx": `export function Wordmark() {\n  return <span>Acme</span>\n}\n`,
  "lib/email.ts": `export async function sendEmail(_: { to: string; subject: string; text: string }) {}\n`,
}

/** `[{ path, code }]` for every fenced block `label` names a file for. */
function blocks(markdown, label) {
  const found = []
  const fence = /^```(\w+)([^\n]*)\n([\s\S]*?)^```$/gm
  for (const [, lang, info, code] of markdown.matchAll(fence)) {
    if (!["ts", "tsx"].includes(lang)) continue
    const path = label(info, code)
    if (path) found.push({ path, code })
  }
  return found
}

const agents = readFileSync(join(root, "packages/ui/AGENTS.md"), "utf8")
const authSection = agents.slice(agents.indexOf("\n## Auth screens"), agents.indexOf("\n## Documentation sites"))
const docsPage = readFileSync(join(root, "apps/docs/content/docs/auth.mdx"), "utf8")

const sources = {
  agents: blocks(authSection, (_, code) => code.match(/^\/\/ (\S+\.tsx?)\n/)?.[1]),
  docs: blocks(docsPage, (info) => info.match(/title="([^"]+\.tsx?)"/)?.[1]),
}

for (const [name, samples] of Object.entries(sources)) {
  if (!samples.some((s) => s.path === "lib/auth-client.ts")) {
    throw new Error(`No lib/auth-client.ts sample found in the ${name} source. Did its format change?`)
  }
}

rmSync(join(here, "generated"), { recursive: true, force: true })

let written = 0
for (const [version, rewrite] of Object.entries(VERSIONS)) {
  for (const [name, samples] of Object.entries(sources)) {
    const dir = join(here, "generated", version, name)
    const files = new Map()
    // A sample's own path when another sample imports it (`lib/…`, the first
    // of each); otherwise a numbered file, since two samples can share a path.
    samples.forEach(({ path, code }, i) => {
      const target = path.startsWith("lib/") && !files.has(path) ? path : `samples/${String(i + 1).padStart(2, "0")}-${path.replace(/[^\w.]+/g, "-")}`
      files.set(target, code)
    })
    for (const [path, code] of Object.entries(STAND_INS)) if (!files.has(path)) files.set(path, code)

    for (const [path, code] of files) {
      const file = join(dir, path)
      const toRoot = relative(dirname(file), dir).replaceAll("\\", "/") || "."
      const source = rewrite(code).replace(/(["'])@\/([^"']+)\1/g, `$1${toRoot}/$2$1`)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, source)
      written++
    }
  }
}

console.log(
  `Extracted ${sources.agents.length} samples from packages/ui/AGENTS.md and ${sources.docs.length} from auth.mdx, for Better Auth ${Object.keys(VERSIONS).join(" and ")} (${written} files).`
)
