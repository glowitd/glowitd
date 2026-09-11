"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/dropdown-menu"

export type ThemeToggleProps = {
  className?: string
  /**
   * "icon"   — a single button that cycles light → dark → system (compact).
   * "menu"   — a dropdown with all three options explicitly (default).
   */
  variant?: "icon" | "menu"
  align?: "start" | "center" | "end"
}

const ORDER = ["light", "dark", "system"] as const

/**
 * Light / dark / system switcher. Renders a stable placeholder until mounted so
 * server and client markup match.
 */
export function ThemeToggle({ className, variant = "menu", align = "end" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={className}
        aria-label="Toggle theme"
        disabled
      >
        <SunIcon />
      </Button>
    )
  }

  const Icon = resolvedTheme === "dark" ? MoonIcon : SunIcon

  if (variant === "icon") {
    const next = ORDER[(ORDER.indexOf((theme ?? "system") as (typeof ORDER)[number]) + 1) % 3]
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn(className)}
        onClick={() => setTheme(next)}
        aria-label={`Switch to ${next} theme`}
        title={`Theme: ${theme} — click for ${next}`}
      >
        {theme === "system" ? <MonitorIcon /> : <Icon />}
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={cn(className)} aria-label="Toggle theme">
          <Icon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <SunIcon /> Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <MoonIcon /> Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <MonitorIcon /> System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
