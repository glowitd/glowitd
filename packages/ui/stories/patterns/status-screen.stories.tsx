import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { BoxesIcon, HomeIcon, LayoutDashboardIcon, RocketIcon, SettingsIcon } from "lucide-react"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell, type AppNavItem } from "../../src/components/app-shell"
import { Button } from "../../src/components/button"
import {
  StatusScreen,
  type StatusScreenVariant,
} from "../../src/components/status-screen"
import { UserMenu } from "../../src/components/user-menu"
import { ThemeToggle } from "../../src/theme/theme-toggle"

const meta: Meta<typeof StatusScreen> = {
  title: "Patterns/Status screen",
  component: StatusScreen,
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj<typeof StatusScreen>

// --- fixtures -----------------------------------------------------------

/** The buttons an app would put under each preset. */
const ACTIONS: Record<StatusScreenVariant, React.ReactNode> = {
  "not-found": (
    <>
      <Button>
        <HomeIcon /> Go to the dashboard
      </Button>
      <Button variant="outline">Go back</Button>
    </>
  ),
  error: <Button>Try again</Button>,
  forbidden: (
    <>
      <Button>Go to the dashboard</Button>
      <Button variant="outline">Switch account</Button>
    </>
  ),
  maintenance: <Button variant="outline">Check the status page</Button>,
}

const NAV: AppNavItem[] = [
  { label: "Overview", href: "/", icon: <LayoutDashboardIcon /> },
  { label: "Deployments", href: "/deployments", icon: <RocketIcon /> },
  { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
  { label: "Settings", href: "/settings", icon: <SettingsIcon /> },
]

/** A preset inside `AppShell`'s `<main>`, as an app's `not-found.tsx` renders it. */
function InShell({ variant }: { variant: StatusScreenVariant }) {
  // A deployment that does not exist. The path sits under /deployments, so
  // that item stays active, as it would in an app.
  React.useState(() => setMockPathname("/deployments/dpl_missing"))
  return (
    <AppShell
      layout="sidebar"
      nav={NAV}
      brand={<span className="px-2 text-sm font-semibold">Acme</span>}
      user={<UserMenu name="Sam Rivera" email="sam@acme.dev" />}
      actions={<ThemeToggle />}
    >
      <StatusScreen variant={variant} actions={ACTIONS[variant]} />
    </AppShell>
  )
}

// --- standalone ---------------------------------------------------------

/** `variant="not-found"`: for `app/not-found.tsx`. */
export const NotFound: Story = {
  render: () => <StatusScreen variant="not-found" actions={ACTIONS["not-found"]} />,
}

/** `variant="error"`: for `error.tsx`, with a "Try again" button that calls `retry`. */
export const ErrorPreset: Story = {
  name: "Error",
  render: () => <StatusScreen variant="error" actions={ACTIONS.error} />,
}

/** `variant="forbidden"`: for `forbidden.tsx` or a page the account cannot open. */
export const Forbidden: Story = {
  render: () => <StatusScreen variant="forbidden" actions={ACTIONS.forbidden} />,
}

/** `variant="maintenance"`: for a maintenance page. */
export const Maintenance: Story = {
  render: () => <StatusScreen variant="maintenance" actions={ACTIONS.maintenance} />,
}

/** No preset: every prop your own, here a billing lock with an `h2` title. */
export const Custom: Story = {
  render: () => (
    <StatusScreen
      as="h2"
      tone="warning"
      code="Billing"
      title="This workspace is paused"
      description="The last invoice wasn't paid. Update the payment method to resume deploys."
      actions={<Button>Update payment method</Button>}
    />
  ),
}

// --- inside AppShell ----------------------------------------------------

export const NotFoundInAppShell: Story = {
  render: () => <InShell variant="not-found" />,
}

export const ErrorInAppShell: Story = {
  render: () => <InShell variant="error" />,
}

export const ForbiddenInAppShell: Story = {
  render: () => <InShell variant="forbidden" />,
}

export const MaintenanceInAppShell: Story = {
  render: () => <InShell variant="maintenance" />,
}
