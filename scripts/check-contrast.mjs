// Verifies that every foreground/background pairing in the Glow token layer
// meets WCAG 2.1 contrast, in BOTH themes, by parsing globals.css directly.
//
//   node scripts/check-contrast.mjs        # fails the process on any AA failure
//
// This is the guard that stops a palette tweak silently breaking readability.
//
// It also audits the Fumadocs bridge: the `--color-fd-*` values that
// `fumadocs-ui/css/shadcn.css` and then `packages/ui/src/styles/fumadocs.css`
// assign, resolved through the same token layer, for every pairing Fumadocs'
// compiled layouts actually paint.

import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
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
function resolve(name, vars, seen = new Set(), fd = false) {
  // Fumadocs tokens are declared as `--color-fd-*`; Glow's own as `--*`.
  if (fd && name.startsWith("--fd-")) name = `--color${name.slice(1)}`
  if (seen.has(name)) throw new Error(`Circular token: ${name}`)
  seen.add(name)
  const raw = vars.get(name)
  if (!raw) throw new Error(`Unknown token: ${name}`)
  const ref = raw.match(/^var\((--[\w-]+)\)$/)
  return ref ? resolve(ref[1], vars, seen) : raw
}

/**
 * A token's colour and its opacity. A token declared as
 * `color-mix(in oklab, var(--x) N%, transparent)`, the value Tailwind's `x/N`
 * compiles to, is `x` at N% opacity: mixing with `transparent` in a
 * premultiplied space changes only the alpha.
 */
function paint(name, vars) {
  const raw = resolve(name, vars)
  const mix = raw.match(/^color-mix\(in oklab,\s*var\((--[\w-]+)\)\s+([\d.]+)%,\s*transparent\)$/)
  if (mix) {
    const [hex, alpha] = paint(mix[1], vars)
    return [hex, (alpha * Number(mix[2])) / 100]
  }
  if (raw === "transparent") return ["#000000", 0]
  return [raw, 1]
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

/** `top` at `alpha` composited over `base` — what Tailwind's `bg-x/10` renders. */
function over(top, alpha, base) {
  const t = srgb(top)
  const b = srgb(base)
  return (
    "#" +
    t
      .map((c, i) => Math.round((c * alpha + b[i] * (1 - alpha)) * 255))
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  )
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
  ["switch-track", "background", 3, "Switch track when off", true],
  ["switch-track", "card", 3, "Switch track when off, in a card", true],
  ["input", "background", 3, "field border", true],
  ["primary", "background", 3, "primary surface against the page", true],
  ["ring", "background", 3, "focus ring"],
  ["sidebar-foreground", "sidebar", 4.5, "sidebar text"],
  ["sidebar-primary-foreground", "sidebar-primary", 4.5, "sidebar primary label"],
  // AppShell: inactive items and group labels in the sidebar and rail, the
  // active item, and inactive items in the rail's page panel.
  ["muted-foreground", "sidebar", 4.5, "AppShell inactive nav item and group label"],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5, "AppShell active or hovered nav item"],
  ["muted-foreground", "surface", 4.5, "AppShell rail panel inactive item"],
  ["accent-foreground", "accent", 4.5, "AppShell rail panel active item"],
  // ErrorState and StatusScreen: a status icon on its own 10% tint. A
  // background written `[token, alpha, base]` is `bg-token/alpha` over `base`.
  ["destructive", ["destructive", 0.1, "background"], 3, "ErrorState and StatusScreen error icon"],
  ["destructive", ["destructive", 0.1, "card"], 3, "ErrorState icon in a card"],
  ["warning", ["warning", 0.1, "background"], 3, "StatusScreen forbidden icon"],
  ["info", ["info", 0.1, "background"], 3, "StatusScreen maintenance icon"],
  // Secondary text in a popover surface (HoverCard, NavigationMenu panels,
  // menu shortcuts, Combobox empty text and option descriptions), and on an
  // accent fill (a NavigationMenu link's hover, Combobox's highlighted option).
  ["muted-foreground", "popover", 4.5, "secondary text in a popover, hover card, menu or combobox, and the Drawer grab handle"],
  ["muted-foreground", "accent", 4.5, "description on an accent fill (NavigationMenu link, Combobox option)"],
  // A focused destructive menu item: `destructive` on its own highlight. A
  // background written `[token, base]` is a translucent token over `base`.
  ["destructive", ["destructive-highlight", "popover"], 4.5, "focused destructive menu item"],
  // The ghost button's hover, on the page and in a card.
  ["accent-foreground", ["ghost-hover", "background"], 4.5, "ghost button label on hover"],
  ["accent-foreground", ["ghost-hover", "card"], 4.5, "ghost button label on hover, in a card"],
  // Tabs: an inactive trigger's label on the list, and the active trigger's
  // label on its own surface over the list.
  ["tab-foreground", "muted", 4.5, "Tabs inactive trigger"],
  ["foreground", ["tab-active", "muted"], 4.5, "Tabs active trigger"],
  // Secondary text on a card: DescriptionList terms, SettingsSection and
  // SettingsRow descriptions, Field descriptions and InputGroup addons. The
  // danger section's title is `destructive` on `card`, and its border
  // `destructive` against `card` and `background`, all covered by the text
  // pairings above.
  ["muted-foreground", "card", 4.5, "secondary text on a card (DescriptionList term, SettingsSection and Field description, InputGroup addon)"],
  // InputGroup: addon text and icons on the field's surface, `bg-field`, which
  // is `input` at 30% over the page in dark mode and transparent in light
  // (checked here as the same tint in both, the stricter case).
  ["muted-foreground", ["input", 0.3, "background"], 4.5, "InputGroup addon text and icon, and input placeholder"],
  ["muted-foreground", ["input", 0.3, "card"], 4.5, "InputGroup addon and input placeholder in a card"],
  // Charts: each series colour is a graphical object (WCAG 1.4.11) on the page,
  // in a card, and as the colour mark in the tooltip's popover surface.
  ...[1, 2, 3, 4, 5].flatMap((n) =>
    ["background", "card", "popover"].map((bg) => [`chart-${n}`, bg, 3, `chart series ${n} on ${bg}`]),
  ),
  // StatusDot: a graphical object, in tables and cards, on muted rows and in
  // the app shell's navigation. On `background` the status colours are already
  // audited as text at 4.5, above.
  ...["success", "warning", "info", "destructive", "muted-foreground"].flatMap((dot) =>
    ["card", "muted", "sidebar"].map((bg) => [dot, bg, 3, `StatusDot ${dot} on ${bg}`]),
  ),
  // QRCode: the same dark-on-light pair in both themes. Scanners need far more
  // than 3:1, so it is held to 7:1.
  ["qr-foreground", "qr-background", 7, "QRCode modules on their ground"],
  // Alert: each variant's title and description. The default variant is
  // `card-foreground` and `muted-foreground` on its own opaque `bg-card`, so
  // the page under it does not matter. Each status variant's title is
  // `text-status`, and its description `text-status/90` (full strength for
  // `warning`), on the alert's 5% tint, laid over the page and over a card.
  ["card-foreground", "card", 4.5, "Alert default title"],
  ["muted-foreground", "card", 4.5, "Alert default description"],
  ...["destructive", "success", "warning", "info"].flatMap((status) =>
    ["background", "card"].flatMap((base) => [
      [status, [status, 0.05, base], 4.5, `Alert ${status} title on ${base}`],
      [
        status === "warning" ? status : [status, 0.9],
        [status, 0.05, base],
        4.5,
        `Alert ${status} description on ${base}`,
      ],
    ]),
  ),
  // CopyButton's check mark on the sunken surface of CodeBlock and InstallCommand.
  ["success", "surface-sunken", 3, "CopyButton check mark in CodeBlock and InstallCommand"],
  // Calendar: today is a 1 px `brand` ring, in a picker's popover, and on a day
  // inside a range (`accent`). On the page and on a card, `brand` is already
  // audited as text above. On a chosen day the ring is `primary-foreground` on
  // `primary`, also above. Range days are `accent-foreground` on `accent`, and
  // outside days `muted-foreground` on `popover`, both above.
  ["brand", "popover", 3, "Calendar today ring in a popover"],
  ["brand", "accent", 3, "Calendar today ring on a day inside a range"],
  // DataTable: a selected row is `bg-muted`, a hovered row `bg-muted/50` over
  // the page. Cell text is `foreground`, empty cells and headers
  // `muted-foreground`. `muted-foreground` on `muted` (the selection banner) and
  // StatusDot on `muted` are audited above; the bulk-action bar is `popover`.
  // A group row is `bg-muted/50` with `foreground` and `muted-foreground`
  // text (`bg-muted` once its rows are all selected), so the same pairs cover
  // it; a failed load's line is `destructive` text on `background` or `card`.
  ["foreground", "muted", 4.5, "DataTable cell text in a selected row"],
  ["foreground", ["muted", 0.5, "background"], 4.5, "DataTable cell text in a hovered row"],
  ["muted-foreground", ["muted", 0.5, "background"], 4.5, "DataTable empty cell in a hovered row"],
  // Inside a `Card`, the sticky header and pinned cells are `bg-card`, and a
  // hovered row tints them with `muted/50` over the card.
  ["muted-foreground", "card", 4.5, "DataTable header in a Card"],
  ["foreground", ["muted", 0.5, "card"], 4.5, "DataTable pinned cell text in a hovered row in a Card"],
  ["muted-foreground", ["muted", 0.5, "card"], 4.5, "DataTable pinned empty cell in a hovered row in a Card"],
  // Grid mode: the focused cell's inset ring is `ring`, and a refused edit's
  // ring and icon `destructive`, on a selected or hovered row too. On
  // `background` and `card` both are audited above.
  ["ring", "muted", 3, "DataTable focused cell in a selected row"],
  ["ring", ["muted", 0.5, "background"], 3, "DataTable focused cell in a hovered row"],
  ["ring", "card", 3, "DataTable focused cell in a Card"],
  ["destructive", "muted", 3, "DataTable refused cell in a selected row"],
  ["destructive", ["muted", 0.5, "background"], 3, "DataTable refused cell in a hovered row"],
  ["destructive", ["muted", 0.5, "card"], 3, "DataTable refused cell in a hovered row in a Card"],
  // FileUpload: a hovered drop area is `accent/50` over the page or a card, with
  // `foreground` text and a `muted-foreground` hint. Files dragged over it fill
  // it with `accent` (its hint is `muted-foreground` on `accent`, above) and
  // outline it in `brand`; anywhere on the page, `brand`
  // outlines it on `background` or `card`, audited as text above.
  ["foreground", ["accent", 0.5, "background"], 4.5, "FileUpload text on a hovered drop area"],
  ["muted-foreground", ["accent", 0.5, "background"], 4.5, "FileUpload hint on a hovered drop area"],
  ["foreground", ["accent", 0.5, "card"], 4.5, "FileUpload text on a hovered drop area in a card"],
  ["muted-foreground", ["accent", 0.5, "card"], 4.5, "FileUpload hint on a hovered drop area in a card"],
  // ActivityFeed: an item's icon on its circle, tinted by `variant`. A status
  // icon is the status colour on its own 10% tint, on the page or a card; the
  // default is `muted-foreground` on `muted`, audited above. The time is
  // `muted-foreground` on `background` or `card`, also above.
  ...["success", "warning", "info", "destructive"].flatMap((tone) =>
    ["background", "card"].map((bg) => [tone, [tone, 0.1, bg], 3, `ActivityFeed ${tone} icon on ${bg}`]),
  ),
  // Banner: `foreground` text (links included) and the variant's icon on the
  // strip, which is `muted` or the status colour's 10% tint over the page.
  // AnnouncementBar is `foreground` on `muted`, or the dark theme's
  // `foreground` on `background` when inverted, both audited above.
  ["foreground", "muted", 4.5, "Banner default text"],
  ["muted-foreground", "muted", 3, "Banner default icon"],
  ...["info", "success", "warning", "destructive"].flatMap((tone) => [
    ["foreground", [tone, 0.1, "background"], 4.5, `Banner ${tone} text`],
    [tone, [tone, 0.1, "background"], 3, `Banner ${tone} icon`],
  ]),
]

// ---------------------------------------------------------------------------
// Fumadocs bridge
// ---------------------------------------------------------------------------

// fumadocs-ui is a dependency of the docs app, not of the repo root.
const requireFromDocs = createRequire(join(root, "apps/docs/package.json"))
let shadcnCss
try {
  shadcnCss = readFileSync(requireFromDocs.resolve("fumadocs-ui/css/shadcn.css"), "utf8")
} catch {
  console.error("\n  Cannot find fumadocs-ui/css/shadcn.css. Run `pnpm install` first.\n")
  process.exit(1)
}
const bridgeCss = readFileSync(join(root, "packages/ui/src/styles/fumadocs.css"), "utf8")

/** Top-level `selector { body }` rules, in source order, comments stripped. */
function rules(source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "")
  const out = []
  let i = 0
  while (i < text.length) {
    const open = text.indexOf("{", i)
    if (open === -1) break
    const prelude = text.slice(i, open).split(";").pop().trim()
    let depth = 1
    let j = open + 1
    while (j < text.length && depth > 0) {
      if (text[j] === "{") depth++
      else if (text[j] === "}") depth--
      j++
    }
    out.push({
      selectors: prelude.split(",").map((x) => x.trim()),
      body: text.slice(open + 1, j - 1),
    })
    i = j
  }
  return out
}

// Apply the two stylesheets in the order the bridge imports them. A `:root`
// (or `@theme`) rule applies in both themes, `.dark` only in dark, and
// `#nd-sidebar` re-scopes a few values inside the docs sidebar.
const fdRules = [...rules(shadcnCss), ...rules(bridgeCss)]
function fdScope(theme, sidebar) {
  const vars = new Map(theme === "light" ? light : dark)
  for (const { selectors, body } of fdRules) {
    const applies =
      selectors.some((x) => x === ":root" || x.startsWith("@theme")) ||
      (theme === "dark" && selectors.includes(".dark")) ||
      (sidebar && selectors.includes("#nd-sidebar"))
    if (applies) for (const [k, v] of declarations(body)) vars.set(k, v)
  }
  return vars
}

/**
 * Every `fd-*` pairing Fumadocs' compiled layouts paint (fumadocs-ui 16, grep
 * `fd-primary` in its dist/). A background written `[token, alpha, base]` is
 * `bg-token/alpha` composited over `base`. `scope: "sidebar"` resolves inside
 * `#nd-sidebar`, whose background is `--sidebar`.
 */
const FD_PAIRS = [
  ["fd-foreground", "fd-background", 4.5, "page text"],
  ["fd-muted-foreground", "fd-background", 4.5, "inactive nav, TOC and sidebar links"],
  ["fd-card-foreground", "fd-card", 4.5, "text in a card"],
  ["fd-popover-foreground", "fd-popover", 4.5, "search dialog and menus"],
  ["fd-secondary-foreground", "fd-secondary", 4.5, "secondary surfaces"],
  ["fd-accent-foreground", "fd-accent", 4.5, "hovered / selected item"],
  ["fd-primary", "fd-background", 4.5, "active TOC entry, top-nav link, breadcrumb"],
  ["fd-primary", "fd-card", 4.5, "type-table property names"],
  ["fd-primary", "fd-popover", 4.5, "search hit <mark>"],
  ["fd-primary", "fd-accent", 4.5, "search hit <mark> in the selected result"],
  ["fd-primary", ["fd-primary", 0.1, "fd-popover"], 4.5, "active language on its tint"],
  ["fd-primary-foreground", "fd-primary", 4.5, "primary button, search tag, TOC step number"],
  [
    "fd-primary",
    ["fd-primary", 0.1, "sidebar"],
    4.5,
    "active sidebar item on its tint",
    false,
    "sidebar",
  ],
  ["fd-primary", "sidebar", 3, "active sidebar item indicator bar", false, "sidebar"],
  ["fd-accent-foreground", "fd-accent", 4.5, "hovered sidebar item", false, "sidebar"],
  [
    "fd-primary-foreground",
    "fd-primary",
    4.5,
    "primary label inside the sidebar",
    false,
    "sidebar",
  ],
]

let failures = 0
for (const [themeName, vars] of [
  ["light", light],
  ["dark", dark],
]) {
  console.log(`\n  ${themeName.toUpperCase()}`)
  for (const [fg, bg, min, label, advisory] of PAIRS) {
    let b
    if (!Array.isArray(bg)) {
      const [hex, alpha] = paint(`--${bg}`, vars)
      if (alpha < 1) throw new Error(`--${bg} is translucent: write it as [token, base]`)
      b = hex
    } else if (bg.length === 2) {
      b = over(...paint(`--${bg[0]}`, vars), resolve(`--${bg[1]}`, vars))
    } else {
      b = over(resolve(`--${bg[0]}`, vars), bg[1], resolve(`--${bg[2]}`, vars))
    }
    // A foreground written `[token, alpha]` is `text-token/alpha`, laid over
    // the background it sits on; so is a translucent token.
    let a
    if (Array.isArray(fg)) a = over(resolve(`--${fg[0]}`, vars), fg[1], b)
    else {
      const [hex, alpha] = paint(`--${fg}`, vars)
      a = alpha < 1 ? over(hex, alpha, b) : hex
    }
    const ratio = contrast(a, b)
    const ok = ratio >= min
    if (!ok && !advisory) failures++
    const mark = ok ? "PASS" : advisory ? "NOTE" : "FAIL"
    const bgName = !Array.isArray(bg)
      ? bg
      : bg.length === 2
        ? `${bg[0]} over ${bg[1]}`
        : `${bg[0]}/${bg[1] * 100} over ${bg[2]}`
    const fgName = Array.isArray(fg) ? `${fg[0]}/${fg[1] * 100}` : fg
    console.log(
      `  ${mark}  ${ratio.toFixed(2).padStart(6)}:1  (min ${min})  ${fgName} on ${bgName} — ${label}`,
    )
  }

  console.log(`\n  ${themeName.toUpperCase()} · FUMADOCS BRIDGE`)
  for (const [fg, bg, min, label, advisory, scope] of FD_PAIRS) {
    const fdVars = fdScope(themeName, scope === "sidebar")
    const a = resolve(`--${fg}`, fdVars, undefined, true)
    const b = Array.isArray(bg)
      ? over(
          resolve(`--${bg[0]}`, fdVars, undefined, true),
          bg[1],
          resolve(`--${bg[2]}`, fdVars, undefined, true),
        )
      : resolve(`--${bg}`, fdVars, undefined, true)
    const ratio = contrast(a, b)
    const ok = ratio >= min
    if (!ok && !advisory) failures++
    const mark = ok ? "PASS" : advisory ? "NOTE" : "FAIL"
    const bgName = Array.isArray(bg) ? `${bg[0]}/${bg[1] * 100} over ${bg[2]}` : bg
    const where = scope === "sidebar" ? " [#nd-sidebar]" : ""
    console.log(
      `  ${mark}  ${ratio.toFixed(2).padStart(6)}:1  (min ${min})  ${fg} on ${bgName}${where} — ${label}`,
    )
  }
}

console.log(
  failures === 0
    ? `\n  All ${(PAIRS.length + FD_PAIRS.length) * 2} pairings meet WCAG AA.\n`
    : `\n  ${failures} pairing(s) below the threshold.\n`,
)
process.exit(failures === 0 ? 0 : 1)
