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
      eyebrow="The platform"
      title="Everything in one place"
      description="Builds, previews, logs and rollbacks — without four dashboards."
      align="center"
      items={[
        {
          span: "2x2",
          featured: true,
          eyebrow: "Previews",
          title: "A URL for every branch",
          description:
            "Every push builds and deploys to its own address, with the same runtime and the same data as production.",
          media: <FakeShot label="Previews" ratio="16/9" />,
        },
        {
          title: "Instant rollback",
          description: "Every deployment stays addressable. Reverting is a click.",
        },
        {
          title: "Global by default",
          description: "Runs in every region with no config file.",
        },
        {
          span: "2x1",
          title: "Logs worth reading",
          description:
            "Structured, searchable, and retained long enough to be useful during an incident.",
        },
      ]}
    />
  ),
}

export const Process: Story = {
  render: () => (
    <ProcessSteps
      eyebrow="How it works"
      title="From repository to production in four steps"
      description="No YAML, no build server to babysit."
      steps={[
        {
          title: "Connect a repository",
          description:
            "Point Acme at GitHub, GitLab or Bitbucket. It detects the framework and infers the build.",
        },
        {
          title: "Push a branch",
          description:
            "Every push builds and deploys to its own preview URL, with the same runtime as production.",
        },
        {
          title: "Review it in the open",
          description:
            "Share the URL. Design, product and engineering all look at the same thing before it merges.",
        },
        {
          title: "Promote",
          description:
            "Merging promotes the build that was already reviewed. Nothing is rebuilt, so nothing changes.",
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
          title: "Regional failover",
          description: "Traffic shifts automatically when a region degrades.",
          current: true,
        },
        {
          date: "Aug 2026",
          title: "Structured logs",
          description: "Searchable, with 30-day retention on every plan.",
        },
        {
          date: "July 2026",
          title: "Acme 1.0",
          description: "Previews, rollbacks and the CLI, generally available.",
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
          logo: <FakeLogo name="Globex" />,
          title: "From a release checklist to a merge button",
          description: "Deploys went from a Thursday ritual to something nobody schedules.",
          metrics: [
            { value: "-68%", label: "Lead time" },
            { value: "12×", label: "Deploy frequency" },
          ],
          tags: ["Platform", "DX"],
          href: "#",
          media: <FakeShot label="Globex" ratio="16/9" />,
        },
        {
          logo: <FakeLogo name="Initech" />,
          title: "Review moved out of the pull request",
          description: "Preview URLs put product and design in the loop before merge, not after.",
          metrics: [
            { value: "40%", label: "Fewer revert PRs" },
            { value: "2 days", label: "To adopt" },
          ],
          tags: ["Previews"],
          href: "#",
          media: <FakeShot label="Initech" ratio="16/9" />,
        },
        {
          logo: <FakeLogo name="Umbrella" />,
          title: "Four seconds to roll back",
          description: "An incident that used to take an afternoon now takes a coffee.",
          metrics: [
            { value: "4s", label: "Rollback" },
            { value: "0", label: "Rebuilds" },
          ],
          tags: ["Reliability"],
          href: "#",
          media: <FakeShot label="Umbrella" ratio="16/9" />,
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
          title: "Why we stopped rebuilding on promote",
          excerpt:
            "The build you reviewed and the build you shipped were different artefacts. Now they are the same one.",
          date: "11 Sept 2026",
          readingTime: "4 min",
          author: { name: "Sam Rivera" },
          href: "#",
          media: <FakeShot label="Builds" ratio="16/9" />,
        },
        {
          category: "Product",
          title: "Preview URLs are a review tool, not a preview",
          excerpt:
            "The URL was never the point. Getting three disciplines looking at one thing was.",
          date: "2 Sept 2026",
          readingTime: "6 min",
          author: { name: "Ava Chen" },
          href: "#",
          media: <FakeShot label="Previews" ratio="16/9" />,
        },
        {
          category: "Platform",
          title: "What four seconds of rollback actually costs",
          excerpt: "Keeping every deployment addressable is not free. Here is the bill.",
          date: "20 Aug 2026",
          readingTime: "9 min",
          author: { name: "Jordan Blake" },
          href: "#",
          media: <FakeShot label="Rollback" ratio="16/9" />,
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
      eyebrow="Integrations"
      title="Works with what you already use"
      description="Connect a repository, wire up alerts, and leave the rest alone."
      variant="cards"
      columns={3}
      action={<Button variant="outline">See all integrations</Button>}
      integrations={[
        { name: "Acme CLI", logo: <FakeLogo name="CLI" />, description: "Deploy from a terminal.", href: "#" },
        { name: "Globex CI", logo: <FakeLogo name="GBX" />, description: "Build on your own runners.", href: "#" },
        { name: "Initech Alerts", logo: <FakeLogo name="INI" />, description: "Page the right person.", href: "#" },
        { name: "Umbrella SSO", logo: <FakeLogo name="UMB" />, description: "SAML and SCIM.", href: "#" },
        { name: "Hooli Metrics", logo: <FakeLogo name="HOO" />, description: "Ship spans and traces.", status: "Beta" },
        { name: "Vandelay Store", logo: <FakeLogo name="VAN" />, description: "Object storage.", status: "Coming soon" },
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
      integrations={[
        "Acme",
        "Globex",
        "Initech",
        "Umbrella",
        "Hooli",
        "Vandelay",
        "Soylent",
        "Stark",
        "Cyberdyne",
        "Tyrell",
        "Wayne",
        "Wonka",
      ].map((name) => ({ name, logo: <FakeLogo name={name.slice(0, 4).toUpperCase()} /> }))}
    />
  ),
}

export const Team: Story = {
  render: () => (
    <TeamGrid
      eyebrow="Team"
      title="Who you will actually work with"
      description="Small, senior, and the same people from the trial to the rollout."
      members={[
        { name: "Sam Rivera", role: "Engineering", bio: "Builds, previews and the CLI." },
        { name: "Ava Chen", role: "Product", bio: "Decides what not to build." },
        { name: "Jordan Blake", role: "Platform", bio: "Regions, failover and the boring reliability work." },
        { name: "Priya Raman", role: "Support", bio: "Answers before you finish typing." },
      ]}
    />
  ),
}

export const Newsletter: Story = {
  render: () => (
    <NewsletterSection
      eyebrow="Newsletter"
      title="Keep up with what we ship"
      description="Occasional notes on the platform. No launch emails."
      note="One email a month. Unsubscribe any time."
      onSubscribe={async () => {
        await new Promise((r) => setTimeout(r, 900))
      }}
    />
  ),
}
