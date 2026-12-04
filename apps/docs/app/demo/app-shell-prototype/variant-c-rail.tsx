"use client"

/**
 * PROTOTYPE — throwaway. Variant C: icon rail + contextual section panel.
 *
 * For apps with many sections, each with several pages (25+ pages total).
 * A narrow rail picks the *section*; a second panel lists that section's
 * pages and can be hidden to give content the width. Search is promoted to
 * the centre of the top bar as the main way to move around. Below `md` the
 * rail becomes a bottom tab bar, and a section's pages open in a bottom sheet.
 */

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Kbd,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  ThemeToggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@glowitd/ui"
import { CircleHelpIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import {
  JumpTo,
  type NavSection,
  SamplePage,
  UserMenu,
  WIDE_NAV,
  WorkspaceSwitcher,
  sectionOf,
  useCommandShortcut,
} from "./shared"

function PageList({
  section,
  page,
  onSelect,
}: {
  section: NavSection
  page: string
  onSelect: (page: string) => void
}) {
  return (
    <ul className="grid gap-0.5">
      {section.items.map((item) => {
        const active = page === item.label
        return (
          <li key={item.label}>
            <button
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(item.label)}
              className={cn(
                "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
                active ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground",
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span className="flex-1 truncate text-left">{item.label}</span>
              {item.badge && (
                <span className="bg-muted text-muted-foreground rounded px-1 font-mono text-[10px]">
                  {item.badge}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function VariantRail() {
  const [page, setPage] = React.useState("Deployments")
  // The section being *browsed* in the panel can differ from the current page's.
  const [browsing, setBrowsing] = React.useState(sectionOf("Deployments").label)
  const [panelOpen, setPanelOpen] = React.useState(true)
  const [mobileSection, setMobileSection] = React.useState<string | null>(null)
  const [jumpOpen, setJumpOpen] = React.useState(false)
  useCommandShortcut(setJumpOpen)

  const current = sectionOf(page)
  const browsed = WIDE_NAV.find((s) => s.label === browsing) ?? current

  const goTo = (p: string) => {
    setPage(p)
    setBrowsing(sectionOf(p).label)
  }

  return (
    <div className="flex h-[calc(100dvh-2.25rem)]">
      {/* Rail: sections only */}
      <nav
        aria-label="Sections"
        className="border-sidebar-border bg-sidebar text-sidebar-foreground hidden w-14 shrink-0 flex-col items-center gap-1 border-r py-2 md:flex"
      >
        <WorkspaceSwitcher compact side="right" />
        <span aria-hidden className="bg-sidebar-border my-1 h-px w-6" />
        {WIDE_NAV.map((s) => {
          const isCurrent = current.label === s.label
          const isBrowsed = panelOpen && browsed.label === s.label
          return (
            <Tooltip key={s.label}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={s.label}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    setBrowsing(s.label)
                    setPanelOpen(true)
                  }}
                  className={cn(
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring relative flex size-9 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isBrowsed || isCurrent ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground",
                  )}
                >
                  {isCurrent && (
                    <span aria-hidden className="bg-primary absolute inset-y-2 -left-2.5 w-1 rounded-r-full" />
                  )}
                  <s.icon className="size-4" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{s.label}</TooltipContent>
            </Tooltip>
          )
        })}
        <div className="mt-auto flex flex-col items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Help">
                <CircleHelpIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Help &amp; docs</TooltipContent>
          </Tooltip>
          <UserMenu side="right" align="end" />
        </div>
      </nav>

      {/* Panel: the browsed section's pages */}
      {panelOpen && (
        <aside
          aria-label={`${browsed.label} pages`}
          className="border-border bg-surface hidden w-56 shrink-0 flex-col border-r md:flex"
        >
          <div className="flex h-14 items-center justify-between gap-2 px-3">
            <h2 className="eyebrow text-brand">{browsed.label}</h2>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-xs" aria-label="Hide panel" onClick={() => setPanelOpen(false)}>
                  <PanelLeftCloseIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Hide panel</TooltipContent>
            </Tooltip>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-4">
            <PageList section={browsed} page={page} onSelect={goTo} />
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            {!panelOpen && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="hidden md:inline-flex"
                    aria-label="Show panel"
                    onClick={() => setPanelOpen(true)}
                  >
                    <PanelLeftOpenIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Show panel</TooltipContent>
              </Tooltip>
            )}
            <div className="md:hidden">
              <WorkspaceSwitcher compact />
            </div>
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem className="hidden lg:inline-flex">Acme</BreadcrumbItem>
                <BreadcrumbSeparator className="hidden lg:inline-flex" />
                <BreadcrumbItem className="hidden sm:inline-flex">{current.label}</BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:inline-flex" />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate">{page}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="text-muted-foreground bg-surface-sunken w-10 justify-center sm:w-72 sm:justify-start lg:w-96"
            aria-label="Search or jump to"
            onClick={() => setJumpOpen(true)}
          >
            <SearchIcon />
            <span className="hidden sm:inline">Search or jump to…</span>
            <Kbd className="ml-auto hidden sm:inline-flex">⌘K</Kbd>
          </Button>

          <div className="flex items-center justify-end gap-1">
            <ThemeToggle />
            <div className="md:hidden">
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <SamplePage page={page} eyebrow={current.label} />
          </div>
        </main>
      </div>

      {/* Mobile: sections as a bottom tab bar */}
      <nav
        aria-label="Sections"
        className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-6">
          {WIDE_NAV.map((s) => {
            const isCurrent = current.label === s.label
            return (
              <li key={s.label}>
                <button
                  type="button"
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => setMobileSection(s.label)}
                  className={cn(
                    "flex h-14 w-full flex-col items-center justify-center gap-1 text-[10px] transition-colors",
                    isCurrent ? "text-brand font-medium" : "text-muted-foreground",
                  )}
                >
                  <s.icon className="size-5" aria-hidden />
                  {s.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <Sheet open={mobileSection !== null} onOpenChange={(o) => !o && setMobileSection(null)}>
        <SheetContent side="bottom" className="max-h-[70dvh] p-0">
          <SheetHeader>
            <SheetTitle>{mobileSection}</SheetTitle>
          </SheetHeader>
          <div className="px-3 pb-6">
            {mobileSection && (
              <PageList
                section={WIDE_NAV.find((s) => s.label === mobileSection)!}
                page={page}
                onSelect={(p) => {
                  goTo(p)
                  setMobileSection(null)
                }}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>

      <JumpTo open={jumpOpen} onOpenChange={setJumpOpen} sections={WIDE_NAV} onSelect={goTo} />
    </div>
  )
}
