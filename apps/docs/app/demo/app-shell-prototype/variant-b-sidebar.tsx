"use client"

/**
 * PROTOTYPE — throwaway. Variant B: grouped, collapsible left sidebar.
 *
 * For apps with many pages (~10–25). Workspace switcher at the top, search,
 * labelled groups, account menu pinned to the bottom. Collapses to an icon
 * strip with tooltips (button in the top bar, or ⌘B / Ctrl+B). Below `md` the
 * whole sidebar becomes a left sheet.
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
  SheetTitle,
  ThemeToggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@glowitd/ui"
import { MenuIcon, PanelLeftIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import {
  JumpTo,
  type NavItem,
  SamplePage,
  UserMenu,
  WIDE_NAV,
  WorkspaceSwitcher,
  sectionOf,
  useCommandShortcut,
} from "./shared"

function SidebarItem({
  item,
  active,
  collapsed,
  onSelect,
}: {
  item: NavItem
  active: boolean
  collapsed: boolean
  onSelect: () => void
}) {
  const button = (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={onSelect}
      className={cn(
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring relative flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
        collapsed && "justify-center px-0",
        active ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-muted-foreground",
      )}
    >
      {active && !collapsed && (
        <span aria-hidden className="bg-primary absolute inset-y-1.5 -left-2 w-0.5 rounded-full" />
      )}
      <item.icon className="size-4 shrink-0" aria-hidden />
      {!collapsed && <span className="flex-1 truncate text-left">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="bg-background text-muted-foreground rounded px-1 font-mono text-[10px]">
          {item.badge}
        </span>
      )}
      {collapsed && item.badge && (
        <span aria-hidden className="bg-primary absolute top-1 right-1 size-1.5 rounded-full" />
      )}
    </button>
  )

  if (!collapsed) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}

function SidebarBody({
  page,
  collapsed,
  onSelect,
  onSearch,
}: {
  page: string
  collapsed: boolean
  onSelect: (page: string) => void
  onSearch: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn("p-2", collapsed && "flex justify-center")}>
        <WorkspaceSwitcher compact={collapsed} side={collapsed ? "right" : "bottom"} className={cn(!collapsed && "w-full")} />
      </div>

      <div className={cn("px-2 pb-2", collapsed && "flex justify-center")}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Search" onClick={onSearch}>
                <SearchIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Search ⌘K</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="text-muted-foreground bg-background w-full justify-start"
            onClick={onSearch}
          >
            <SearchIcon /> Search…
            <Kbd className="ml-auto">⌘K</Kbd>
          </Button>
        )}
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-2 pb-4">
        {WIDE_NAV.map((section, i) => (
          <div key={section.label} className="mt-3 first:mt-1">
            {collapsed ? (
              i > 0 && <div aria-hidden className="bg-sidebar-border mx-2 mb-3 h-px" />
            ) : (
              <h2 className="text-muted-foreground mb-1 px-2 text-xs font-medium">{section.label}</h2>
            )}
            <ul className="grid gap-0.5">
              {section.items.map((item) => (
                <li key={item.label}>
                  <SidebarItem
                    item={item}
                    active={page === item.label}
                    collapsed={collapsed}
                    onSelect={() => onSelect(item.label)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("border-sidebar-border border-t p-2", collapsed && "flex justify-center")}>
        <UserMenu compact={collapsed} side={collapsed ? "right" : "top"} align="start" className={cn(!collapsed && "w-full")} />
      </div>
    </div>
  )
}

export function VariantSidebar() {
  const [page, setPage] = React.useState("Deployments")
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [jumpOpen, setJumpOpen] = React.useState(false)
  useCommandShortcut(setJumpOpen)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCollapsed((c) => !c)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const section = sectionOf(page)

  return (
    <div className="flex h-[calc(100dvh-2.25rem)]">
      <aside
        data-collapsed={collapsed}
        className={cn(
          "border-sidebar-border bg-sidebar text-sidebar-foreground hidden shrink-0 border-r transition-[width] duration-200 md:block",
          collapsed ? "w-14" : "w-60",
        )}
      >
        <SidebarBody page={page} collapsed={collapsed} onSelect={setPage} onSearch={() => setJumpOpen(true)} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="bg-sidebar text-sidebar-foreground w-72 p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody
            page={page}
            collapsed={false}
            onSelect={(p) => {
              setPage(p)
              setMobileOpen(false)
            }}
            onSearch={() => {
              setMobileOpen(false)
              setJumpOpen(true)
            }}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="hidden md:inline-flex"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-pressed={collapsed}
                onClick={() => setCollapsed((c) => !c)}
              >
                <PanelLeftIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle sidebar ⌘B</TooltipContent>
          </Tooltip>
          <span aria-hidden className="bg-border h-5 w-px" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">{section.label}</BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem>
                <BreadcrumbPage>{page}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <SamplePage page={page} eyebrow={section.label} />
          </div>
        </main>
      </div>

      <JumpTo open={jumpOpen} onOpenChange={setJumpOpen} sections={WIDE_NAV} onSelect={setPage} />
    </div>
  )
}
