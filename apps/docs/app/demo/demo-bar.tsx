"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@glowitd/ui"

const DEMOS = [
  { label: "Components", href: "/demo", match: (path: string) => path === "/demo" },
  {
    label: "Marketing",
    href: "/demo/marketing",
    match: (path: string) => path.startsWith("/demo/marketing"),
  },
  {
    label: "Auth",
    href: "/demo/auth/sign-in",
    match: (path: string) => path.startsWith("/demo/auth"),
  },
  {
    label: "App",
    href: "/demo/app/sidebar/deployments",
    match: (path: string) => path.startsWith("/demo/app"),
  },
]

/** The docs page that explains whichever demo is showing. */
function docsFor(path: string) {
  if (path.startsWith("/demo/marketing")) return "/docs/marketing"
  if (path.startsWith("/demo/auth")) return "/docs/auth"
  if (path.startsWith("/demo/app")) return "/docs/components/app-shell"
  return "/docs/components"
}

const linkClass =
  "focus-visible:ring-ring rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:outline-none"

/**
 * A slim strip above every demo: switch between the demos, or go back to the
 * docs. It is not sticky, so the marketing demo's own `SiteNav` and the
 * `/demo` page header keep the top of the viewport to themselves.
 */
export function DemoBar() {
  const path = usePathname()

  // The app demo is an AppShell, which owns the whole viewport: its sidebar is
  // sticky at the top and as tall as the screen. Its account menu links back.
  if (path.startsWith("/demo/app/") || path.startsWith("/demo/data-table")) return null

  return (
    <div className="border-border bg-muted text-muted-foreground border-b text-xs">
      <nav
        aria-label="Demos"
        className="mx-auto flex h-9 max-w-7xl items-center gap-4 px-4 sm:px-6"
      >
        <span className="text-foreground hidden font-mono font-semibold sm:inline">
          Glow demo
        </span>
        <ul className="flex items-center gap-4">
          {DEMOS.map((demo) => {
            const active = demo.match(path)
            return (
              <li key={demo.href}>
                <Link
                  href={demo.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(linkClass, active && "text-foreground font-medium")}
                >
                  {demo.label}
                </Link>
              </li>
            )
          })}
        </ul>
        <Link href={docsFor(path)} className={cn(linkClass, "ml-auto")}>
          Back to docs
        </Link>
      </nav>
    </div>
  )
}
