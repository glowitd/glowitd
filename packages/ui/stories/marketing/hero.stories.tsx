import type { Meta, StoryObj } from "@storybook/react"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "../../src/components/button"
import { Badge } from "../../src/components/badge"
import { Hero } from "../../src/marketing/hero"
import { BrowserFrame } from "../../src/marketing/media"
import { FakeShot } from "./_fixtures"

const meta = {
  title: "Marketing/Hero",
  component: Hero,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Hero>
export default meta
type Story = StoryObj<typeof meta>

const actions = (
  <>
    <Button size="lg">
      Book a demo <ArrowRightIcon />
    </Button>
    <Button size="lg" variant="outline">
      Read the case study
    </Button>
  </>
)

export const Centered: Story = {
  args: {
    eyebrow: "Carrier proxy host",
    title: (
      <>
        Three proxies. <span className="text-brand">One deployable.</span>
      </>
    ),
    description:
      "A shared framework, a shared test runner, and one place to reason over the whole estate — for the people who maintain it and the agents who work on it.",
    actions,
    footnote: "Two days. One part-time developer.",
  },
}

export const CenteredWithMedia: Story = {
  args: {
    ...Centered.args,
    backdrop: "both",
    media: (
      <BrowserFrame url="app.gfsdeliver.com/shipments">
        <FakeShot />
      </BrowserFrame>
    ),
  },
}

export const Split: Story = {
  args: {
    layout: "split",
    eyebrow: "Design system",
    title: "One system, every app",
    description:
      "Glow gives every GFS front end the same tokens, the same components and the same rules — so a new app starts finished.",
    actions,
    media: (
      <BrowserFrame url="glow.gfsdeliver.com">
        <FakeShot label="Glow" ratio="16/11" />
      </BrowserFrame>
    ),
  },
}

export const Inverted: Story = {
  args: {
    ...Centered.args,
    tone: "inverted",
    backdrop: "both",
    size: "lg",
    eyebrow: "Engineering review",
    footnote: (
      <span className="flex items-center gap-2">
        <Badge variant="success">Live</Badge> carrier-proxy-host is in production
      </span>
    ),
  },
}
