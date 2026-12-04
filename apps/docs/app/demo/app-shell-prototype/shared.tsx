"use client"

/**
 * PROTOTYPE — throwaway. Shared fixtures for the app-shell variants.
 *
 * Only the *contents* of the shell are shared here (nav data, the sample page,
 * the account and workspace menus, the command palette). Each variant owns its
 * own layout: that is the thing being compared.
 */

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  PageHeader,
  Skeleton,
  Stat,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@glowitd/ui"
import {
  ActivityIcon,
  BellRingIcon,
  BoxesIcon,
  ChartLineIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FileClockIcon,
  GaugeIcon,
  GlobeIcon,
  HomeIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  type LucideIcon,
  PlugIcon,
  PlusIcon,
  RocketIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  UserIcon,
  UsersIcon,
  VariableIcon,
  ZapIcon,
} from "lucide-react"
import * as React from "react"

// ---------------------------------------------------------------------------
// Navigation data
// ---------------------------------------------------------------------------

export type NavItem = { label: string; icon: LucideIcon; badge?: string }
export type NavSection = { label: string; icon: LucideIcon; items: NavItem[] }

/** A small app: five pages, no grouping needed. */
export const SMALL_NAV: NavItem[] = [
  { label: "Overview", icon: LayoutDashboardIcon },
  { label: "Deployments", icon: RocketIcon, badge: "3" },
  { label: "Projects", icon: BoxesIcon },
  { label: "Domains", icon: GlobeIcon },
  { label: "Settings", icon: SettingsIcon },
]

/** A wide app: ~18 pages in six sections. */
export const WIDE_NAV: NavSection[] = [
  {
    label: "Overview",
    icon: HomeIcon,
    items: [
      { label: "Dashboard", icon: LayoutDashboardIcon },
      { label: "Activity", icon: ActivityIcon },
    ],
  },
  {
    label: "Build",
    icon: RocketIcon,
    items: [
      { label: "Deployments", icon: RocketIcon, badge: "3" },
      { label: "Projects", icon: BoxesIcon },
      { label: "Logs", icon: ScrollTextIcon },
      { label: "Environment variables", icon: VariableIcon },
    ],
  },
  {
    label: "Network",
    icon: GlobeIcon,
    items: [
      { label: "Domains", icon: GlobeIcon },
      { label: "Edge config", icon: ZapIcon },
      { label: "Firewall", icon: ShieldIcon },
    ],
  },
  {
    label: "Observe",
    icon: ChartLineIcon,
    items: [
      { label: "Analytics", icon: ChartLineIcon },
      { label: "Speed insights", icon: GaugeIcon },
      { label: "Alerts", icon: BellRingIcon, badge: "1" },
    ],
  },
  {
    label: "Team",
    icon: UsersIcon,
    items: [
      { label: "Members", icon: UsersIcon },
      { label: "Billing", icon: CreditCardIcon },
      { label: "Audit log", icon: FileClockIcon },
    ],
  },
  {
    label: "Settings",
    icon: SettingsIcon,
    items: [
      { label: "General", icon: SlidersHorizontalIcon },
      { label: "Integrations", icon: PlugIcon },
      { label: "API tokens", icon: KeyRoundIcon },
    ],
  },
]

export function sectionOf(page: string) {
  return WIDE_NAV.find((s) => s.items.some((i) => i.label === page)) ?? WIDE_NAV[0]!
}

// ---------------------------------------------------------------------------
// The page that sits inside every shell
// ---------------------------------------------------------------------------

const DEPLOYMENTS = [
  { ref: "dpl_8f3k2a", project: "checkout-service", branch: "main", age: "2m", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2b", project: "marketing-site", branch: "feat/pricing", age: "4m", status: "Building", tone: "info" },
  { ref: "dpl_8f3k2c", project: "billing-api", branch: "main", age: "9m", status: "Queued", tone: "warning" },
  { ref: "dpl_8f3k2d", project: "search-worker", branch: "fix/index", age: "21m", status: "Failed", tone: "destructive" },
  { ref: "dpl_8f3k2e", project: "checkout-service", branch: "feat/apple-pay", age: "1h", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2f", project: "docs", branch: "main", age: "3h", status: "Ready", tone: "success" },
] as const

/**
 * A realistic list page, so each shell is judged at real density rather than in
 * a vacuum. `Deployments` gets real content; every other page a skeleton.
 */
export function SamplePage({ page, eyebrow }: { page: string; eyebrow: string }) {
  if (page !== "Deployments") {
    return (
      <>
        <PageHeader
          eyebrow={eyebrow}
          title={page}
          description={`Placeholder for the ${page} page. Pick “Deployments” to see a populated list.`}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="mt-6 h-72" />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title="Deployments"
        description="Every build across the workspace, newest first."
        actions={
          <Button size="sm">
            <PlusIcon /> New deployment
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Deployments today" value="1,284" trend={{ direction: "up", value: "+8.2%" }} />
        <Stat label="Building now" value="37" hint="Across four regions" />
        <Stat label="Failures" value="4" trend={{ direction: "down", value: "3 fewer", inverted: true }} />
      </div>
      <div className="border-border mt-6 rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Deployment</TableHead>
              <TableHead>Project</TableHead>
              <TableHead className="hidden sm:table-cell">Branch</TableHead>
              <TableHead className="hidden sm:table-cell">Age</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {DEPLOYMENTS.map((row) => (
              <TableRow key={row.ref}>
                <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                <TableCell>{row.project}</TableCell>
                <TableCell className="text-muted-foreground hidden font-mono text-xs sm:table-cell">
                  {row.branch}
                </TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.age}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={row.tone}>{row.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Workspace switcher and account menu
// ---------------------------------------------------------------------------

const WORKSPACES = [
  { id: "acme", name: "Acme", plan: "Pro" },
  { id: "acme-labs", name: "Acme Labs", plan: "Hobby" },
  { id: "globex", name: "Globex", plan: "Enterprise" },
]

function WorkspaceMark({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold",
        className,
      )}
    >
      {name[0]}
    </span>
  )
}

/**
 * `compact` shows only the mark (collapsed sidebar, icon rail). `side` sets
 * which way the menu opens.
 */
export function WorkspaceSwitcher({
  compact = false,
  side = "bottom",
  className,
}: {
  compact?: boolean
  side?: "bottom" | "right"
  className?: string
}) {
  const [current, setCurrent] = React.useState("acme")
  const ws = WORKSPACES.find((w) => w.id === current)!

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Workspace: ${ws.name}. Switch workspace`}
          className={cn(
            "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
            !compact && "pr-2",
            className,
          )}
        >
          <WorkspaceMark name={ws.name} />
          {!compact && (
            <>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-sm font-semibold">{ws.name}</span>
                <span className="text-muted-foreground truncate text-xs">{ws.plan}</span>
              </span>
              <ChevronsUpDownIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="start" className="w-60">
        <DropdownMenuLabel className="text-muted-foreground text-xs">Workspaces</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current} onValueChange={setCurrent}>
          {WORKSPACES.map((w) => (
            <DropdownMenuRadioItem key={w.id} value={w.id} className="gap-2">
              <WorkspaceMark name={w.name} className="size-5 text-[10px]" />
              <span className="flex-1">{w.name}</span>
              <span className="text-muted-foreground text-xs">{w.plan}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <PlusIcon /> Create workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** `compact` shows only the avatar. */
export function UserMenu({
  compact = true,
  side = "bottom",
  align = "end",
  className,
}: {
  compact?: boolean
  side?: "bottom" | "right" | "top"
  align?: "start" | "end"
  className?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu for Sam Rivera"
          className={cn(
            "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
            className,
          )}
        >
          <Avatar className="size-7">
            <AvatarFallback className="text-xs">SR</AvatarFallback>
          </Avatar>
          {!compact && (
            <>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-sm font-medium">Sam Rivera</span>
                <span className="text-muted-foreground truncate text-xs">sam@acme.dev</span>
              </span>
              <ChevronsUpDownIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} className="w-56">
        <DropdownMenuLabel className="grid leading-tight">
          <span>Sam Rivera</span>
          <span className="text-muted-foreground text-xs font-normal">sam@acme.dev</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <UserIcon /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCardIcon /> Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <SettingsIcon /> Preferences
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// ---------------------------------------------------------------------------
// ⌘K palette — jump to any page
// ---------------------------------------------------------------------------

export function useCommandShortcut(setOpen: React.Dispatch<React.SetStateAction<boolean>>) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [setOpen])
}

export function JumpTo({
  open,
  onOpenChange,
  sections,
  onSelect,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  sections: NavSection[]
  onSelect: (page: string) => void
}) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Jump to" description="Go to any page">
      <CommandInput placeholder="Jump to a page…" />
      <CommandList>
        <CommandEmpty>No pages found.</CommandEmpty>
        {sections.map((s) => (
          <CommandGroup key={s.label} heading={s.label}>
            {s.items.map((item) => (
              <CommandItem
                key={item.label}
                value={`${s.label} ${item.label}`}
                onSelect={() => {
                  onSelect(item.label)
                  onOpenChange(false)
                }}
              >
                <item.icon /> {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  )
}
