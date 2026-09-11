"use client"

import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/dropdown-menu"

export type SwitcherOption = {
  value: string
  label: React.ReactNode
  /** "Latest", "LTS", "Archived". */
  badge?: React.ReactNode
  /** Where choosing this goes. Omit and handle `onValueChange` instead. */
  href?: string
}

export type VersionSwitcherProps = {
  options: SwitcherOption[]
  value: string
  onValueChange?: (value: string) => void
  /** Menu heading — "Version", "Language", "Product". */
  label?: React.ReactNode
  align?: "start" | "center" | "end"
  className?: string
}

/**
 * A compact switcher for docs versions, locales or products.
 *
 * ```tsx
 * <VersionSwitcher
 *   label="Version"
 *   value="v2"
 *   options={[
 *     { value: "v2", label: "v2.0", badge: "Latest", href: "/docs" },
 *     { value: "v1", label: "v1.4", badge: "Archived", href: "/docs/v1" },
 *   ]}
 * />
 * ```
 *
 * Renders real links when options carry `href`, so a version can be opened in
 * a new tab and the choice survives a hard refresh.
 */
function VersionSwitcher({
  options,
  value,
  onValueChange,
  label,
  align = "start",
  className,
}: VersionSwitcherProps) {
  const current = options.find((option) => option.value === value) ?? options[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("w-full justify-between gap-2 font-mono", className)}
        >
          <span className="flex items-center gap-2 truncate">
            {current?.label}
            {current?.badge ? (
              <Badge variant="muted" className="text-[10px]">
                {current.badge}
              </Badge>
            ) : null}
          </span>
          <ChevronsUpDownIcon className="text-muted-foreground size-3.5 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-[--radix-dropdown-menu-trigger-width]">
        {label ? (
          <>
            <DropdownMenuLabel>{label}</DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        ) : null}
        {options.map((option) => {
          const selected = option.value === value
          const content = (
            <>
              <CheckIcon className={cn("size-4", !selected && "invisible")} />
              <span className="flex-1 font-mono">{option.label}</span>
              {option.badge ? (
                <Badge variant="muted" className="text-[10px]">
                  {option.badge}
                </Badge>
              ) : null}
            </>
          )

          return (
            <DropdownMenuItem
              key={option.value}
              onSelect={() => onValueChange?.(option.value)}
              asChild={Boolean(option.href)}
            >
              {option.href ? <a href={option.href}>{content}</a> : content}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { VersionSwitcher }
