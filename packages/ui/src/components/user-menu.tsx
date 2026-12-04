"use client"

import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { useAppShell } from "./app-shell"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"

export type UserMenuProps = {
  name: string
  email?: string
  /** Avatar image URL. Without one, the name's initials. */
  image?: string
  /**
   * The menu's items: `DropdownMenuItem`, `DropdownMenuGroup`,
   * `DropdownMenuSeparator`. Use `asChild` with `next/link` for pages, and a
   * `<form action={signOut}>` for signing out.
   */
  children?: React.ReactNode
  className?: string
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("")
}

/**
 * The signed-in person's avatar, opening a menu of account links. Put it in
 * `AppShell`'s `user` slot: it shows name and email in an expanded sidebar or
 * the mobile menu, and only the avatar in a top bar, the collapsed sidebar
 * and the rail.
 *
 * ```tsx
 * <UserMenu name="Sam Rivera" email="sam@acme.dev">
 *   <DropdownMenuItem asChild><Link href="/settings/profile"><UserIcon /> Profile</Link></DropdownMenuItem>
 *   <DropdownMenuSeparator />
 *   <DropdownMenuItem asChild><Link href="/sign-out"><LogOutIcon /> Sign out</Link></DropdownMenuItem>
 * </UserMenu>
 * ```
 */
function UserMenu({ name, email, image, children, className }: UserMenuProps) {
  const shell = useAppShell()
  const placement = shell?.placement
  const full = !shell?.compact && (placement === "sidebar" || placement === "sheet")
  const side =
    placement === "rail" || (placement === "sidebar" && shell?.compact)
      ? "right"
      : placement === "sidebar" || placement === "sheet"
        ? "top"
        : "bottom"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="user-menu"
        aria-label={`Account menu for ${name}`}
        className={cn(
          "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring data-[state=open]:bg-accent flex min-w-0 items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
          full && "pr-2",
          className
        )}
      >
        <Avatar size="sm" className="size-7">
          {image ? <AvatarImage src={image} alt="" /> : null}
          <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
        </Avatar>
        {full ? (
          <>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-sm font-medium">{name}</span>
              {email ? <span className="text-muted-foreground truncate text-xs">{email}</span> : null}
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
          </>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={side === "bottom" ? "end" : "start"} className="w-60">
        <DropdownMenuLabel className="grid leading-tight">
          <span className="truncate">{name}</span>
          {email ? <span className="text-muted-foreground truncate text-xs font-normal">{email}</span> : null}
        </DropdownMenuLabel>
        {children ? (
          <>
            <DropdownMenuSeparator />
            {children}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { UserMenu }
