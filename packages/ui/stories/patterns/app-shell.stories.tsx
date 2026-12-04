import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import {
  ActivityIcon,
  BellRingIcon,
  BoxesIcon,
  ChartLineIcon,
  CreditCardIcon,
  GlobeIcon,
  HomeIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PlusIcon,
  RocketIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell, type AppNavGroup, type AppNavItem, type AppShellProps } from "../../src/components/app-shell"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { DropdownMenuItem, DropdownMenuSeparator } from "../../src/components/dropdown-menu"
import { PageHeader } from "../../src/components/page-header"
import { Stat } from "../../src/components/stat"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/table"
import { UserMenu } from "../../src/components/user-menu"
import { WorkspaceSwitcher } from "../../src/components/workspace-switcher"
import { ThemeToggle } from "../../src/theme/theme-toggle"

const meta: Meta<typeof AppShell> = {
  title: "Patterns/App shell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj<typeof AppShell>

// --- fixtures -----------------------------------------------------------

/** A small app: five pages, for `topnav`. */
const SMALL_NAV: AppNavItem[] = [
  { label: "Overview", href: "/", icon: <LayoutDashboardIcon /> },
  { label: "Deployments", href: "/deployments", icon: <RocketIcon />, badge: "3" },
  { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
  { label: "Domains", href: "/domains", icon: <GlobeIcon /> },
  { label: "Settings", href: "/settings", icon: <SettingsIcon /> },
]

/** A wide app: fifteen pages in five groups, for `sidebar` and `rail`. */
const WIDE_NAV: AppNavGroup[] = [
  {
    label: "Overview",
    icon: <HomeIcon />,
    items: [
      { label: "Dashboard", href: "/", icon: <LayoutDashboardIcon /> },
      { label: "Activity", href: "/activity", icon: <ActivityIcon /> },
    ],
  },
  {
    label: "Build",
    icon: <RocketIcon />,
    items: [
      { label: "Deployments", href: "/deployments", icon: <RocketIcon />, badge: "3" },
      { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
      { label: "Logs", href: "/logs", icon: <ScrollTextIcon /> },
    ],
  },
  {
    label: "Network",
    icon: <GlobeIcon />,
    items: [
      { label: "Domains", href: "/domains", icon: <GlobeIcon /> },
      { label: "Firewall", href: "/firewall", icon: <ShieldIcon /> },
    ],
  },
  {
    label: "Observe",
    icon: <ChartLineIcon />,
    items: [
      { label: "Analytics", href: "/analytics", icon: <ChartLineIcon /> },
      { label: "Alerts", href: "/alerts", icon: <BellRingIcon />, badge: "1" },
    ],
  },
  {
    label: "Team",
    icon: <UsersIcon />,
    items: [
      { label: "Members", href: "/members", icon: <UsersIcon /> },
      { label: "Billing", href: "/billing", icon: <CreditCardIcon /> },
      { label: "API tokens", href: "/tokens", icon: <KeyRoundIcon /> },
    ],
  },
]

const brand = (
  <WorkspaceSwitcher
    value="acme"
    workspaces={[
      { id: "acme", name: "Acme", description: "Pro" },
      { id: "acme-labs", name: "Acme Labs", description: "Hobby" },
      { id: "globex", name: "Globex", description: "Enterprise" },
    ]}
    footer={
      <DropdownMenuItem>
        <PlusIcon /> Create workspace
      </DropdownMenuItem>
    }
  />
)

const user = (
  <UserMenu name="Sam Rivera" email="sam@acme.dev">
    <DropdownMenuItem>
      <UserIcon /> Profile
    </DropdownMenuItem>
    <DropdownMenuItem>
      <SettingsIcon /> Preferences
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem>
      <LogOutIcon /> Sign out
    </DropdownMenuItem>
  </UserMenu>
)

const ROWS = [
  { ref: "dpl_8f3k2a", project: "checkout-service", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2b", project: "marketing-site", status: "Building", tone: "info" },
  { ref: "dpl_8f3k2c", project: "billing-api", status: "Queued", tone: "warning" },
  { ref: "dpl_8f3k2d", project: "search-worker", status: "Failed", tone: "destructive" },
] as const

function DeploymentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Build"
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
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.ref}>
                <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                <TableCell>{row.project}</TableCell>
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

/** Every story opens on /deployments, so the active state is visible. */
function Shell(props: Omit<AppShellProps, "children">) {
  React.useState(() => setMockPathname("/deployments"))
  return (
    <AppShell brand={brand} user={user} actions={<ThemeToggle />} {...props}>
      <DeploymentsPage />
    </AppShell>
  )
}

// --- stories ------------------------------------------------------------

/** `layout="topnav"`: pages as tabs across one bar. For up to about seven pages. */
export const TopNav: Story = {
  render: () => <Shell layout="topnav" nav={SMALL_NAV} search />,
}

/** `layout="sidebar"`: labelled groups down the left. For about 10 to 25 pages. */
export const Sidebar: Story = {
  render: () => <Shell layout="sidebar" nav={WIDE_NAV} search />,
}

/** The sidebar collapsed to icons, with tooltips. ⌘B / Ctrl+B toggles it. */
export const SidebarCollapsed: Story = {
  render: () => <Shell layout="sidebar" nav={WIDE_NAV} defaultCollapsed />,
}

/** `layout="rail"`: one rail button per group, the group's pages in a panel. */
export const Rail: Story = {
  render: () => <Shell layout="rail" nav={WIDE_NAV} search />,
}

/** The rail with its panel hidden, giving the page the width. */
export const RailCollapsed: Story = {
  render: () => <Shell layout="rail" nav={WIDE_NAV} defaultCollapsed />,
}

/** Below `md`: a sheet for `topnav` and `sidebar`, a bottom tab bar for `rail`. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <Shell layout="rail" nav={WIDE_NAV} search />,
}
