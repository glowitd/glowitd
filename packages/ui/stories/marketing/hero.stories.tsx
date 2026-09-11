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
    eyebrow: "Acme platform",
    title: (
      <>
        Ship on a Friday. <span className="text-brand">Roll back by lunch.</span>
      </>
    ),
    description:
      "Every branch gets a preview URL, every deployment stays addressable, and promoting ships the exact build you already reviewed.",
    actions,
    footnote: "No card required. Free for personal projects.",
  },
}

export const CenteredWithMedia: Story = {
  args: {
    ...Centered.args,
    backdrop: "both",
    media: (
      <BrowserFrame url="app.acme.com/projects">
        <FakeShot />
      </BrowserFrame>
    ),
  },
}

export const Split: Story = {
  args: {
    layout: "split",
    eyebrow: "Previews",
    title: "A URL for every branch",
    description:
      "Share a link instead of a screenshot. Design, product and engineering review the same build before it merges.",
    actions,
    media: (
      <BrowserFrame url="acme.com">
        <FakeShot label="Previews" ratio="16/11" />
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
    eyebrow: "Now generally available",
    footnote: (
      <span className="flex items-center gap-2">
        <Badge variant="success">Live</Badge> Regional failover is on by default
      </span>
    ),
  },
}
