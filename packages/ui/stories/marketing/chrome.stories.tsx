import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import { SiteNav } from "../../src/marketing/site-nav"
import { SiteFooter } from "../../src/marketing/site-footer"
import { NewsletterForm } from "../../src/marketing/newsletter"
import { BrowserFrame, DeviceFrame } from "../../src/marketing/media"
import { FakeShot } from "./_fixtures"

const meta: Meta = { title: "Marketing/Chrome", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="bg-primary size-3 rounded-sm" />
      <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
    </span>
  )
}

export const Nav: Story = {
  render: () => (
    <SiteNav
      logo={<Wordmark />}
      links={[
        { label: "Product", href: "#", active: true },
        { label: "Pricing", href: "#" },
        { label: "Customers", href: "#" },
        { label: "Docs", href: "#" },
      ]}
      actions={
        <>
          <ThemeToggle />
          <Button variant="ghost" size="sm">
            Sign in
          </Button>
          <Button size="sm">Book a demo</Button>
        </>
      }
    />
  ),
}

// Every link here shares href "#": a footer must key its links safely when URLs repeat.
export const Footer: Story = {
  render: () => (
    <SiteFooter
      logo={<Wordmark />}
      description="The deployment platform for teams that would rather be building."
      aside={<NewsletterForm className="mt-2 max-w-xs" note="One email a month." />}
      columns={[
        {
          title: "Product",
          links: [
            { label: "Overview", href: "#" },
            { label: "Regions", href: "#" },
            { label: "Pricing", href: "#" },
            { label: "Changelog", href: "#" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "About", href: "#" },
            { label: "Customers", href: "#" },
            { label: "Careers", href: "#" },
          ],
        },
        {
          title: "Developers",
          links: [
            { label: "Docs", href: "#" },
            { label: "Storybook", href: "#" },
            { label: "Registry", href: "#" },
            { label: "Status", href: "#", external: true },
          ],
        },
      ]}
      legalLinks={
        <>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
        </>
      }
    />
  ),
}

export const FooterInverted: Story = {
  name: "Footer — inverted",
  render: () => (
    <SiteFooter
      tone="inverted"
      logo={<Wordmark />}
      description="The deployment platform for teams."
      columns={[
        {
          title: "Product",
          links: [
            { label: "Overview", href: "#" },
            { label: "Pricing", href: "#" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "About", href: "#" },
            { label: "Careers", href: "#" },
          ],
        },
      ]}
    />
  ),
}

export const Frames: Story = {
  render: () => (
    <div className="grid items-start gap-10 p-2 lg:grid-cols-[1.6fr_1fr]">
      <BrowserFrame url="app.acme.com/projects">
        <FakeShot />
      </BrowserFrame>
      <DeviceFrame>
        <FakeShot label="Mobile" ratio="9/19" />
      </DeviceFrame>
    </div>
  ),
}
