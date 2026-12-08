// Verifies that cn() (tailwind-merge) understands every custom `text-*` utility
// in the Glow token layer, and reads every token colour as a `bg-`, `border-`
// and `ring-` colour, by parsing globals.css directly.
//
//   node scripts/check-merge.mjs        # fails the process on any mis-merge
//
// tailwind-merge only knows Tailwind's default scales. An unregistered size such
// as `text-display-lg` is read as a colour, so `cn("text-display-lg text-brand")`
// silently drops the size. Register new ones in packages/ui/src/lib/utils.ts.
//
// Imports the TypeScript source directly, so it needs Node's type stripping
// (Node 22.18+ / 23.6+).

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { cn } from "../packages/ui/src/lib/utils.ts"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const css = readFileSync(join(root, "packages/ui/src/styles/globals.css"), "utf8")

// `--text-NAME:` in @theme is a font size (skip `--text-NAME--line-height` etc.).
const themeSizes = [...css.matchAll(/--text-([\w-]+?)\s*:/g)]
  .map(([, name]) => name)
  .filter((name) => !name.includes("--"))
// `--color-NAME:` in @theme gives `text-NAME`, a colour.
const themeColours = [...css.matchAll(/--color-([\w-]+)\s*:/g)].map(([, name]) => name)
// Hand-written `.text-NAME { … }` classes: classified by the property they set.
const classes = [...css.matchAll(/\.text-([\w-]+)\s*\{([^}]*)\}/g)].map(([, name, body]) => ({
  name,
  sets: /(^|[\s;])font-size\s*:/.test(body)
    ? "size"
    : /(^|[\s;])color\s*:/.test(body)
      ? "colour"
      : null,
}))

const sizes = [...themeSizes, ...classes.filter((c) => c.sets === "size").map((c) => c.name)]
const colours = [...themeColours, ...classes.filter((c) => c.sets === "colour").map((c) => c.name)]

const failures = []
const expect = (input, want, why) => {
  const got = cn(input)
  if (got !== want) failures.push(`cn("${input}") → "${got}", want "${want}" (${why})`)
}

for (const { name, sets } of classes) {
  if (!sets) {
    failures.push(
      `.text-${name} sets neither color nor font-size. Rename it: a text-* name makes ` +
        `tailwind-merge strip it (see "Never name a utility class text-*" in AGENTS.md).`
    )
  }
}

if (sizes.length === 0) failures.push("Found no custom text sizes in globals.css; the parser is broken.")

for (const size of sizes) {
  const s = `text-${size}`
  // A size must replace a default size. Unregistered, both would be kept.
  expect(`text-sm ${s}`, s, `${s} is not registered as a font size`)
  expect(`${s} text-sm`, "text-sm", `${s} is not registered as a font size`)
  // …and must survive a colour next to it, in either order.
  expect(`${s} text-brand`, `${s} text-brand`, "size and colour are different groups")
  expect(`text-foreground ${s}`, `text-foreground ${s}`, "size and colour are different groups")
}

for (const colour of colours) {
  const c = `text-${colour}`
  const other = colour === "foreground" ? "text-brand" : "text-foreground"
  // A colour must replace another colour…
  expect(`${other} ${c}`, c, `${c} is not registered as a text colour`)
  // …and must survive every size next to it, in either order.
  for (const size of ["sm", ...sizes]) {
    expect(`text-${size} ${c}`, `text-${size} ${c}`, "size and colour are different groups")
    expect(`${c} text-${size}`, `${c} text-${size}`, "size and colour are different groups")
  }
}

// Every token colour is also a background, border and ring colour (`bg-field`,
// `border-control-border`, `ring-field-invalid`). Each must replace another
// colour in its group and sit beside the group's width or size utilities, or a
// component's `className` override is silently kept or dropped.
for (const colour of themeColours) {
  for (const [prefix, size] of [
    ["bg", "bg-cover"],
    ["border", "border-2"],
    ["ring", "ring-[3px]"],
  ]) {
    const c = `${prefix}-${colour}`
    expect(`${prefix}-transparent ${c}`, c, `${c} is not read as a ${prefix} colour`)
    expect(`${c} ${prefix}-transparent`, `${prefix}-transparent`, `${c} is not read as a ${prefix} colour`)
    expect(`${size} ${c}`, `${size} ${c}`, `${c} must sit beside ${size}`)
  }
}

if (failures.length) {
  console.error(`\n  tailwind-merge mis-merges ${failures.length} combination(s):\n`)
  for (const f of failures) console.error(`  FAIL  ${f}`)
  console.error(`\n  Register custom text-* utilities in packages/ui/src/lib/utils.ts.\n`)
  process.exit(1)
}

console.log(
  `\n  ✓ cn() merges ${sizes.length} custom text sizes and ${colours.length} text colours, and ` +
    `${themeColours.length} token colours as bg-, border- and ring- colours, from globals.css correctly.\n`
)
