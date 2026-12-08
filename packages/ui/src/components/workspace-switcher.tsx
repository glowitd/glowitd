"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ChevronsUpDownIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { useAppShell } from "./app-shell"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"

export type Workspace = {
  id: string
  name: string
  /** A second line: the plan, the role, the region. */
  description?: React.ReactNode
  /** A logo element. Without one, the name's first letter on the brand colour. */
  logo?: React.ReactNode
  /** Choosing the workspace navigates here, such as `/w/acme`. */
  href?: string
}

export type WorkspaceSwitcherProps = {
  workspaces: Workspace[]
  /** The current workspace's `id`. */
  value: string
  /**
   * Called with the chosen `id`. Not needed when every workspace has an
   * `href`, because choosing one navigates.
   */
  onValueChange?: (id: string) => void
  /** Heading above the list. Default `"Workspaces"`. */
  label?: string
  /**
   * Items after the list, such as a "Create workspace" link:
   * `<DropdownMenuItem asChild><Link href="/new">…</Link></DropdownMenuItem>`.
   */
  footer?: React.ReactNode
  className?: string
}

function WorkspaceMark({ workspace, className }: { workspace: Workspace; className?: string }) {
  if (workspace.logo) {
    return (
      <span aria-hidden className={cn("flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md", className)}>
        {workspace.logo}
      </span>
    )
  }
  return (
    <span
      aria-hidden
      className={cn(
        "bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold",
        className
      )}
    >
      {workspace.name.slice(0, 1).toUpperCase()}
    </span>
  )
}

/**
 * The current workspace (team, organisation, project) with a menu to switch.
 * Put it in `AppShell`'s `brand` slot: it shows the name in a sidebar or top
 * bar, and only the mark in the collapsed sidebar and the rail.
 *
 * ```tsx
 * <WorkspaceSwitcher
 *   value="acme"
 *   workspaces={[
 *     { id: "acme", name: "Acme", description: "Pro", href: "/w/acme" },
 *     { id: "globex", name: "Globex", description: "Enterprise", href: "/w/globex" },
 *   ]}
 *   footer={<DropdownMenuItem asChild><Link href="/new"><PlusIcon /> Create workspace</Link></DropdownMenuItem>}
 * />
 * ```
 *
 * Give each workspace an `href` and choosing one navigates, which works from a
 * Server Component. Otherwise handle `onValueChange` in a client component.
 *
 * The trigger's accessible name starts with the text it shows, then its role:
 * "Acme, Pro, switch workspace", or "Acme, switch workspace" where only the
 * mark shows.
 */
function WorkspaceSwitcher({
  workspaces,
  value,
  onValueChange,
  label = "Workspaces",
  footer,
  className,
}: WorkspaceSwitcherProps) {
  const router = useRouter()
  const shell = useAppShell()
  const compact = shell?.compact ?? false
  const side = shell?.placement === "rail" || (shell?.placement === "sidebar" && compact) ? "right" : "bottom"
  const current = workspaces.find((w) => w.id === value) ?? workspaces[0]
  if (!current) return null

  const choose = (id: string) => {
    onValueChange?.(id)
    const href = workspaces.find((w) => w.id === id)?.href
    if (href && id !== value) router.push(href)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="workspace-switcher"
        className={cn(
          "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring data-[state=open]:bg-accent flex min-w-0 items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
          !compact && "pr-2",
          className
        )}
      >
        {/*
          No aria-label: the name comes from the text, so it starts with what a
          speech-input user sees (WCAG 2.5.3), "Acme, Pro, switch workspace".
          The commas are inline at font-size 0, because Chromium puts a space
          before an sr-only span. With only the mark showing, the name is
          hidden text, "Acme, switch workspace".
        */}
        <WorkspaceMark workspace={current} />
        {compact ? (
          <span className="sr-only">{current.name}, switch workspace</span>
        ) : (
          <>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-sm font-semibold">
                {current.name}
                <span className="text-[0px]">,</span>
                {current.description ? null : <span className="sr-only">switch workspace</span>}
              </span>
              {current.description ? (
                <span className="text-muted-foreground truncate text-xs">
                  {current.description}
                  <span className="text-[0px]">,</span>
                  <span className="sr-only">switch workspace</span>
                </span>
              ) : null}
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="start" className="w-64">
        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current.id} onValueChange={choose}>
          {workspaces.map((w) => (
            <DropdownMenuRadioItem key={w.id} value={w.id}>
              <WorkspaceMark workspace={w} className="size-5 text-[10px]" />
              <span className="min-w-0 flex-1 truncate">{w.name}</span>
              {w.description ? (
                <span className="text-muted-foreground shrink-0 text-xs">{w.description}</span>
              ) : null}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {footer ? (
          <>
            <DropdownMenuSeparator />
            {footer}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { WorkspaceSwitcher }
