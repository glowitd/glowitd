import type { GlowToken } from "@glowitd/ui"

import { TokenValue } from "./token-value"

/**
 * Every semantic token on the Tokens page, drawn in both themes side by side.
 *
 * Each half of a card is its own theme scope (`.light` or `.dark`), so the
 * swatches show both themes whatever the page is in, and they are drawn by the
 * token utilities themselves: there is no colour in this file. The value under
 * each sample is read from the token in that scope after load.
 *
 * Tailwind finds classes by scanning source text, so every utility below is
 * written out in full rather than built from the token name.
 */

type Swatch = {
  /** The utilities to use, as the Tokens table gives them. */
  use: string
  /** The token whose resolved value is shown. Typed, so a renamed token fails the build. */
  token: GlowToken
} & (
  | { kind: "surface"; surface: string; ink: string }
  | { kind: "ink"; ink: string }
  | { kind: "line"; line: string }
  | { kind: "fill"; fill: string }
)

const GROUPS: { title: string; swatches: Swatch[] }[] = [
  {
    title: "Surfaces and their text",
    swatches: [
      { kind: "surface", use: "bg-background text-foreground", token: "background", surface: "bg-background", ink: "text-foreground" },
      { kind: "surface", use: "bg-card text-card-foreground", token: "card", surface: "bg-card", ink: "text-card-foreground" },
      { kind: "surface", use: "bg-primary text-primary-foreground", token: "primary", surface: "bg-primary", ink: "text-primary-foreground" },
      { kind: "surface", use: "bg-secondary text-secondary-foreground", token: "secondary", surface: "bg-secondary", ink: "text-secondary-foreground" },
      { kind: "surface", use: "bg-accent text-accent-foreground", token: "accent", surface: "bg-accent", ink: "text-accent-foreground" },
      { kind: "surface", use: "bg-muted text-muted-foreground", token: "muted", surface: "bg-muted", ink: "text-muted-foreground" },
      { kind: "surface", use: "bg-destructive text-destructive-foreground", token: "destructive", surface: "bg-destructive", ink: "text-destructive-foreground" },
      { kind: "surface", use: "bg-success text-success-foreground", token: "success", surface: "bg-success", ink: "text-success-foreground" },
      { kind: "surface", use: "bg-warning text-warning-foreground", token: "warning", surface: "bg-warning", ink: "text-warning-foreground" },
      { kind: "surface", use: "bg-info text-info-foreground", token: "info", surface: "bg-info", ink: "text-info-foreground" },
    ],
  },
  {
    title: "Elevation",
    swatches: [
      { kind: "surface", use: "bg-surface", token: "surface", surface: "bg-surface", ink: "text-foreground" },
      { kind: "surface", use: "bg-surface-raised", token: "surface-raised", surface: "bg-surface-raised", ink: "text-foreground" },
      { kind: "surface", use: "bg-surface-sunken", token: "surface-sunken", surface: "bg-surface-sunken", ink: "text-foreground" },
    ],
  },
  {
    title: "Ink on the page",
    swatches: [
      { kind: "ink", use: "text-foreground", token: "foreground", ink: "text-foreground" },
      { kind: "ink", use: "text-muted-foreground", token: "muted-foreground", ink: "text-muted-foreground" },
      { kind: "ink", use: "text-brand", token: "brand", ink: "text-brand" },
      { kind: "ink", use: "text-destructive", token: "destructive", ink: "text-destructive" },
      { kind: "ink", use: "text-success", token: "success", ink: "text-success" },
      { kind: "ink", use: "text-warning", token: "warning", ink: "text-warning" },
      { kind: "ink", use: "text-info", token: "info", ink: "text-info" },
    ],
  },
  {
    title: "Lines",
    swatches: [
      { kind: "line", use: "border-border", token: "border", line: "border-border border-2" },
      { kind: "line", use: "border-input", token: "input", line: "border-input border-2" },
      { kind: "line", use: "ring-ring", token: "ring", line: "ring-ring ring-2" },
    ],
  },
  {
    title: "Chart series",
    swatches: [
      { kind: "fill", use: "bg-chart-1", token: "chart-1", fill: "bg-chart-1" },
      { kind: "fill", use: "bg-chart-2", token: "chart-2", fill: "bg-chart-2" },
      { kind: "fill", use: "bg-chart-3", token: "chart-3", fill: "bg-chart-3" },
      { kind: "fill", use: "bg-chart-4", token: "chart-4", fill: "bg-chart-4" },
      { kind: "fill", use: "bg-chart-5", token: "chart-5", fill: "bg-chart-5" },
    ],
  },
]

/** One theme's half of a card. `scope` is the literal `light` or `dark` class. */
function Half({ swatch, scope }: { swatch: Swatch; scope: "light" | "dark" }) {
  const label = scope === "light" ? "Light" : "Dark"

  if (swatch.kind === "surface") {
    return (
      <div className={`${scope} ${swatch.surface} ${swatch.ink} flex min-w-0 flex-col justify-between gap-2 p-3`}>
        <span className="text-xs font-medium">{label}</span>
        <TokenValue token={swatch.token} className="font-mono text-[11px]" />
      </div>
    )
  }

  return (
    <div className={`${scope} bg-background text-foreground flex min-w-0 flex-col justify-between gap-2 p-3`}>
      {swatch.kind === "ink" ? (
        <span className={`${swatch.ink} text-sm font-semibold`}>{label}</span>
      ) : swatch.kind === "line" ? (
        <span className={`${swatch.line} bg-background rounded-md px-2 py-1 text-xs`}>{label}</span>
      ) : (
        <span className="flex items-center gap-2 text-xs">
          <span className={`${swatch.fill} h-3 w-8 rounded-sm`} aria-hidden />
          {label}
        </span>
      )}
      <TokenValue token={swatch.token} className="text-muted-foreground font-mono text-[11px]" />
    </div>
  )
}

export function TokenSwatches() {
  return (
    <div className="not-prose my-6 space-y-8">
      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <p className="eyebrow text-muted-foreground mb-3">{group.title}</p>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.swatches.map((swatch) => (
              <li key={swatch.use} className="border-border overflow-hidden rounded-lg border">
                <div className="grid h-24 grid-cols-2">
                  <Half swatch={swatch} scope="light" />
                  <Half swatch={swatch} scope="dark" />
                </div>
                <code className="border-border bg-card text-card-foreground block border-t px-3 py-2 font-mono text-xs break-words">
                  {swatch.use}
                </code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
