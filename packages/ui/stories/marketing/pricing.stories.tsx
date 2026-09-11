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
      title="Priced per developer, not per deploy"
      description="Every plan includes unlimited deployments. You pay for seats and support."
      annualNote="Save 20%"
      footer="Prices exclude VAT. Annual plans are invoiced yearly."
      tiers={[
        {
          name: "Starter",
          description: "For a side project or a small team.",
          price: { monthly: "£0", annual: "£0" },
          unit: "/month",
          features: ["Unlimited deployments", "Preview URLs", "Community support"],
          action: <Button variant="outline">Start free</Button>,
        },
        {
          name: "Team",
          description: "For a team shipping every day.",
          price: { monthly: "£29", annual: "£24" },
          unit: "/user/month",
          annualNote: "billed £288 per user, yearly",
          featured: true,
          features: [
            "Everything in Starter",
            "Regional failover",
            "SSO and audit logs",
            "Priority support, 1 business day",
          ],
          action: <Button>Start a trial</Button>,
        },
        {
          name: "Enterprise",
          description: "For regulated environments and bespoke SLAs.",
          price: "Custom",
          features: [
            "Everything in Team",
            "Dedicated engineer",
            "Custom SLAs and DPAs",
            "Self-hosted runners",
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
      title="Two ways to get started"
      tiers={[
        {
          name: "Pilot",
          description: "A two-week trial on your own repositories.",
          price: "Free",
          features: ["The full platform", "Migration help", "A written report"],
          action: <Button variant="outline">Start a pilot</Button>,
        },
        {
          name: "Rollout",
          description: "We migrate your repositories with you.",
          price: "From £25,000",
          featured: true,
          badge: "Most chosen",
          features: ["Everything in Pilot", "Repositories migrated", "Team onboarded"],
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
          title: "Platform",
          rows: [
            { label: "Unlimited deployments", values: [true, true, true] },
            { label: "Preview URLs", values: [true, true, true] },
            { label: "Regional failover", values: [false, true, true] },
            { label: "Self-hosted runners", values: [false, false, true] },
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
            { label: "Self-hosted deployment", values: [false, false, true] },
          ],
        },
      ]}
    />
  ),
}
