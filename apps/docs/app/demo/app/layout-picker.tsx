"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@glowitd/ui"

import { LAYOUTS } from "./fixtures"

/**
 * Switches the demo between the three `AppShell` layouts, staying on the same
 * page. A client component because it reads the current path.
 */
export function LayoutPicker() {
  const path = usePathname() ?? ""
  const [, , , current, ...rest] = path.split("/") // "", "demo", "app", layout, page…
  const page = rest.join("/")

  return (
    <nav aria-label="Layout" className="bg-muted hidden items-center rounded-md p-0.5 sm:flex">
      {LAYOUTS.map((layout) => {
        const active = layout.value === current
        return (
          <Link
            key={layout.value}
            href={`/demo/app/${layout.value}${page ? `/${page}` : ""}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-visible:ring-ring rounded px-2 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
              active ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {layout.label}
          </Link>
        )
      })}
    </nav>
  )
}
