"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

import { TooltipProvider } from "../components/tooltip"
import { Toaster } from "../components/sonner"

export type GlowProviderProps = {
  children: React.ReactNode
  /** Initial theme when the visitor has no stored preference. Default: "system". */
  defaultTheme?: "light" | "dark" | "system"
  /** Set false to lock the app to `defaultTheme` and hide the toggle's effect. */
  enableSystem?: boolean
  /** Set false if you provide your own <Toaster />. Default: true. */
  toaster?: boolean
}

/**
 * The single provider every Glow app needs.
 *
 * Wraps the app in theme switching (light/dark/system, no flash on load),
 * tooltip context, and the toast portal. There is nothing else to set up.
 *
 * ```tsx
 * // app/layout.tsx
 * import "@glow/ui/styles.css"
 * import { GlowProvider } from "@glow/ui"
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
}: GlowProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      disableTransitionOnChange
    >
      <TooltipProvider delayDuration={200}>
        {children}
        {toaster ? <Toaster position="bottom-right" richColors closeButton /> : null}
      </TooltipProvider>
    </NextThemesProvider>
  )
}

/**
 * Read or set the active theme.
 * `theme` is the stored preference ("light" | "dark" | "system");
 * `resolvedTheme` is what is actually on screen ("light" | "dark").
 */
export { useTheme }
