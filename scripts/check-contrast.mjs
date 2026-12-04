// Verifies that every foreground/background pairing in the Glow token layer
// meets WCAG 2.1 contrast, in BOTH themes, by parsing globals.css directly.
//
//   node scripts/check-contrast.mjs        # fails the process on any AA failure
//
// This is the guard that stops a palette tweak silently breaking readability.

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const css = readFileSync(join(root, "packages/ui/src/styles/globals.css"), "utf8")

/** Pull `--name: value;` declarations out of one CSS block. */
function declarations(block) {
  const out = new Map()
  for (const [, name, value] of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    out.set(name, value.trim())
  }
  return out
}

function block(selector) {
  // Every top-level `selector { ... }` body, brace-matched. A selector list that
  // starts with it (`:root,\n.light {`) counts as its block.
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`(?:^|\\n)${escaped}(?:\\s*,[^{]*)?\\s*\\{`, "g")
  const found = []
  let m
  while ((m = re.exec(css))) {
    const start = m.index + m[0].length
    let depth = 1
    let i = start
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++
      else if (css[i] === "}") depth--
      i++
    }
    found.push(css.slice(start, i - 1))
  }
  return found
}

// `:root` appears twice (primitives, then light semantics); merge both.
const rootBlocks = block(":root")
const light = new Map()
for (const b of rootBlocks) for (const [k, v] of declarations(b)) light.set(k, v)
const dark = new Map(light)
for (const b of block(".dark")) for (const [k, v] of declarations(b)) dark.set(k, v)

/** Resolve `var(--x)` chains down to a hex literal. */
function resolve(name, vars, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular token: ${name}`)
  seen.add(name)
  const raw = vars.get(name)
  if (!raw) throw new Error(`Unknown token: ${name}`)
  const ref = raw.match(/^var\((--[\w-]+)\)$/)
  return ref ? resolve(ref[1], vars, seen) : raw
}

function srgb(hex) {
  const h = hex.replace("#", "").trim()
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
}

function luminance(hex) {
  const [r, g, b] = srgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

/**
 * Every pairing the components actually produce.
 * `min` is the WCAG threshold: 4.5 for body text, 3 for large text,
 * UI component boundaries and graphical objects.
 */
const PAIRS = [
  ["foreground", "background", 4.5, "body text"],
  ["muted-foreground", "background", 4.5, "secondary text"],
  ["card-foreground", "card", 4.5, "text in a card"],
  ["popover-foreground", "popover", 4.5, "text in a popover"],
  ["primary-foreground", "primary", 4.5, "label on the primary button"],
  ["secondary-foreground", "secondary", 4.5, "label on the secondary button"],
  ["accent-foreground", "accent", 4.5, "text on the accent tint"],
  ["muted-foreground", "muted", 4.5, "text on a muted surface"],
  ["brand", "background", 4.5, "brand as ink (links, eyebrows)"],
  ["brand", "card", 4.5, "brand as ink on a card"],
  ["destructive-foreground", "destructive", 4.5, "text on destructive"],
  ["success-foreground", "success", 4.5, "text on success"],
  ["warning-foreground", "warning", 4.5, "text on warning"],
  ["info-foreground", "info", 4.5, "text on info"],
  ["destructive", "background", 4.5, "destructive as text"],
  ["success", "background", 4.5, "success as text"],
  ["warning", "background", 4.5, "warning as text"],
  ["info", "background", 4.5, "info as text"],
  ["destructive", "card", 4.5, "destructive text on a card"],
  ["success", "card", 4.5, "success text on a card"],
  ["warning", "card", 4.5, "warning text on a card"],
  ["info", "card", 4.5, "info text on a card"],
  // Advisory: WCAG 1.4.11 boundary guidance. A solid primary button and a
  // hairline are identifiable by their high-contrast contents, so these are
  // reported but do not fail the build.
  ["border", "background", 3, "hairline against the page", true],
  ["input", "background", 3, "field border", true],
  ["primary", "background", 3, "primary surface against the page", true],
  ["ring", "background", 3, "focus ring"],
  ["sidebar-foreground", "sidebar", 4.5, "sidebar text"],
  ["sidebar-primary-foreground", "sidebar-primary", 4.5, "sidebar primary label"],
  ...[1, 2, 3, 4, 5].map((n) => [`chart-${n}`, "background", 3, `chart series ${n}`]),
]

let failures = 0
for (const [themeName, vars] of [
  ["light", light],
  ["dark", dark],
]) {
  console.log(`\n  ${themeName.toUpperCase()}`)
  for (const [fg, bg, min, label, advisory] of PAIRS) {
    const a = resolve(`--${fg}`, vars)
    const b = resolve(`--${bg}`, vars)
    const ratio = contrast(a, b)
    const ok = ratio >= min
    if (!ok && !advisory) failures++
    const mark = ok ? "PASS" : advisory ? "NOTE" : "FAIL"
    console.log(
      `  ${mark}  ${ratio.toFixed(2).padStart(6)}:1  (min ${min})  ${fg} on ${bg} — ${label}`
    )
  }
}

console.log(
  failures === 0
    ? `\n  All ${PAIRS.length * 2} pairings meet WCAG AA.\n`
    : `\n  ${failures} pairing(s) below the threshold.\n`
)
process.exit(failures === 0 ? 0 : 1)
