"use client"

/**
 * PROTOTYPE — throwaway. Variant A: top navigation.
 *
 * For apps with a handful of pages (≤ ~7). One sticky bar: workspace on the
 * left, pages as tabs in the middle, search / theme / account on the right.
 * Content gets the full width. Below `md` the tabs collapse into a left sheet.
 */

import {
  Button,
  Kbd,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  ThemeToggle,
  cn,
} from "@glowitd/ui"
import { MenuIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import {
  JumpTo,
  SMALL_NAV,
  SamplePage,
  UserMenu,
  WorkspaceSwitcher,
  useCommandShortcut,
} from "./shared"

const SECTIONS = [{ label: "Pages", icon: SearchIcon, items: SMALL_NAV }]

export function VariantTopNav() {
  const [page, setPage] = React.useState("Deployments")
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [jumpOpen, setJumpOpen] = React.useState(false)
  useCommandShortcut(setJumpOpen)

  return (
    <div className="flex min-h-[calc(100dvh-2.25rem)] flex-col">
      <header className="border-border bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          {/* Mobile: pages move into a sheet */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open navigation">
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-border border-b">
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="grid gap-1 p-3">
                {SMALL_NAV.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-current={page === item.label ? "page" : undefined}
                    onClick={() => {
                      setPage(item.label)
                      setMobileOpen(false)
                    }}
                    className={cn(
                      "hover:bg-accent hover:text-accent-foreground flex h-9 items-center gap-2 rounded-md px-3 text-sm transition-colors",
                      page === item.label ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-4" aria-hidden />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && <span className="text-muted-foreground font-mono text-xs">{item.badge}</span>}
                  </button>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <WorkspaceSwitcher />

          <span aria-hidden className="bg-border hidden h-5 w-px md:block" />

          {/* Pages as tabs, active one underlined in brand */}
          <nav aria-label="Main" className="hidden h-full md:block">
            <ul className="flex h-full items-center gap-1">
              {SMALL_NAV.map((item) => {
                const active = page === item.label
                return (
                  <li key={item.label} className="relative flex h-full items-center">
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => setPage(item.label)}
                      className={cn(
                        "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex h-8 items-center gap-1.5 rounded-md px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        active ? "text-foreground font-medium" : "text-muted-foreground",
                      )}
                    >
                      {item.label}
                      {item.badge && (
                        <span className="bg-muted text-muted-foreground rounded px-1 font-mono text-[10px]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                    {active && (
                      <span aria-hidden className="bg-primary absolute inset-x-2 -bottom-px h-0.5 rounded-full" />
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="text-muted-foreground hidden w-48 justify-start lg:inline-flex"
              onClick={() => setJumpOpen(true)}
            >
              <SearchIcon /> Search…
              <Kbd className="ml-auto">⌘K</Kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              aria-label="Search"
              onClick={() => setJumpOpen(true)}
            >
              <SearchIcon />
            </Button>
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <SamplePage page={page} eyebrow="Acme" />
      </main>

      <JumpTo open={jumpOpen} onOpenChange={setJumpOpen} sections={SECTIONS} onSelect={setPage} />
    </div>
  )
}
