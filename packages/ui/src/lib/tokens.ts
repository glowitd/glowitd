/**
 * Programmatic access to the Glow palette.
 *
 * Use this ONLY where CSS classes cannot reach — chart libraries, canvas,
 * generated SVG, email templates. In JSX always prefer the Tailwind utilities
 * (`bg-primary`, `text-muted-foreground`, …) so themes switch automatically.
 */

/** Raw palette. Source of truth lives in `src/styles/globals.css`. */
export const palette = {
  lime: {
    50: "#fafeeb",
    100: "#f2fdce",
    200: "#e6fca2",
    300: "#d4fb4f",
    400: "#bee82f",
    500: "#a3cc1c",
    600: "#7e9f14",
    700: "#5f7814",
    800: "#4a5a12",
    900: "#3b480f",
    950: "#2b3408",
  },
  neutral: {
    0: "#ffffff",
    50: "#f4f6f8",
    100: "#e9edf1",
    200: "#dfe4ea",
    300: "#c6cdd6",
    400: "#9aa4b1",
    500: "#5d6672",
    600: "#444c57",
    700: "#323840",
    800: "#23272e",
    900: "#1e232a",
    950: "#12151a",
    1000: "#08090b",
  },
} as const

/** Semantic token names. Read live values with `getToken()` so themes apply. */
export type GlowToken =
  | "background"
  | "foreground"
  | "card"
  | "card-foreground"
  | "popover"
  | "popover-foreground"
  | "primary"
  | "primary-foreground"
  | "brand"
  | "secondary"
  | "secondary-foreground"
  | "muted"
  | "muted-foreground"
  | "accent"
  | "accent-foreground"
  | "destructive"
  | "destructive-foreground"
  | "success"
  | "success-foreground"
  | "warning"
  | "warning-foreground"
  | "info"
  | "info-foreground"
  | "border"
  | "input"
  | "ring"
  | "surface"
  | "surface-raised"
  | "surface-sunken"
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4"
  | "chart-5"

/**
 * Resolve a semantic token to its current computed colour, honouring the
 * active theme. Browser only; returns "" during SSR.
 */
export function getToken(token: GlowToken, el: Element | null = null): string {
  if (typeof window === "undefined") return ""
  const target = el ?? document.documentElement
  return getComputedStyle(target).getPropertyValue(`--${token}`).trim()
}

/** The five chart series colours, in order. Pass straight to a chart library. */
export function chartColors(): string[] {
  return ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"].map((t) =>
    getToken(t as GlowToken)
  )
}

/** CSS `var()` reference for a token — safe in inline styles and SSR. */
export function tokenVar(token: GlowToken): string {
  return `var(--${token})`
}
