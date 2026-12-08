import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { AnnouncementBar, type AnnouncementBarProps } from "../../src/marketing/announcement-bar"
import { FeatureGrid } from "../../src/marketing/feature"
import { Hero } from "../../src/marketing/hero"
import { SiteNav } from "../../src/marketing/site-nav"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import { FEATURES } from "./_fixtures"

const meta: Meta<typeof AnnouncementBar> = {
  title: "Marketing/AnnouncementBar",
  component: AnnouncementBar,
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj<typeof AnnouncementBar>

const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="bg-primary size-3 rounded-sm" />
      <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
    </span>
  )
}

/** The bar above a sticky `SiteNav` and a page long enough to scroll: the bar scrolls away, the nav stays. */
function Page(bar: Partial<AnnouncementBarProps>) {
  return (
    <>
      <AnnouncementBar href="#launch" linkLabel="Read the post" {...bar}>
        {bar.children ?? "Glow 2.0 is out, with previews for every branch"}
      </AnnouncementBar>
      <SiteNav
        logo={<Wordmark />}
        links={[
          { label: "Product", href: "#", active: true },
          { label: "Pricing", href: "#" },
          { label: "Docs", href: "#" },
        ]}
        actions={
          <>
            <ThemeToggle />
            <Button size="sm">Book a demo</Button>
          </>
        }
      />
      <main>
        <Hero
          title="Ship on Friday."
          description="Previews for every branch, and a rollback for every deploy."
          actions={<Button size="lg">Start free</Button>}
        />
        <FeatureGrid eyebrow="Why" title="Everything a release needs" variant="card" features={FEATURES} />
      </main>
    </>
  )
}

/** `tone="default"`: a muted strip, the whole bar a link. */
export const Default: Story = { render: () => <Page /> }

/** `tone="inverted"`: always dark, in both themes. */
export const Inverted: Story = { render: () => <Page tone="inverted" /> }

/** `dismissible`: the only form that renders a client component. */
export const Dismissible: Story = {
  render: () => (
    <Page tone="inverted" dismissible>
      Join the Glow 2.0 launch stream on 12 January
    </Page>
  ),
}

/** Text only: no `href`, so no link and no arrow. */
export const WithoutLink: Story = {
  render: () => <Page href={undefined}>Free deploys for open-source projects, all of January</Page>,
}

/** The default tone at 390 px: the text wraps around the link. */
export const DefaultPhone: Story = { render: () => <Page />, parameters: PHONE }

/** The inverted, dismissible bar at 390 px. */
export const InvertedPhone: Story = { render: () => <Page tone="inverted" dismissible />, parameters: PHONE }
