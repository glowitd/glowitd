import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import {
  ActivityIcon,
  BoxesIcon,
  CreditCardIcon,
  DownloadIcon,
  GlobeIcon,
  LayoutDashboardIcon,
  RocketIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell, type AppNavGroup } from "../../src/components/app-shell"
import { Button } from "../../src/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../src/components/card"
import { AreaChart, BarChart } from "../../src/components/chart"
import { DataTable } from "../../src/components/data-table"
import { DropdownMenuItem } from "../../src/components/dropdown-menu"
import { PageHeader } from "../../src/components/page-header"
import { Sparkline } from "../../src/components/sparkline"
import { Stat } from "../../src/components/stat"
import { UserMenu } from "../../src/components/user-menu"
import { WorkspaceSwitcher } from "../../src/components/workspace-switcher"
import type { DataTableColumn } from "../../src/lib/data-table-model"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import { DAYS, PROJECTS, trend } from "../components/_charts"

// Reduced motion, so Chromatic captures the charts drawn, not mid-animation.
const meta: Meta = {
  title: "Patterns/Dashboard",
  parameters: { layout: "fullscreen", chromatic: { prefersReducedMotion: "reduce" } },
}
export default meta
type Story = StoryObj

const NAV: AppNavGroup[] = [
  {
    label: "Overview",
    icon: <LayoutDashboardIcon />,
    items: [
      { label: "Dashboard", href: "/", icon: <LayoutDashboardIcon /> },
      { label: "Activity", href: "/activity", icon: <ActivityIcon /> },
    ],
  },
  {
    label: "Build",
    icon: <RocketIcon />,
    items: [
      { label: "Deployments", href: "/deployments", icon: <RocketIcon /> },
      { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
      { label: "Domains", href: "/domains", icon: <GlobeIcon /> },
    ],
  },
  {
    label: "Team",
    icon: <UsersIcon />,
    items: [
      { label: "Members", href: "/members", icon: <UsersIcon /> },
      { label: "Billing", href: "/billing", icon: <CreditCardIcon /> },
      { label: "Settings", href: "/settings", icon: <SettingsIcon /> },
    ],
  },
]

type ProjectRow = {
  project: string
  status: "ready" | "building" | "failed"
  deploys: number
  revenue: number
  history: number[]
}

const ROWS: ProjectRow[] = PROJECTS.map((p, i) => ({
  project: p.project,
  status: i === 3 ? "failed" : i === 1 ? "building" : "ready",
  deploys: p.europe + p.americas + p.apac,
  revenue: p.revenue,
  history: trend(14, 10 + i * 5, i % 2 ? -0.7 : 1.4, i),
}))

const COLUMNS: DataTableColumn<ProjectRow>[] = [
  { id: "project", header: "Project", width: 200 },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "ready", label: "Ready", variant: "success" },
      { value: "building", label: "Building", variant: "info" },
      { value: "failed", label: "Failed", variant: "destructive" },
    ],
  },
  { id: "deploys", header: "Deploys", type: "number" },
  { id: "revenue", header: "Revenue", type: "currency" },
  {
    id: "history",
    header: "Last 14 days",
    width: 130,
    sortable: false,
    cell: ({ row }) => (
      <Sparkline
        aria-label={`${row.project}: deploys over the last 14 days`}
        data={row.history}
        className="text-brand"
      />
    ),
  },
]

/**
 * The dashboard: a row of `Stat`s with sparklines, two charts in cards, and a
 * `DataTable`, inside `AppShell`. The table already holds the bar chart's
 * data, so that chart passes `table={false}`.
 */
export const Dashboard: Story = {
  render: function Render() {
    React.useState(() => setMockPathname("/"))
    return (
      <AppShell
        layout="sidebar"
        nav={NAV}
        brand={
          <WorkspaceSwitcher
            value="acme"
            workspaces={[{ id: "acme", name: "Acme", description: "Pro" }]}
          />
        }
        user={
          <UserMenu name="Sam Rivera" email="sam@acme.dev">
            <DropdownMenuItem>
              <SettingsIcon /> Preferences
            </DropdownMenuItem>
          </UserMenu>
        }
        actions={<ThemeToggle />}
      >
        <PageHeader
          eyebrow="Overview"
          title="Dashboard"
          description="Deploys and revenue across the workspace, last 14 days."
          actions={
            <Button variant="outline" size="sm">
              <DownloadIcon /> Export
            </Button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat
            label="Deployments today"
            value="1,284"
            trend={{ direction: "up", value: "+8.2%" }}
            sparkline={trend(14, 900, 28)}
          />
          <Stat
            label="Failed deploys"
            value="12"
            trend={{ direction: "up", value: "+3", inverted: true }}
            sparkline={trend(14, 4, 0.6, 2)}
          />
          <Stat label="Building now" value="37" sparkline={trend(14, 30, 0.4, 4)} />
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Deploys</CardTitle>
              <CardDescription>Per day, by environment.</CardDescription>
            </CardHeader>
            <CardContent>
              <AreaChart
                aria-label="Deploys per day by environment, last 14 days"
                data={DAYS}
                x="day"
                xType="date"
                xLabel="Day"
                stacked
                series={[
                  { key: "production", label: "Production" },
                  { key: "preview", label: "Preview" },
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Revenue</CardTitle>
              <CardDescription>This month, by project.</CardDescription>
            </CardHeader>
            <CardContent>
              <BarChart
                aria-label="Revenue this month by project"
                data={PROJECTS}
                x="project"
                layout="horizontal"
                valueType="currency"
                table={false}
                series={[{ key: "revenue", label: "Revenue" }]}
              />
            </CardContent>
          </Card>
        </div>
        <div className="mt-6">
          <DataTable
            mode="client"
            aria-label="Projects"
            columns={COLUMNS}
            rows={ROWS}
            rowId="project"
          />
        </div>
      </AppShell>
    )
  },
}
