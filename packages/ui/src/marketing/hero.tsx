import * as React from "react"

import { cn } from "../lib/utils"
import { Eyebrow } from "../components/eyebrow"
import { Container, Section } from "./section"
import { GlowBackdrop, GridBackdrop } from "./backdrop"
import { Reveal } from "./motion"

export type HeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons. Put the primary action first. */
  actions?: React.ReactNode
  /** A screenshot, illustration or video. You supply the element — `next/image`,
   *  `<img>`, an SVG, a `<BrowserFrame>`, anything. */
  media?: React.ReactNode
  /** Small print under the actions: "No card required", a rating, a logo row. */
  footnote?: React.ReactNode
  /**
   * "centered" — headline centred, media below. The default; works everywhere.
   * "split"    — copy left, media right. Best when the media is a product shot.
   */
  layout?: "centered" | "split"
  tone?: "default" | "muted" | "inverted"
  /** Decorative background. "none" for a plain band. */
  backdrop?: "grid" | "glow" | "both" | "none"
  size?: "default" | "lg"
  /**
   * Animate the hero in on load. Off by default and it should usually stay off:
   * the hero is above the fold and almost always the LCP element, and an
   * entrance animation server-renders it invisible until JavaScript runs.
   */
  animate?: boolean
}

/**
 * The top of a marketing page. One per page, and it owns the `h1`.
 *
 * ```tsx
 * <Hero
 *   eyebrow="Now generally available"
 *   title={<>Ship on a Friday. <span className="text-brand">Roll back by lunch.</span></>}
 *   description="Every branch gets a preview URL, and promoting ships the build you already reviewed."
 *   actions={<>
 *     <Button size="lg">Start free</Button>
 *     <Button size="lg" variant="outline">Read the docs</Button>
 *   </>}
 *   media={<BrowserFrame><Image src={shot} alt="The dashboard" /></BrowserFrame>}
 * />
 * ```
 */
function Hero({
  className,
  eyebrow,
  title,
  description,
  actions,
  media,
  footnote,
  layout = "centered",
  tone = "default",
  backdrop = "none",
  size = "default",
  animate = false,
  ...props
}: HeroProps) {
  const still = !animate
  const copy = (
    <div
      className={cn(
        "flex flex-col gap-6",
        layout === "centered" ? "mx-auto max-w-3xl items-center text-center" : "max-w-xl"
      )}
    >
      {eyebrow ? (
        <Reveal disabled={still}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
      ) : null}

      <Reveal disabled={still} delay={0.05}>
        <h1
          className={cn(
            "font-semibold text-balance",
            size === "lg"
              ? "text-display-md sm:text-display-lg lg:text-display-xl"
              : "text-display-sm sm:text-display-md lg:text-display-lg"
          )}
        >
          {title}
        </h1>
      </Reveal>

      {description ? (
        <Reveal disabled={still} delay={0.1}>
          <p
            className={cn(
              "text-muted-foreground text-lg text-pretty",
              layout === "centered" ? "mx-auto max-w-2xl" : "max-w-xl"
            )}
          >
            {description}
          </p>
        </Reveal>
      ) : null}

      {actions ? (
        <Reveal disabled={still} delay={0.15}>
          <div
            className={cn(
              "flex flex-wrap gap-3",
              layout === "centered" ? "justify-center" : "justify-start"
            )}
          >
            {actions}
          </div>
        </Reveal>
      ) : null}

      {footnote ? (
        <Reveal disabled={still} delay={0.2}>
          <div className="text-muted-foreground text-sm">{footnote}</div>
        </Reveal>
      ) : null}
    </div>
  )

  return (
    <Section
      data-slot="hero"
      tone={tone}
      size={size === "lg" ? "lg" : "default"}
      className={cn("overflow-hidden", className)}
      bare
      {...props}
    >
      {backdrop === "grid" || backdrop === "both" ? <GridBackdrop /> : null}
      {backdrop === "glow" || backdrop === "both" ? <GlowBackdrop position="top" /> : null}

      <Container width="wide">
        {layout === "split" ? (
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {copy}
            {media ? (
              <Reveal disabled={still} from="right" delay={0.1} className="min-w-0">
                {media}
              </Reveal>
            ) : null}
          </div>
        ) : (
          <>
            {copy}
            {media ? (
              <Reveal disabled={still} delay={0.25} className="mt-14 sm:mt-20">
                {media}
              </Reveal>
            ) : null}
          </>
        )}
      </Container>
    </Section>
  )
}

export { Hero }
