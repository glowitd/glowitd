import type { AppNavGroup, AppNavItem, AppShellLayout } from "@glowitd/ui"
import {
  ActivityIcon,
  BellRingIcon,
  BoxesIcon,
  ChartLineIcon,
  CreditCardIcon,
  FileClockIcon,
  GaugeIcon,
  GlobeIcon,
  HomeIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  PlugIcon,
  RocketIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  UsersIcon,
  VariableIcon,
  ZapIcon,
} from "lucide-react"

/**
 * Fixtures for the app-shell demo: Acme, the fictional deployment platform the
 * other demos use. One set of pages, drawn in each of the three layouts.
 */

export const LAYOUTS = [
  { value: "topnav", label: "Top nav" },
  { value: "sidebar", label: "Sidebar" },
  { value: "rail", label: "Rail" },
] as const satisfies { value: AppShellLayout; label: string }[]

export function isLayout(value: string): value is AppShellLayout {
  return LAYOUTS.some((l) => l.value === value)
}

type Page = { slug: string; label: string; icon: React.ReactNode; badge?: string }
type Group = { label: string; icon: React.ReactNode; pages: Page[] }

/** About eighteen pages in six groups: the shape `sidebar` and `rail` are for. */
const GROUPS: Group[] = [
  {
    label: "Overview",
    icon: <HomeIcon />,
    pages: [
      { slug: "", label: "Dashboard", icon: <LayoutDashboardIcon /> },
      { slug: "activity", label: "Activity", icon: <ActivityIcon /> },
    ],
  },
  {
    label: "Build",
    icon: <RocketIcon />,
    pages: [
      { slug: "deployments", label: "Deployments", icon: <RocketIcon />, badge: "3" },
      { slug: "projects", label: "Projects", icon: <BoxesIcon /> },
      { slug: "logs", label: "Logs", icon: <ScrollTextIcon /> },
      { slug: "environment", label: "Environment variables", icon: <VariableIcon /> },
    ],
  },
  {
    label: "Network",
    icon: <GlobeIcon />,
    pages: [
      { slug: "domains", label: "Domains", icon: <GlobeIcon /> },
      { slug: "edge-config", label: "Edge config", icon: <ZapIcon /> },
      { slug: "firewall", label: "Firewall", icon: <ShieldIcon /> },
    ],
  },
  {
    label: "Observe",
    icon: <ChartLineIcon />,
    pages: [
      { slug: "analytics", label: "Analytics", icon: <ChartLineIcon /> },
      { slug: "speed", label: "Speed insights", icon: <GaugeIcon /> },
      { slug: "alerts", label: "Alerts", icon: <BellRingIcon />, badge: "1" },
    ],
  },
  {
    label: "Team",
    icon: <UsersIcon />,
    pages: [
      { slug: "members", label: "Members", icon: <UsersIcon /> },
      { slug: "billing", label: "Billing", icon: <CreditCardIcon /> },
      { slug: "audit-log", label: "Audit log", icon: <FileClockIcon /> },
    ],
  },
  {
    label: "Settings",
    icon: <SettingsIcon />,
    pages: [
      { slug: "settings", label: "General", icon: <SlidersHorizontalIcon /> },
      { slug: "integrations", label: "Integrations", icon: <PlugIcon /> },
      { slug: "tokens", label: "API tokens", icon: <KeyRoundIcon /> },
    ],
  },
]

/** The five pages a `topnav` app would have. */
const SMALL = ["", "deployments", "projects", "domains", "settings"]

export const href = (layout: AppShellLayout, slug: string) =>
  `/demo/app/${layout}${slug ? `/${slug}` : ""}`

export function navFor(layout: AppShellLayout): (AppNavItem | AppNavGroup)[] {
  const item = (page: Page): AppNavItem => ({
    label: page.slug === "" ? "Overview" : page.slug === "settings" && layout === "topnav" ? "Settings" : page.label,
    href: href(layout, page.slug),
    icon: page.icon,
    badge: page.badge,
  })
  if (layout === "topnav") {
    const pages = GROUPS.flatMap((g) => g.pages)
    return SMALL.map((slug) => item(pages.find((p) => p.slug === slug)!))
  }
  return GROUPS.map((g) => ({
    label: g.label,
    icon: g.icon,
    items: g.pages.map((p) => ({ ...item(p), label: p.label })),
  }))
}

/** The page and group for a slug, or `undefined` for an unknown one. */
export function findPage(slug: string) {
  for (const group of GROUPS) {
    const page = group.pages.find((p) => p.slug === slug)
    if (page) return { page, group: group.label }
  }
  return undefined
}

export const ALL_SLUGS = GROUPS.flatMap((g) => g.pages.map((p) => p.slug))
