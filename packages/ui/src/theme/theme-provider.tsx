"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

import { TooltipProvider } from "../components/tooltip"
import { Toaster } from "../components/sonner"

const NOSCRIPT_REVEAL = `[data-slot="reveal"],[data-slot="stagger"],[data-slot="stagger-item"]{opacity:1!important;transform:none!important}`

export type GlowProviderProps = {
  children: React.ReactNode
  /** Initial theme when the visitor has no stored preference. Default: "system". */
  defaultTheme?: "light" | "dark" | "system"
  /** Set false to lock the app to `defaultTheme` and hide the toggle's effect. */
  enableSystem?: boolean
  /** Set false if you provide your own <Toaster />. Default: true. */
  toaster?: boolean
  /**
   * Set false when the host framework already owns the theme class on `<html>`
   * — Fumadocs' `RootProvider`, for instance. Two theme providers fight over
   * that class and the toggle ends up driving only one of them.
   *
   * Tooltips and the toast portal are still provided.
   */
  theme?: boolean
}

/**
 * The single provider every Glow app needs.
 *
 * Wraps the app in theme switching (light/dark/system, no flash on load),
 * tooltip context, and the toast portal. There is nothing else to set up.
 *
 * ```tsx
 * // app/layout.tsx
 * import { GlowProvider } from "@glowitd/ui"
 * import "./globals.css" // which imports "@glowitd/ui/styles.css"
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html lang="en" suppressHydrationWarning>
 *       <body>
 *         <GlowProvider>{children}</GlowProvider>
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 */
export function GlowProvider({
  children,
  defaultTheme = "system",
  enableSystem = true,
  toaster = true,
  theme = true,
}: GlowProviderProps) {
  const inner = (
    <TooltipProvider delayDuration={200}>
      {/* Entrance animations server-render at opacity 0. If scripts never run,
          nothing would ever reveal them — so force them visible instead of
          shipping a blank page. */}
      <noscript>
        <style>{NOSCRIPT_REVEAL}</style>
      </noscript>
      {children}
      {toaster ? <Toaster position="bottom-right" richColors closeButton /> : null}
    </TooltipProvider>
  )

  if (!theme) return inner

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      disableTransitionOnChange
    >
      {inner}
    </NextThemesProvider>
  )
}

/**
 * Read or set the active theme.
 * `theme` is the stored preference ("light" | "dark" | "system");
 * `resolvedTheme` is what is actually on screen ("light" | "dark").
 */
export { useTheme }
