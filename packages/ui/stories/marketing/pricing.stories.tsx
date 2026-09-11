import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { ComparisonTable, PricingTable } from "../../src/marketing/pricing"

const meta: Meta = { title: "Marketing/Pricing", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const Tiers: Story = {
  render: () => (
    <PricingTable
      eyebrow="Pricing"
      title="Priced per developer, not per parcel"
      description="Every plan includes the whole component library. You pay for support and scale."
      annualNote="Save 20%"
      footer="Prices exclude VAT. Annual plans are invoiced yearly."
      tiers={[
        {
          name: "Starter",
          description: "For a single app and a small team.",
          price: { monthly: "£0", annual: "£0" },
          unit: "/month",
          features: ["The full component library", "Storybook", "Community support"],
          action: <Button variant="outline">Start free</Button>,
        },
        {
          name: "Team",
          description: "For an estate of apps with a shared design system.",
          price: { monthly: "£29", annual: "£24" },
          unit: "/user/month",
          annualNote: "billed £288 per user, yearly",
          featured: true,
          features: [
            "Everything in Starter",
            "Private component registry",
            "SSO and audit logs",
            "Priority support, 1 business day",
          ],
          action: <Button>Start a trial</Button>,
        },
        {
          name: "Enterprise",
          description: "For regulated estates and bespoke SLAs.",
          price: "Custom",
          features: [
            "Everything in Team",
            "Dedicated engineer",
            "Custom SLAs and DPAs",
            "On-premise registry",
          ],
          action: <Button variant="outline">Talk to sales</Button>,
        },
      ]}
    />
  ),
}

export const NoToggle: Story = {
  render: () => (
    <PricingTable
      title="Two ways to work with us"
      tiers={[
        {
          name: "Review",
          description: "A two-day audit of your front-end estate.",
          price: "£4,000",
          features: ["Estate audit", "Consolidation plan", "Written report"],
          action: <Button variant="outline">Book a review</Button>,
        },
        {
          name: "Replatform",
          description: "We do the consolidation with you.",
          price: "From £25,000",
          featured: true,
          badge: "Most chosen",
          features: ["Everything in Review", "Shared framework extracted", "Proxies folded in"],
          action: <Button>Talk to us</Button>,
        },
      ]}
    />
  ),
}

export const Comparison: Story = {
  render: () => (
    <ComparisonTable
      title="Compare the plans"
      plans={["Starter", "Team", "Enterprise"]}
      featuredIndex={1}
      groups={[
        {
          title: "Components",
          rows: [
            { label: "Full component library", values: [true, true, true] },
            { label: "Marketing blocks", values: [true, true, true] },
            { label: "Private registry", values: [false, true, true] },
            { label: "Custom components built for you", values: [false, false, true] },
          ],
        },
        {
          title: "Support",
          rows: [
            { label: "Response time", values: ["Community", "1 business day", "4 hours"] },
            { label: "Dedicated engineer", values: [false, false, true] },
            { label: "Onboarding workshop", values: [false, true, true] },
          ],
        },
        {
          title: "Security",
          rows: [
            { label: "SSO", values: [false, true, true] },
            { label: "Audit logs", values: [false, true, true] },
            { label: "On-premise deployment", values: [false, false, true] },
          ],
        },
      ]}
    />
  ),
}
