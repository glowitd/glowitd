import type { Meta, StoryObj } from "@storybook/react"
import {
  ArrowRightIcon,
  GaugeIcon,
  LayersIcon,
  LockIcon,
  PaletteIcon,
  ScanIcon,
  ServerIcon,
} from "lucide-react"

import { Button } from "../../src/components/button"
import { CtaSection } from "../../src/marketing/cta"
import { FeatureGrid } from "../../src/marketing/feature"
import { LogoCloud } from "../../src/marketing/logo-cloud"
import { StatsBand } from "../../src/marketing/stats-band"
import { Testimonial } from "../../src/marketing/testimonial"
import { Faq } from "../../src/marketing/faq"
import { BrowserFrame, SplitSection } from "../../src/marketing/media"
import { FEATURES, FakeShot, LOGOS, QUOTES } from "./_fixtures"

const meta: Meta = { title: "Marketing/Blocks", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const ICONS = [LayersIcon, PaletteIcon, ScanIcon, GaugeIcon, ServerIcon, LockIcon]

export const Features: Story = {
  render: () => (
    <FeatureGrid
      eyebrow="Why Glow"
      title="One system, every app"
      description="Everything a GFS front end needs, decided once."
      variant="card"
      features={FEATURES.map((f, i) => {
        const Icon = ICONS[i % ICONS.length]
        return { ...f, icon: <Icon /> }
      })}
    />
  ),
}

export const LogosStatic: Story = {
  name: "Logo cloud — grid",
  render: () => <LogoCloud title="Moving parcels for" logos={LOGOS} />,
}

export const LogosMarquee: Story = {
  name: "Logo cloud — carousel",
  render: () => (
    <LogoCloud title="Moving parcels for" layout="marquee" tone="muted" logos={LOGOS} speed={30} />
  ),
}

export const Stats: Story = {
  render: () => (
    <StatsBand
      tone="inverted"
      divided
      metrics={[
        { value: "3", label: "Proxies consolidated", hint: "In two working days" },
        { value: "1", label: "Test runner", hint: "Vitest, everywhere" },
        { value: "41s", label: "Build time", hint: "Down from 2m 51s" },
      ]}
    />
  ),
}

export const TestimonialFeatured: Story = {
  name: "Testimonial — featured",
  render: () => <Testimonial layout="featured" tone="muted" quotes={QUOTES} />,
}

export const TestimonialWall: Story = {
  name: "Testimonial — grid",
  render: () => (
    <Testimonial
      eyebrow="Customers"
      title="What the team says"
      quotes={[...QUOTES, ...QUOTES.slice(0, 3)]}
    />
  ),
}

export const Split: Story = {
  render: () => (
    <>
      <SplitSection
        eyebrow="Tokens"
        title="Change the palette in one file"
        description="Components carry no raw colours and no dark: variants, so re-theming the whole estate is a single edit."
        actions={
          <Button variant="outline">
            See the tokens <ArrowRightIcon />
          </Button>
        }
        media={
          <BrowserFrame url="glow/tokens">
            <FakeShot label="Tokens" />
          </BrowserFrame>
        }
      />
      <SplitSection
        tone="muted"
        mediaSide="start"
        eyebrow="Storybook"
        title="Every state, both themes, side by side"
        description="The theme toolbar renders light and dark together, so a contrast regression is visible before it ships."
        media={
          <BrowserFrame url="localhost:6006">
            <FakeShot label="Storybook" />
          </BrowserFrame>
        }
      />
    </>
  ),
}

export const Questions: Story = {
  render: () => (
    <Faq
      layout="split"
      eyebrow="Support"
      title="Questions"
      items={[
        {
          question: "Does it work with the App Router?",
          answer:
            "Yes — that is the only target. Blocks are Server Components; only the interactive pieces ship JavaScript.",
        },
        {
          question: "Can we eject a component?",
          answer:
            "Yes. npx shadcn@latest add <origin>/r/button.json copies the source into your app, still wired to the Glow tokens.",
        },
        {
          question: "What about existing apps?",
          answer:
            "Install @glow/ui, import the stylesheet and wrap the layout in GlowProvider. Adopt components one screen at a time.",
        },
        {
          question: "How do we change the brand colour?",
          answer:
            "Edit the lime ramp in globals.css and run pnpm check:contrast. Nothing else needs to change.",
        },
      ]}
      footer={<Button variant="outline">Talk to an engineer</Button>}
    />
  ),
}

export const Cta: Story = {
  name: "CTA — band",
  render: () => (
    <CtaSection
      backdrop="glow"
      title="Consolidate your estate"
      description="Two days, one part-time developer, three proxies. Start with a review."
      actions={
        <>
          <Button size="lg">Book a review</Button>
          <Button size="lg" variant="outline">
            Read the deck
          </Button>
        </>
      }
      footnote="No commitment."
    />
  ),
}

export const CtaPanel: Story = {
  name: "CTA — panel",
  render: () => (
    <CtaSection
      layout="panel"
      backdrop="both"
      title="Start your next app finished"
      description="One stylesheet, one provider, one import path."
      actions={<Button size="lg">Get started</Button>}
    />
  ),
}

export const CtaSplit: Story = {
  name: "CTA — split",
  render: () => (
    <CtaSection
      layout="split"
      tone="muted"
      title="Still weighing it up?"
      description="Take the Storybook for a spin — every component, both themes."
      actions={<Button>Open Storybook</Button>}
    />
  ),
}
