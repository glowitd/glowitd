import type { Meta, StoryObj } from "@storybook/react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../src/components/carousel"
import { Section, SectionHeading } from "../../src/marketing/section"
import { TestimonialCard } from "../../src/marketing/testimonial"
import { LogoCloud } from "../../src/marketing/logo-cloud"
import { LOGOS, QUOTES } from "./_fixtures"

const meta: Meta = { title: "Marketing/Carousel", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/**
 * Two different things are called a "carousel", and they want different mechanics:
 *
 * - A **logo band** should scroll continuously and never need a click.
 *   `LogoCloud layout="marquee"` does that with pure CSS — no JavaScript, no
 *   library, and it pauses on hover and for reduced-motion visitors.
 * - **Content** the visitor should actually read wants explicit controls, drag,
 *   and keyboard support. That is `Carousel` (embla).
 */

export const LogoMarquee: Story = {
  name: "Logos — continuous",
  render: () => (
    <LogoCloud title="Trusted by teams at" layout="marquee" logos={LOGOS} speed={30} />
  ),
}

export const TestimonialCarousel: Story = {
  name: "Content — with controls",
  render: () => (
    <Section tone="muted" width="wide">
      <SectionHeading
        eyebrow="Customers"
        title="What the team says"
        align="center"
        className="mb-12"
      />
      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-full max-w-5xl">
        <CarouselContent className="-ml-4">
          {[...QUOTES, ...QUOTES].map((quote, i) => (
            <CarouselItem key={i} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
              <TestimonialCard quote={quote} className="h-full" />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </Section>
  ),
}
