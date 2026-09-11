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
      eyebrow="Why Acme"
      title="Deployment, without the ceremony"
      description="Everything a team needs to ship, and nothing it does not."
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
  render: () => <LogoCloud title="Trusted by teams at" logos={LOGOS} />,
}

export const LogosMarquee: Story = {
  name: "Logo cloud — carousel",
  render: () => (
    <LogoCloud title="Trusted by teams at" layout="marquee" tone="muted" logos={LOGOS} speed={30} />
  ),
}

export const Stats: Story = {
  render: () => (
    <StatsBand
      tone="inverted"
      divided
      metrics={[
        { value: "4s", label: "Median rollback", hint: "No rebuild required" },
        { value: "12×", label: "Deploy frequency", hint: "Versus their old pipeline" },
        { value: "41s", label: "Median build", hint: "Down from 2m 51s" },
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
        eyebrow="Zero config"
        title="It works out your build for you"
        description="Connect a repository and Acme infers the framework, the build command and the output directory."
        actions={
          <Button variant="outline">
            See supported frameworks <ArrowRightIcon />
          </Button>
        }
        media={
          <BrowserFrame url="app.acme.com/settings/build">
            <FakeShot label="Build settings" />
          </BrowserFrame>
        }
      />
      <SplitSection
        tone="muted"
        mediaSide="start"
        eyebrow="Previews"
        title="Every branch, its own URL"
        description="Reviewers open a link and see the real thing, with the same runtime and the same data as production."
        media={
          <BrowserFrame url="feat-checkout.acme.app">
            <FakeShot label="Preview" />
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
          question: "Which frameworks are supported?",
          answer:
            "Anything with a build command and an output directory. Next.js, Astro, SvelteKit and Remix are detected automatically.",
        },
        {
          question: "What happens when a build fails?",
          answer:
            "The previous deployment keeps serving traffic. A failed build never replaces a working one.",
        },
        {
          question: "Can we bring our own CI?",
          answer:
            "Yes. Build on your own runners and push the artefact to Acme, or let Acme build it. Both are supported on every plan.",
        },
        {
          question: "How does rollback work?",
          answer:
            "Every deployment stays addressable, so promoting an older one is a pointer change rather than a rebuild.",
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
      title="Start shipping on Fridays"
      description="Connect a repository and deploy in under a minute. No card required."
      actions={
        <>
          <Button size="lg">Start free</Button>
          <Button size="lg" variant="outline">
            Read the docs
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
      title="Start your next project on Acme"
      description="Connect a repository and deploy in under a minute."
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
      description="Deploy a sample project and see a preview URL in under a minute."
      actions={<Button>Deploy a sample</Button>}
    />
  ),
}
