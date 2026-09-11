import * as React from "react"

import { cn } from "../lib/utils"
import { Container, Section } from "./section"
import { Reveal } from "./motion"

export type LogoCloudProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Line above the logos: "Trusted by teams shipping 40m parcels a year". */
  title?: React.ReactNode
  /**
   * One element per customer. Supply the logo however you like — an SVG,
   * `next/image`, or plain text. They are wrapped for you.
   */
  logos: React.ReactNode[]
  /**
   * "grid"     — a static, wrapping row. Accessible and print-friendly. Default.
   * "marquee"  — a continuous scroll. Best with 8+ logos; pauses on hover and
   *              stops entirely for visitors who prefer reduced motion.
   */
  layout?: "grid" | "marquee"
  tone?: "default" | "muted" | "inverted"
  /** Seconds for one full marquee pass. Longer = slower. Default 40. */
  speed?: number
  /**
   * Drain the colour from logos and restore it on hover, so a row of mismatched
   * brand colours reads as one band. Default true.
   */
  desaturate?: boolean
}

function LogoItem({
  children,
  desaturate,
}: {
  children: React.ReactNode
  desaturate: boolean
}) {
  return (
    <div
      className={cn(
        "text-muted-foreground flex h-10 shrink-0 items-center justify-center",
        "[&_img]:h-full [&_img]:w-auto [&_img]:object-contain",
        "[&_svg]:h-full [&_svg]:w-auto",
        desaturate &&
          "opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
      )}
    >
      {children}
    </div>
  )
}

/**
 * The customer / partner logo band.
 *
 * ```tsx
 * <LogoCloud
 *   title="Moving parcels for"
 *   layout="marquee"
 *   logos={[<DpdLogo key="dpd" />, <EvriLogo key="evri" />, …]}
 * />
 * ```
 *
 * Give every logo a `key` — they are rendered as a list, and the marquee
 * renders the set twice.
 */
function LogoCloud({
  className,
  title,
  logos,
  layout = "grid",
  tone = "default",
  speed = 40,
  desaturate = true,
  ...props
}: LogoCloudProps) {
  return (
    <Section
      data-slot="logo-cloud"
      tone={tone}
      size="sm"
      className={cn("overflow-hidden", className)}
      bare
      {...props}
    >
      <Container width="wide">
        {title ? (
          <Reveal>
            <p className="text-muted-foreground eyebrow mb-8 text-center">{title}</p>
          </Reveal>
        ) : null}
      </Container>

      {layout === "marquee" ? (
        <div
          className={cn(
            "animate-marquee-paused relative flex overflow-hidden",
            // Fade both ends so logos do not collide with the viewport edge.
            "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          )}
        >
          <div
            className="animate-marquee flex w-max shrink-0 items-center gap-14 pr-14 sm:gap-20 sm:pr-20"
            style={{ "--marquee-duration": `${speed}s` } as React.CSSProperties}
          >
            {logos.map((logo, i) => (
              <LogoItem key={i} desaturate={desaturate}>
                {logo}
              </LogoItem>
            ))}
            {/* The duplicate that makes the loop seamless. Hidden from AT so the
                list is not announced twice. */}
            {logos.map((logo, i) => (
              <div key={`dup-${i}`} aria-hidden>
                <LogoItem desaturate={desaturate}>{logo}</LogoItem>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <Container width="wide">
          <Reveal>
            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8 sm:gap-x-16">
              {logos.map((logo, i) => (
                <LogoItem key={i} desaturate={desaturate}>
                  {logo}
                </LogoItem>
              ))}
            </div>
          </Reveal>
        </Container>
      )}
    </Section>
  )
}

export { LogoCloud }
