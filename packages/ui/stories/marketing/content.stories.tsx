import type { Meta, StoryObj } from "@storybook/react"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "../../src/components/button"
import { BentoGrid } from "../../src/marketing/bento"
import { BlogCard, CaseStudyCard, ContentGrid } from "../../src/marketing/content-cards"
import { IntegrationGrid } from "../../src/marketing/integrations"
import { NewsletterSection } from "../../src/marketing/newsletter"
import { ProcessSteps, Timeline } from "../../src/marketing/process"
import { TeamGrid } from "../../src/marketing/team"
import { FakeLogo, FakeShot } from "./_fixtures"

const meta: Meta = { title: "Marketing/Content", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const Bento: Story = {
  render: () => (
    <BentoGrid
      eyebrow="The system"
      title="Everything in one place"
      description="Tokens, components, docs and a registry — one repo, one contract."
      align="center"
      items={[
        {
          span: "2x2",
          featured: true,
          eyebrow: "Foundations",
          title: "A palette with one source of truth",
          description:
            "Semantic tokens re-point themselves between light and dark, so components need no dark: variants at all.",
          media: <FakeShot label="Tokens" ratio="16/9" />,
        },
        {
          title: "One import path",
          description: "import { Button } from \"@glow/ui\" — nothing else to remember.",
        },
        {
          title: "Contrast enforced",
          description: "Every pairing audited against WCAG AA on every build.",
        },
        {
          span: "2x1",
          title: "Generated registry",
          description:
            "Pull any component into an app with the shadcn CLI. Generated from source, so it cannot drift.",
        },
      ]}
    />
  ),
}

export const Process: Story = {
  render: () => (
    <ProcessSteps
      eyebrow="How it works"
      title="Three proxies, two days"
      description="The consolidation runs in the open, one carrier at a time."
      steps={[
        {
          title: "Audit the estate",
          description:
            "Catalogue every proxy: test runner, linter, framework adoption, and the conventions each author left behind.",
        },
        {
          title: "Extract the shared framework",
          description:
            "Pull the common API host into one package, with a single test runner and a single lint config.",
        },
        {
          title: "Fold the proxies in",
          description:
            "Move each carrier across behind a flag, with traffic shifting carrier by carrier and nothing to roll back at once.",
        },
        {
          title: "Decommission",
          description: "Drain the legacy deployments and delete them.",
        },
      ]}
    />
  ),
}

export const History: Story = {
  render: () => (
    <Timeline
      eyebrow="Changelog"
      title="What shipped"
      entries={[
        {
          date: "Sept 2026",
          title: "Marketing blocks",
          description: "Hero, CTA, pricing, bento, carousel — the whole marketing surface.",
          current: true,
        },
        {
          date: "Aug 2026",
          title: "Glow 0.1",
          description: "Tokens, 36 components, Storybook and a generated shadcn registry.",
        },
        {
          date: "July 2026",
          title: "Carrier proxy host",
          description: "Three proxies consolidated onto one deployable in two days.",
        },
      ]}
    />
  ),
}

export const Stories: Story = {
  name: "Case studies",
  render: () => (
    <ContentGrid
      eyebrow="Customers"
      title="Proof, not promises"
      action={
        <Button variant="ghost">
          View all <ArrowRightIcon />
        </Button>
      }
    >
      {[
        {
          logo: <FakeLogo name="DPD" />,
          title: "Cutting booking latency by two thirds",
          description: "One shared host removed three round trips from every consignment.",
          metrics: [
            { value: "-68%", label: "p95 latency" },
            { value: "3", label: "Services removed" },
          ],
          tags: ["Carrier", "Platform"],
          href: "#",
          media: <FakeShot label="DPD" ratio="16/9" />,
        },
        {
          logo: <FakeLogo name="Evri" />,
          title: "One test runner across the estate",
          description: "Jest and Vitest both existed. Now only one does.",
          metrics: [
            { value: "41s", label: "CI time" },
            { value: "1", label: "Runner" },
          ],
          tags: ["Tooling"],
          href: "#",
          media: <FakeShot label="Evri" ratio="16/9" />,
        },
        {
          logo: <FakeLogo name="Royal Mail" />,
          title: "A front end an agent can navigate",
          description: "Consistent conventions turned out to matter more to agents than to people.",
          metrics: [
            { value: "2 days", label: "To ship" },
            { value: "0", label: "Regressions" },
          ],
          tags: ["Agents", "DX"],
          href: "#",
          media: <FakeShot label="Royal Mail" ratio="16/9" />,
        },
      ].map((story) => (
        <CaseStudyCard key={story.title} {...story} />
      ))}
    </ContentGrid>
  ),
}

export const Blog: Story = {
  render: () => (
    <ContentGrid tone="muted" eyebrow="Writing" title="From the team">
      {[
        {
          category: "Engineering",
          title: "Why we split primary from brand",
          excerpt:
            "Lime on white is 1.4:1. Keeping one token for both the surface and the ink would have shipped an inaccessible link colour.",
          date: "11 Sept 2026",
          readingTime: "4 min",
          author: { name: "John Clarke" },
          href: "#",
          media: <FakeShot label="Tokens" ratio="16/9" />,
        },
        {
          category: "Design systems",
          title: "A component library agents can actually use",
          excerpt:
            "Five rules, one import path, and a generated index. The constraint that mattered was removing choices.",
          date: "2 Sept 2026",
          readingTime: "6 min",
          author: { name: "A. Patel" },
          href: "#",
          media: <FakeShot label="Agents" ratio="16/9" />,
        },
        {
          category: "Platform",
          title: "Three proxies, two days",
          excerpt: "What consolidating the carrier estate actually took, hour by hour.",
          date: "20 Aug 2026",
          readingTime: "9 min",
          author: { name: "M. Okonkwo" },
          href: "#",
          media: <FakeShot label="Proxies" ratio="16/9" />,
        },
      ].map((post) => (
        <BlogCard key={post.title} {...post} />
      ))}
    </ContentGrid>
  ),
}

export const Integrations: Story = {
  render: () => (
    <IntegrationGrid
      eyebrow="Carriers"
      title="Every carrier, one contract"
      description="Book, track and label across the estate without learning four APIs."
      variant="cards"
      columns={3}
      action={<Button variant="outline">See all carriers</Button>}
      integrations={[
        { name: "DPD", logo: <FakeLogo name="DPD" />, description: "Next day and 48 hour.", href: "#" },
        { name: "Evri", logo: <FakeLogo name="Evri" />, description: "Economy and returns.", href: "#" },
        {
          name: "Royal Mail",
          logo: <FakeLogo name="RM" />,
          description: "Tracked 24 and 48.",
          href: "#",
        },
        {
          name: "Amazon",
          logo: <FakeLogo name="AMZN" />,
          description: "Shipping and Buy with Prime.",
          href: "#",
        },
        { name: "UPS", logo: <FakeLogo name="UPS" />, description: "International express.", status: "Beta" },
        { name: "DHL", logo: <FakeLogo name="DHL" />, description: "Cross-border.", status: "Coming soon" },
      ]}
    />
  ),
}

export const IntegrationTiles: Story = {
  name: "Integrations — tiles",
  render: () => (
    <IntegrationGrid
      tone="muted"
      title="Works with your stack"
      columns={6}
      integrations={["DPD", "Evri", "Royal Mail", "Amazon", "UPS", "DHL", "Yodel", "FedEx", "TNT", "GLS", "Hermes", "ParcelForce"].map(
        (name) => ({ name, logo: <FakeLogo name={name.slice(0, 4).toUpperCase()} /> })
      )}
    />
  ),
}

export const Team: Story = {
  render: () => (
    <TeamGrid
      eyebrow="Team"
      title="Who you will actually work with"
      description="Small, senior, and the same people from the review to the release."
      members={[
        { name: "John Clarke", role: "Engineering", bio: "Carrier platform and the design system." },
        { name: "A. Patel", role: "Platform lead", bio: "Consolidation, CI and the shared host." },
        { name: "M. Okonkwo", role: "Frontend", bio: "Components, accessibility and Storybook." },
        { name: "S. Nowak", role: "Delivery", bio: "Keeps two-day reviews to two days." },
      ]}
    />
  ),
}

export const Newsletter: Story = {
  render: () => (
    <NewsletterSection
      eyebrow="Newsletter"
      title="Keep up with what we ship"
      description="Occasional notes on the design system and the carrier platform."
      note="One email a month. Unsubscribe any time."
      onSubscribe={async () => {
        await new Promise((r) => setTimeout(r, 900))
      }}
    />
  ),
}
