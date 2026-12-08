import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { BoxesIcon, RocketIcon, SettingsIcon, UsersIcon, WrenchIcon } from "lucide-react"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell, type AppShellLayout } from "../../src/components/app-shell"
import { Banner, type BannerVariant } from "../../src/components/banner"
import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { PageHeader } from "../../src/components/page-header"
import { UserMenu } from "../../src/components/user-menu"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import { COLUMNS, DEPLOYMENTS, actionsFor } from "./_deployments"

const meta: Meta<typeof Banner> = {
  title: "Components/Banner",
  component: Banner,
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj<typeof Banner>

const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

const MESSAGES: Record<BannerVariant, { text: React.ReactNode; action: string }> = {
  default: { text: "Glow CLI 2.0 is out, with faster deploy logs.", action: "See what's new" },
  info: { text: "Maintenance tonight at 22:00 UTC. Deploys pause for about 20 minutes.", action: "Status page" },
  success: { text: "Your domain glow.example.com is verified and serving traffic.", action: "View domain" },
  warning: { text: "Your trial ends in 3 days.", action: "Upgrade" },
  destructive: { text: "We're investigating failed builds in eu-west-1.", action: "Incident details" },
}

const VARIANTS = Object.keys(MESSAGES) as BannerVariant[]

/** Each `variant`, with a `Button` as its action and its default icon. */
export const Variants: Story = {
  render: () => (
    <div className="grid gap-4">
      {VARIANTS.map((variant) => (
        <Banner
          key={variant}
          variant={variant}
          aria-label={`${variant} announcement`}
          action={
            <Button size="sm" variant="outline">
              {MESSAGES[variant].action}
            </Button>
          }
        >
          {MESSAGES[variant].text}
        </Banner>
      ))}
    </div>
  ),
}

/** Each `variant` with no action, and one with a link in the message instead. */
export const WithoutAction: Story = {
  render: () => (
    <div className="grid gap-4">
      {VARIANTS.map((variant) => (
        <Banner key={variant} variant={variant} aria-label={`${variant} announcement`}>
          {MESSAGES[variant].text}
        </Banner>
      ))}
      <Banner variant="info" aria-label="Link announcement">
        Deploys pause tonight at 22:00 UTC. <a href="#status">Follow the status page</a>.
      </Banner>
    </div>
  ),
}

/** `dismissible`: the button hides the banner and calls `onDismiss`. A second button brings it back. */
export const Dismissible: Story = {
  render: function Render() {
    const [key, setKey] = React.useState(0)
    const [dismissed, setDismissed] = React.useState(0)
    return (
      <div className="grid gap-4">
        <Banner
          key={key}
          variant="warning"
          dismissible
          onDismiss={() => setDismissed((n) => n + 1)}
          action={
            <Button size="sm" variant="outline">
              Upgrade
            </Button>
          }
        >
          Your trial ends in 3 days.
        </Banner>
        <div className="flex items-center gap-3 px-4 text-sm sm:px-6">
          <Button size="sm" variant="secondary" onClick={() => setKey((k) => k + 1)}>
            Show the banner again
          </Button>
          <span className="text-muted-foreground">onDismiss called {dismissed} times</span>
        </div>
      </div>
    )
  },
}

/** `live`: a banner that appears after the page loads is announced, assertively for `destructive`. */
export const Live: Story = {
  render: function Render() {
    const [variant, setVariant] = React.useState<BannerVariant | null>(null)
    return (
      <div className="grid gap-4">
        {variant ? (
          <Banner key={variant} variant={variant} live dismissible onDismiss={() => setVariant(null)}>
            {MESSAGES[variant].text}
          </Banner>
        ) : null}
        <div className="flex flex-wrap gap-2 px-4 sm:px-6">
          <Button size="sm" variant="secondary" onClick={() => setVariant("info")}>
            Show an info banner
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setVariant("destructive")}>
            Show a destructive banner
          </Button>
        </div>
      </div>
    )
  },
}

/** The variants at 390 px: the message wraps and the action moves under it. */
export const VariantsPhone: Story = { ...Variants, parameters: PHONE }

// --- in AppShell ----------------------------------------------------------

const NAV = [
  {
    label: "Build",
    icon: <RocketIcon />,
    items: [
      { label: "Deployments", href: "/deployments", icon: <RocketIcon />, badge: "3" },
      { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
    ],
  },
  {
    label: "Team",
    icon: <UsersIcon />,
    items: [
      { label: "Members", href: "/members", icon: <UsersIcon /> },
      { label: "Settings", href: "/settings", icon: <SettingsIcon /> },
    ],
  },
]

function ShellWithBanner({ layout }: { layout: AppShellLayout }) {
  React.useState(() => setMockPathname("/deployments"))
  return (
    <AppShell
      layout={layout}
      nav={NAV}
      search
      actions={<ThemeToggle />}
      user={<UserMenu name="Sam Rivera" email="sam@acme.dev" />}
      // Passed least severe first: the shell stacks the destructive one on top.
      banner={[
        <Banner key="maintenance" variant="info" icon={<WrenchIcon />} dismissible>
          Maintenance tonight at 22:00 UTC. Deploys pause for about 20 minutes.
        </Banner>,
        <Banner
          key="incident"
          variant="destructive"
          aria-label="Incident"
          action={
            <Button size="sm" variant="outline">
              Incident details
            </Button>
          }
        >
          We&apos;re investigating failed builds in eu-west-1.
        </Banner>,
      ]}
    >
      <PageHeader eyebrow="Build" title="Deployments" description="Every build across the workspace, newest first." />
      <div className="mt-6">
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={COLUMNS}
          rows={DEPLOYMENTS}
          rowId="id"
          selectable
          rowActions={actionsFor}
          defaultState={{ pageSize: 50, sort: [{ column: "created", direction: "desc" }] }}
        />
      </div>
    </AppShell>
  )
}

/**
 * Two banners in `AppShell`'s `banner` slot, over a page-scrolling
 * `DataTable`. Scroll down: the banners scroll away, the top bar stays, and
 * the table's header sticks under it. The sidebar's foot stays on screen.
 */
export const InAppShellSidebar: Story = { render: () => <ShellWithBanner layout="sidebar" /> }

/** The same in `layout="topnav"`. */
export const InAppShellTopNav: Story = { render: () => <ShellWithBanner layout="topnav" /> }

/** The same in `layout="rail"`. */
export const InAppShellRail: Story = { render: () => <ShellWithBanner layout="rail" /> }

/** The sidebar layout at 390 px, where the navigation moves into a sheet. */
export const InAppShellPhone: Story = { render: () => <ShellWithBanner layout="sidebar" />, parameters: PHONE }

/** The rail layout at 390 px, with its bottom tab bar. */
export const InAppShellRailPhone: Story = { render: () => <ShellWithBanner layout="rail" />, parameters: PHONE }
