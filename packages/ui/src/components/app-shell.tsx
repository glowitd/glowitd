"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { MenuIcon, PanelLeftCloseIcon, PanelLeftIcon, PanelLeftOpenIcon, SearchIcon } from "lucide-react"

import { cn } from "../lib/utils"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb"
import { bannerSeverity } from "./banner"
import { Button } from "./button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command"
import { Kbd } from "./kbd"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** One page in the app's navigation. */
export type AppNavItem = {
  label: string
  href: string
  /**
   * An icon *element*, such as `<RocketIcon />`. An element rather than the
   * component itself, so a Server Component layout can pass it.
   */
  icon?: React.ReactNode
  /** A count or short tag after the label, such as `"3"` or `"New"`. */
  badge?: React.ReactNode
  /** Force the active state. By default the item matching the URL is active. */
  active?: boolean
}

/** A labelled group of pages. In the `rail` layout each group is one rail button. */
export type AppNavGroup = {
  label: string
  /** The group's rail button icon. Only the `rail` layout shows it. */
  icon?: React.ReactNode
  items: AppNavItem[]
}

/**
 * - `topnav`: one bar across the top, pages as tabs. For apps with up to about seven pages.
 * - `sidebar`: a grouped left sidebar that collapses to icons. For about 10 to 25 pages.
 * - `rail`: an icon rail of groups beside a panel of the group's pages. For more than that.
 */
export type AppShellLayout = "topnav" | "sidebar" | "rail"

/** Where a slot (`brand`, `user`) is being drawn, so it can size itself. */
export type AppShellPlacement = "topbar" | "sidebar" | "rail" | "sheet"

export type AppShellProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Which frame to draw. Default `"sidebar"`. */
  layout?: AppShellLayout
  /** The pages: a flat list of items, groups of items, or a mix. */
  nav: (AppNavItem | AppNavGroup)[]
  /** Top-left: a `WorkspaceSwitcher`, or your logo in a link to `/`. */
  brand?: React.ReactNode
  /** The account menu, usually a `UserMenu`. */
  user?: React.ReactNode
  /** Top bar, right-hand side: the theme toggle, notifications, a help link. */
  actions?: React.ReactNode
  /**
   * Add a "Jump to" palette over the nav, opened with ⌘K / Ctrl+K and a search
   * button. Pass a string to change the input's placeholder. Default `false`.
   */
  search?: boolean | string
  /**
   * Sidebar: icons only. Rail: the page panel hidden. Controlled; pair with
   * `onCollapsedChange`. ⌘B / Ctrl+B toggles it. `topnav` ignores it.
   */
  collapsed?: boolean
  /** The initial collapsed state when uncontrolled. Default `false`. */
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Let the page use the full width, with no max width or padding. Default `false`. */
  fluid?: boolean
  /** Accessible name for the main navigation. Default `"Main"`. */
  navLabel?: string
  /**
   * One `Banner`, or an array of them, drawn full width above the top bar.
   * Several stack with the most severe `variant` first. The banners scroll
   * away with the page; the top bar stays sticky.
   */
  banner?: React.ReactNode
  children?: React.ReactNode
}

// ---------------------------------------------------------------------------
// Context: lets slot components size themselves to where they are drawn
// ---------------------------------------------------------------------------

type AppShellContextValue = {
  layout: AppShellLayout
  placement: AppShellPlacement
  /** Draw icon-only: the collapsed sidebar and the rail. */
  compact: boolean
}

const AppShellContext = React.createContext<AppShellContextValue | null>(null)

/**
 * Where the calling component sits inside an `AppShell`, or `null` outside one.
 * `WorkspaceSwitcher` and `UserMenu` use it to switch between a full row and an
 * icon, and to open their menus away from the edge of the screen.
 */
function useAppShell() {
  return React.useContext(AppShellContext)
}

function Slot({
  layout,
  placement,
  compact = false,
  children,
}: AppShellContextValue & { children: React.ReactNode }) {
  const value = React.useMemo(() => ({ layout, placement, compact }), [layout, placement, compact])
  return <AppShellContext.Provider value={value}>{children}</AppShellContext.Provider>
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Group = { label?: string; icon?: React.ReactNode; items: AppNavItem[] }

/** Consecutive loose items become one unlabelled group. */
function toGroups(nav: (AppNavItem | AppNavGroup)[]): Group[] {
  const groups: Group[] = []
  for (const entry of nav) {
    if ("items" in entry) {
      groups.push(entry)
      continue
    }
    const last = groups[groups.length - 1]
    if (last && last.label === undefined) last.items.push(entry)
    else groups.push({ items: [entry] })
  }
  return groups
}

const pathOf = (href: string) => href.split(/[?#]/)[0] || "/"

/**
 * The href of the active item: one marked `active`, otherwise the longest href
 * the current path equals or sits under. `/` only ever matches itself.
 */
function findActive(groups: Group[], pathname: string): string | undefined {
  const items = groups.flatMap((g) => g.items)
  const forced = items.find((i) => i.active)
  if (forced) return forced.href
  let best: AppNavItem | undefined
  for (const item of items) {
    const path = pathOf(item.href)
    const hit = pathname === path || (path !== "/" && pathname.startsWith(path.replace(/\/$/, "") + "/"))
    if (hit && (!best || path.length > pathOf(best.href).length)) best = item
  }
  return best?.href
}

function isEditable(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']")
}

/** ⌘/Ctrl + `key`, ignored while typing. */
function useModShortcut(key: string, onPress: () => void, enabled = true) {
  const handler = React.useRef(onPress)
  handler.current = onPress
  React.useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== key || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      if (key !== "k" && isEditable(e.target)) return
      e.preventDefault()
      handler.current()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [key, enabled])
}

const focusRing = "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none"

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

function ItemBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-muted text-muted-foreground ml-auto shrink-0 rounded px-1.5 font-mono text-[10px] leading-4">
      {children}
    </span>
  )
}

/** A page link in a vertical list: sidebar, rail panel and the mobile sheets. */
function NavRow({
  item,
  active,
  compact = false,
  tone = "sidebar",
  onNavigate,
}: {
  item: AppNavItem
  active: boolean
  compact?: boolean
  tone?: "sidebar" | "surface"
  onNavigate?: () => void
}) {
  const link = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={compact ? item.label : undefined}
      onClick={onNavigate}
      data-active={active || undefined}
      className={cn(
        "relative flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors [&_svg]:size-4 [&_svg]:shrink-0",
        tone === "sidebar"
          ? "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-2 focus-visible:outline-none"
          : cn("hover:bg-accent hover:text-accent-foreground", focusRing),
        active
          ? tone === "sidebar"
            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
            : "bg-accent text-accent-foreground font-medium"
          : "text-muted-foreground",
        compact && "justify-center px-0"
      )}
    >
      {active && !compact ? (
        <span aria-hidden className="bg-primary absolute inset-y-1.5 -left-2 w-0.5 rounded-full" />
      ) : null}
      {item.icon}
      {compact ? null : <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      {item.badge != null && !compact ? <ItemBadge>{item.badge}</ItemBadge> : null}
      {item.badge != null && compact ? (
        <span aria-hidden className="bg-primary absolute top-1 right-1 size-1.5 rounded-full" />
      ) : null}
    </Link>
  )

  if (!compact) return link
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}

/** Every group as a labelled list. Labels hide, and dividers stand in, when compact. */
function GroupedNav({
  groups,
  activeHref,
  compact = false,
  label,
  onNavigate,
  className,
}: {
  groups: Group[]
  activeHref?: string
  compact?: boolean
  label: string
  onNavigate?: () => void
  className?: string
}) {
  const id = React.useId()
  return (
    <nav aria-label={label} className={className}>
      {groups.map((group, i) => {
        const headingId = `${id}-${i}`
        return (
          <div key={group.label ?? i} className="mt-4 first:mt-0">
            {group.label ? (
              <div
                id={headingId}
                className={cn("text-muted-foreground mb-1 px-2 text-xs font-medium", compact && "sr-only")}
              >
                {group.label}
              </div>
            ) : null}
            {compact && i > 0 ? <div aria-hidden className="bg-sidebar-border mx-2 mb-4 h-px" /> : null}
            <ul className="grid gap-0.5" aria-labelledby={group.label ? headingId : undefined}>
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavRow
                    item={item}
                    active={item.href === activeHref}
                    compact={compact}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

function SearchButton({
  variant,
  onClick,
}: {
  variant: "field" | "icon" | "wide"
  onClick: () => void
}) {
  if (variant === "icon") {
    return (
      <Button variant="ghost" size="icon-sm" aria-label="Search" onClick={onClick}>
        <SearchIcon />
      </Button>
    )
  }
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className={cn(
        "text-muted-foreground justify-start font-normal",
        variant === "wide" ? "w-full" : "w-56"
      )}
    >
      <SearchIcon /> Search…
      <Kbd className="ml-auto">⌘K</Kbd>
    </Button>
  )
}

function JumpTo({
  open,
  onOpenChange,
  groups,
  placeholder,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: Group[]
  placeholder: string
}) {
  const router = useRouter()
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Jump to" description="Go to any page">
      <CommandInput placeholder={placeholder} />
      <CommandList>
        <CommandEmpty>No pages found.</CommandEmpty>
        {groups.map((group, i) => (
          <CommandGroup key={group.label ?? i} heading={group.label}>
            {group.items.map((item) => (
              <CommandItem
                key={item.href}
                value={`${group.label ?? ""} ${item.label} ${item.href}`}
                onSelect={() => {
                  onOpenChange(false)
                  router.push(item.href)
                }}
              >
                {item.icon}
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  )
}

function PageTrail({ group, item }: { group?: Group; item?: AppNavItem }) {
  if (!item) return null
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {group?.label ? (
          <>
            <BreadcrumbItem className="hidden sm:inline-flex">{group.label}</BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
          </>
        ) : null}
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="truncate">{item.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function Main({ id, fluid, className, children }: { id: string; fluid: boolean; className?: string; children: React.ReactNode }) {
  return (
    <main id={id} tabIndex={-1} className={cn("min-w-0 flex-1 outline-none", className)}>
      {fluid ? children : <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</div>}
    </main>
  )
}

/**
 * The `banner` slot's children, most severe `variant` first. A fragment is
 * opened, so `<>{a}{b}</>` sorts like `[a, b]`; the sort is stable.
 */
function sortBanners(banner: React.ReactNode): React.ReactNode[] {
  let nodes = React.Children.toArray(banner)
  if (nodes.length === 1 && React.isValidElement(nodes[0]) && nodes[0].type === React.Fragment) {
    nodes = React.Children.toArray((nodes[0].props as { children?: React.ReactNode }).children)
  }
  return nodes
    .map((node, index) => ({ node, index, rank: bannerSeverity(node) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ node }) => node)
}

/**
 * Keeps `--app-shell-banner-offset` on the shell at the height of the banners
 * still on screen. The sticky sidebar and rail subtract it from the viewport
 * height, so their foot (the user menu) is never pushed below the fold while
 * a banner shows. It changes only while a banner is in view, so scrolling the
 * rest of the page writes nothing.
 */
function useBannerOffset(
  rootRef: React.RefObject<HTMLDivElement | null>,
  bannersRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean
) {
  React.useLayoutEffect(() => {
    const root = rootRef.current
    const banners = bannersRef.current
    if (!enabled || !root || !banners) return
    let frame = 0
    let offset = -1
    const apply = () => {
      frame = 0
      const next = Math.max(0, Math.round(banners.getBoundingClientRect().bottom))
      if (next === offset) return
      offset = next
      root.style.setProperty("--app-shell-banner-offset", `${next}px`)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(banners)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      observer.disconnect()
      root.style.removeProperty("--app-shell-banner-offset")
    }
  }, [rootRef, bannersRef, enabled])
}

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
  }
}

const topBar = "border-border bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30 border-b backdrop-blur"

// ---------------------------------------------------------------------------
// AppShell
// ---------------------------------------------------------------------------

/**
 * The frame every signed-in screen sits in: navigation, workspace, account
 * menu and a content region, in one of three layouts. Put it in the layout
 * that wraps your app's routes, and start each page inside it with
 * `PageHeader`.
 *
 * ```tsx
 * // app/(app)/layout.tsx — a Server Component
 * <AppShell
 *   layout="sidebar"
 *   brand={<WorkspaceSwitcher workspaces={workspaces} value="acme" />}
 *   user={<UserMenu name="Sam Rivera" email="sam@acme.dev" />}
 *   actions={<ThemeToggle />}
 *   search
 *   nav={[
 *     { label: "Build", items: [
 *       { label: "Deployments", href: "/deployments", icon: <RocketIcon />, badge: "3" },
 *       { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
 *     ] },
 *   ]}
 * >
 *   {children}
 * </AppShell>
 * ```
 *
 * Links are `next/link`, and the item whose `href` the URL equals or sits
 * under is marked active, so there is no state to wire. Below `md` the
 * `topnav` and `sidebar` layouts move into a sheet, and `rail` becomes a
 * bottom tab bar.
 *
 * The shell sets `--app-shell-top-bar-height` to its sticky top bar's height,
 * so content that sticks below the bar, such as `DataTable`'s header, reads
 * it rather than hard-coding the height.
 *
 * `banner` takes a `Banner`, or an array of them, and draws them full width
 * above the top bar, most severe first. They scroll away with the page while
 * the top bar stays sticky:
 *
 * ```tsx
 * <AppShell nav={nav} banner={<Banner variant="info">Maintenance tonight at 22:00 UTC.</Banner>}>
 *   {children}
 * </AppShell>
 * ```
 */
function AppShell({
  layout = "sidebar",
  nav,
  brand,
  user,
  actions,
  search = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  fluid = false,
  navLabel = "Main",
  banner,
  className,
  children,
  ref,
  ...props
}: AppShellProps) {
  const pathname = usePathname() ?? "/"
  const groups = React.useMemo(() => toGroups(nav), [nav])
  const activeHref = findActive(groups, pathname)
  const activeGroup = groups.find((g) => g.items.some((i) => i.href === activeHref))
  const activeItem = activeGroup?.items.find((i) => i.href === activeHref)

  const [uncontrolled, setUncontrolled] = React.useState(defaultCollapsed)
  const collapsed = collapsedProp ?? uncontrolled
  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setUncontrolled(next)
      onCollapsedChange?.(next)
    },
    [collapsedProp, onCollapsedChange]
  )

  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const mainId = React.useId()

  const banners = React.useMemo(() => sortBanners(banner), [banner])
  const rootRef = React.useRef<HTMLDivElement>(null)
  const setRootRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref])
  const bannersRef = React.useRef<HTMLDivElement>(null)
  useBannerOffset(rootRef, bannersRef, banners.length > 0)

  // A navigation closes the mobile menu.
  React.useEffect(() => setMobileOpen(false), [pathname])

  useModShortcut("k", () => setSearchOpen((o) => !o), Boolean(search))
  useModShortcut("b", () => setCollapsed(!collapsed), layout !== "topnav")

  const shared = {
    groups,
    activeHref,
    activeGroup,
    activeItem,
    brand,
    user,
    actions,
    search: Boolean(search),
    openSearch: () => setSearchOpen(true),
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen,
    navLabel,
    mainId,
    fluid,
    children,
  }

  return (
    <div
      data-slot="app-shell"
      data-layout={layout}
      data-collapsed={layout === "topnav" ? undefined : collapsed}
      className={cn(
        "bg-background text-foreground min-h-dvh",
        // The sticky top bar's height, for content that sticks below it, such
        // as DataTable's header. The topnav bar adds its 1 px border to h-14.
        "[--app-shell-top-bar-height:3.5rem] data-[layout=topnav]:[--app-shell-top-bar-height:calc(3.5rem_+_1px)]",
        // The sidebar and rail panels' height: the viewport, less the part of
        // the banners still on screen, which useBannerOffset keeps in
        // --app-shell-banner-offset as the page scrolls.
        "[--app-shell-panel-height:calc(100dvh_-_var(--app-shell-banner-offset,0px))]",
        className
      )}
      {...props}
      ref={setRootRef}
    >
      <a
        href={`#${mainId}`}
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      {banners.length > 0 ? (
        <div ref={bannersRef} data-slot="app-shell-banners">
          {banners}
        </div>
      ) : null}
      {layout === "topnav" ? <TopNavLayout {...shared} /> : null}
      {layout === "sidebar" ? <SidebarLayout {...shared} /> : null}
      {layout === "rail" ? <RailLayout {...shared} /> : null}
      {search ? (
        <JumpTo
          open={searchOpen}
          onOpenChange={setSearchOpen}
          groups={groups}
          placeholder={typeof search === "string" ? search : "Jump to a page…"}
        />
      ) : null}
    </div>
  )
}

type LayoutProps = {
  groups: Group[]
  activeHref?: string
  activeGroup?: Group
  activeItem?: AppNavItem
  brand?: React.ReactNode
  user?: React.ReactNode
  actions?: React.ReactNode
  search: boolean
  openSearch: () => void
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  navLabel: string
  mainId: string
  fluid: boolean
  children?: React.ReactNode
}

function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open navigation" onClick={onClick}>
      <MenuIcon />
    </Button>
  )
}

/** The left sheet `topnav` and `sidebar` use below `md`. */
function MobileSheet({
  layout,
  open,
  onOpenChange,
  groups,
  activeHref,
  brand,
  user,
  search,
  openSearch,
  navLabel,
}: Pick<LayoutProps, "groups" | "activeHref" | "brand" | "user" | "search" | "openSearch" | "navLabel"> & {
  layout: AppShellLayout
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="bg-sidebar text-sidebar-foreground w-72 gap-0 p-0 md:hidden"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <Slot layout={layout} placement="sheet" compact={false}>
          {brand ? <div className="p-2 [&>*]:w-full">{brand}</div> : null}
          {search ? (
            <div className="px-2 pb-2">
              <SearchButton
                variant="wide"
                onClick={() => {
                  onOpenChange(false)
                  openSearch()
                }}
              />
            </div>
          ) : null}
          <GroupedNav
            groups={groups}
            activeHref={activeHref}
            label={navLabel}
            onNavigate={() => onOpenChange(false)}
            className="flex-1 overflow-y-auto px-2 py-2"
          />
          {user ? <div className="border-sidebar-border border-t p-2 [&>*]:w-full">{user}</div> : null}
        </Slot>
      </SheetContent>
    </Sheet>
  )
}

// --- topnav ---------------------------------------------------------------

function TopNavLayout(p: LayoutProps) {
  const items = p.groups.flatMap((g) => g.items)
  return (
    <div className="flex min-h-dvh flex-col">
      <header className={topBar}>
        <div className={cn("flex h-14 items-center gap-3 px-4 sm:px-6", !p.fluid && "mx-auto w-full max-w-6xl")}>
          <MobileMenuButton onClick={() => p.setMobileOpen(true)} />
          <Slot layout="topnav" placement="topbar" compact={false}>
            {p.brand ? <div className="flex shrink-0 items-center">{p.brand}</div> : null}
          </Slot>
          {p.brand && items.length ? <span aria-hidden className="bg-border hidden h-5 w-px md:block" /> : null}
          <nav aria-label={p.navLabel} className="hidden h-full min-w-0 md:block">
            <ul className="flex h-full items-center gap-1">
              {items.map((item) => {
                const active = item.href === p.activeHref
                return (
                  <li key={item.href} className="relative flex h-full items-center">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "hover:bg-accent hover:text-accent-foreground flex h-8 items-center gap-1.5 rounded-md px-3 text-sm whitespace-nowrap transition-colors",
                        focusRing,
                        active ? "text-foreground font-medium" : "text-muted-foreground"
                      )}
                    >
                      {item.label}
                      {item.badge != null ? <ItemBadge>{item.badge}</ItemBadge> : null}
                    </Link>
                    {active ? (
                      <span aria-hidden className="bg-primary absolute inset-x-2 -bottom-px h-0.5 rounded-full" />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {p.search ? (
              <>
                <div className="hidden lg:block">
                  <SearchButton variant="field" onClick={p.openSearch} />
                </div>
                <div className="lg:hidden">
                  <SearchButton variant="icon" onClick={p.openSearch} />
                </div>
              </>
            ) : null}
            {p.actions}
            <Slot layout="topnav" placement="topbar" compact>
              {p.user}
            </Slot>
          </div>
        </div>
      </header>
      <MobileSheet
        layout="topnav"
        open={p.mobileOpen}
        onOpenChange={p.setMobileOpen}
        groups={p.groups}
        activeHref={p.activeHref}
        brand={p.brand}
        user={undefined}
        search={false}
        openSearch={p.openSearch}
        navLabel={p.navLabel}
      />
      <Main id={p.mainId} fluid={p.fluid}>
        {p.children}
      </Main>
    </div>
  )
}

// --- sidebar --------------------------------------------------------------

function SidebarLayout(p: LayoutProps) {
  const compact = p.collapsed
  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          "border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 hidden h-(--app-shell-panel-height) shrink-0 flex-col border-r transition-[width] duration-200 md:flex",
          compact ? "w-14" : "w-60"
        )}
      >
        <Slot layout="sidebar" placement="sidebar" compact={compact}>
          {p.brand ? (
            <div className={cn("p-2", compact ? "flex justify-center" : "[&>*]:w-full")}>{p.brand}</div>
          ) : null}
        </Slot>
        {p.search ? (
          <div className={cn("px-2 pb-2", compact && "flex justify-center")}>
            {compact ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <SearchButton variant="icon" onClick={p.openSearch} />
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right">Search ⌘K</TooltipContent>
              </Tooltip>
            ) : (
              <SearchButton variant="wide" onClick={p.openSearch} />
            )}
          </div>
        ) : null}
        <GroupedNav
          groups={p.groups}
          activeHref={p.activeHref}
          compact={compact}
          label={p.navLabel}
          className="flex-1 overflow-y-auto px-2 py-2"
        />
        {p.user ? (
          <div className={cn("border-sidebar-border border-t p-2", compact ? "flex justify-center" : "[&>*]:w-full")}>
            <Slot layout="sidebar" placement="sidebar" compact={compact}>
              {p.user}
            </Slot>
          </div>
        ) : null}
      </aside>

      <MobileSheet
        layout="sidebar"
        open={p.mobileOpen}
        onOpenChange={p.setMobileOpen}
        groups={p.groups}
        activeHref={p.activeHref}
        brand={p.brand}
        user={p.user}
        search={p.search}
        openSearch={p.openSearch}
        navLabel={p.navLabel}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={cn(topBar, "flex h-14 items-center gap-2 px-4")}>
          <MobileMenuButton onClick={() => p.setMobileOpen(true)} />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="hidden md:inline-flex"
                aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!compact}
                onClick={() => p.setCollapsed(!compact)}
              >
                <PanelLeftIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle sidebar ⌘B</TooltipContent>
          </Tooltip>
          <span aria-hidden className="bg-border h-5 w-px" />
          <PageTrail group={p.activeGroup} item={p.activeItem} />
          <div className="ml-auto flex items-center gap-1">{p.actions}</div>
        </header>
        <Main id={p.mainId} fluid={p.fluid}>
          {p.children}
        </Main>
      </div>
    </div>
  )
}

// --- rail -----------------------------------------------------------------

function GroupMark({ group }: { group: Group }) {
  if (group.icon) return <>{group.icon}</>
  return (
    <span aria-hidden className="font-mono text-xs font-semibold">
      {(group.label ?? group.items[0]?.label ?? "?").slice(0, 1)}
    </span>
  )
}

function RailLayout(p: LayoutProps) {
  const panelOpen = !p.collapsed
  // The group shown in the panel. Follows the URL, and a rail click changes it.
  const [browsing, setBrowsing] = React.useState(p.activeGroup)
  React.useEffect(() => setBrowsing(p.activeGroup), [p.activeGroup])
  const browsed = browsing ?? p.activeGroup ?? p.groups[0]
  const [mobileGroup, setMobileGroup] = React.useState<Group | null>(null)
  React.useEffect(() => setMobileGroup(null), [p.activeHref])

  const groupKey = (g: Group, i: number) => g.label ?? `group-${i}`

  return (
    <div className="flex min-h-dvh">
      {/* Rail: one button per group */}
      <div className="border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 hidden h-(--app-shell-panel-height) w-14 shrink-0 flex-col items-center gap-1 border-r py-2 md:flex">
        <Slot layout="rail" placement="rail" compact>
          {p.brand}
        </Slot>
        <span aria-hidden className="bg-sidebar-border my-1 h-px w-6" />
        <nav aria-label={p.navLabel}>
          <ul className="flex flex-col items-center gap-1">
            {p.groups.map((group, i) => {
              const isCurrent = group === p.activeGroup
              const isShown = panelOpen && group === browsed
              const label = group.label ?? group.items[0]?.label ?? ""
              const single = group.items.length === 1 ? group.items[0] : undefined
              const className = cn(
                "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring relative flex size-9 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none [&_svg]:size-4",
                isCurrent || isShown ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground"
              )
              const marker = isCurrent ? (
                <span aria-hidden className="bg-primary absolute inset-y-2 -left-2.5 w-1 rounded-r-full" />
              ) : null
              return (
                <li key={groupKey(group, i)}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      {single ? (
                        <Link
                          href={single.href}
                          aria-label={label}
                          aria-current={isCurrent ? "page" : undefined}
                          className={className}
                        >
                          {marker}
                          <GroupMark group={group} />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          aria-label={label}
                          aria-current={isCurrent ? "true" : undefined}
                          aria-pressed={isShown}
                          onClick={() => {
                            setBrowsing(group)
                            p.setCollapsed(false)
                          }}
                          className={className}
                        >
                          {marker}
                          <GroupMark group={group} />
                        </button>
                      )}
                    </TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                  </Tooltip>
                </li>
              )
            })}
          </ul>
        </nav>
        {p.user ? (
          <div className="mt-auto">
            <Slot layout="rail" placement="rail" compact>
              {p.user}
            </Slot>
          </div>
        ) : null}
      </div>

      {/* Panel: the browsed group's pages */}
      {panelOpen && browsed && browsed.items.length > 1 ? (
        <aside
          aria-label={browsed.label ? `${browsed.label} pages` : "Pages"}
          className="border-border bg-surface sticky top-0 hidden h-(--app-shell-panel-height) w-56 shrink-0 flex-col border-r md:flex"
        >
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-3">
            <span className="eyebrow text-brand truncate">{browsed.label}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Hide panel"
                  aria-expanded
                  onClick={() => p.setCollapsed(true)}
                >
                  <PanelLeftCloseIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Hide panel ⌘B</TooltipContent>
            </Tooltip>
          </div>
          <ul className="grid flex-1 content-start gap-0.5 overflow-y-auto px-2 pb-4">
            {browsed.items.map((item) => (
              <li key={item.href}>
                <NavRow item={item} active={item.href === p.activeHref} tone="surface" />
              </li>
            ))}
          </ul>
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={cn(topBar, "flex h-14 items-center gap-2 px-4")}>
          {!panelOpen ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="hidden md:inline-flex"
                  aria-label="Show panel"
                  aria-expanded={false}
                  onClick={() => p.setCollapsed(false)}
                >
                  <PanelLeftOpenIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Show panel ⌘B</TooltipContent>
            </Tooltip>
          ) : null}
          <div className="md:hidden">
            <Slot layout="rail" placement="topbar" compact>
              {p.brand}
            </Slot>
          </div>
          <PageTrail group={p.activeGroup} item={p.activeItem} />
          <div className="ml-auto flex items-center gap-1">
            {p.search ? (
              <>
                <div className="hidden lg:block">
                  <SearchButton variant="field" onClick={p.openSearch} />
                </div>
                <div className="lg:hidden">
                  <SearchButton variant="icon" onClick={p.openSearch} />
                </div>
              </>
            ) : null}
            {p.actions}
            <div className="md:hidden">
              <Slot layout="rail" placement="topbar" compact>
                {p.user}
              </Slot>
            </div>
          </div>
        </header>
        <Main id={p.mainId} fluid={p.fluid} className="pb-16 md:pb-0">
          {p.children}
        </Main>
      </div>

      {/* Below md: groups as a bottom tab bar */}
      <nav
        aria-label={p.navLabel}
        className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur md:hidden"
      >
        <ul className="flex">
          {p.groups.map((group, i) => {
            const isCurrent = group === p.activeGroup
            const label = group.label ?? group.items[0]?.label ?? ""
            const single = group.items.length === 1 ? group.items[0] : undefined
            const className = cn(
              "flex h-14 w-full flex-col items-center justify-center gap-1 text-[10px] transition-colors [&_svg]:size-5",
              focusRing,
              isCurrent ? "text-brand font-medium" : "text-muted-foreground"
            )
            const body = (
              <>
                <GroupMark group={group} />
                <span className="max-w-full truncate px-0.5">{label}</span>
              </>
            )
            return (
              <li key={groupKey(group, i)} className="min-w-0 flex-1">
                {single ? (
                  <Link href={single.href} aria-current={isCurrent ? "page" : undefined} className={className}>
                    {body}
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => setMobileGroup(group)}
                    className={className}
                  >
                    {body}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <Sheet open={mobileGroup !== null} onOpenChange={(open) => !open && setMobileGroup(null)}>
        <SheetContent side="bottom" className="max-h-[70dvh] gap-0 p-0 md:hidden">
          <SheetHeader>
            <SheetTitle>{mobileGroup?.label}</SheetTitle>
          </SheetHeader>
          <ul className="grid gap-0.5 overflow-y-auto px-3 pb-6">
            {mobileGroup?.items.map((item) => (
              <li key={item.href}>
                <NavRow
                  item={item}
                  active={item.href === p.activeHref}
                  tone="surface"
                  onNavigate={() => setMobileGroup(null)}
                />
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export { AppShell, useAppShell }
