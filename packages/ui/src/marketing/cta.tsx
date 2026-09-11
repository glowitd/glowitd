import * as React from "react"

import { cn } from "../lib/utils"
import { Eyebrow } from "../components/eyebrow"
import { Container, INVERTED_PANEL, Section } from "./section"
import { GlowBackdrop, GridBackdrop } from "./backdrop"
import { Reveal } from "./motion"

export type CtaSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  footnote?: React.ReactNode
  /**
   * "band"  — a full-width band, the default.
   * "panel" — a rounded card inset from the page, for the end of a long page.
   * "split" — copy left, actions right; compact, good between sections.
   */
  layout?: "band" | "panel" | "split"
  tone?: "default" | "muted" | "inverted"
  backdrop?: "grid" | "glow" | "both" | "none"
}

/**
 * The ask. Usually one per page at the bottom, sometimes a second, quieter one
 * mid-page (`layout="split"`, `tone="muted"`).
 *
 * ```tsx
 * <CtaSection
 *   layout="panel"
 *   tone="inverted"
 *   backdrop="glow"
 *   title="Start shipping on Fridays"
 *   description="Connect a repository and deploy in under a minute."
 *   actions={<Button size="lg">Start free</Button>}
 *   footnote="No card required."
 * />
 * ```
 */
function CtaSection({
  className,
  eyebrow,
  title,
  description,
  actions,
  footnote,
  layout = "band",
  tone = "inverted",
  backdrop = "none",
  ...props
}: CtaSectionProps) {
  const body = (
    <div
      className={cn(
        "flex flex-col gap-5",
        layout === "split" ? "max-w-xl items-start" : "mx-auto max-w-2xl items-center text-center"
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="text-display-xs sm:text-display-sm font-semibold text-balance">{title}</h2>
      {description ? (
        <p className="text-muted-foreground text-base text-pretty sm:text-lg">{description}</p>
      ) : null}
      {layout !== "split" && actions ? (
        <div className="flex flex-wrap justify-center gap-3 pt-1">{actions}</div>
      ) : null}
      {layout !== "split" && footnote ? (
        <p className="text-muted-foreground text-sm">{footnote}</p>
      ) : null}
    </div>
  )

  const inner =
    layout === "split" ? (
      <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        {body}
        {actions ? (
          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <div className="flex flex-wrap gap-3">{actions}</div>
            {footnote ? <p className="text-muted-foreground text-sm">{footnote}</p> : null}
          </div>
        ) : null}
      </div>
    ) : (
      body
    )

  // The panel layout renders its own rounded surface inside a plain section, so
  // the dark treatment does not run edge to edge.
  if (layout === "panel") {
    return (
      <Section data-slot="cta-section" tone="default" className={className} bare {...props}>
        <Container width="wide">
          <Reveal>
            <div
              className={cn(
                "relative isolate overflow-hidden rounded-2xl px-6 py-14 sm:px-12 sm:py-20",
                tone === "inverted" && INVERTED_PANEL,
                tone === "muted" && "bg-surface-raised border-border border",
                tone === "default" && "bg-card border-border border"
              )}
            >
              {backdrop === "grid" || backdrop === "both" ? <GridBackdrop /> : null}
              {backdrop === "glow" || backdrop === "both" ? (
                <GlowBackdrop position="bottom" intensity={26} />
              ) : null}
              {inner}
            </div>
          </Reveal>
        </Container>
      </Section>
    )
  }

  return (
    <Section
      data-slot="cta-section"
      tone={tone}
      className={cn("overflow-hidden", className)}
      bare
      {...props}
    >
      {backdrop === "grid" || backdrop === "both" ? <GridBackdrop /> : null}
      {backdrop === "glow" || backdrop === "both" ? <GlowBackdrop position="bottom" /> : null}
      <Container width="wide">
        <Reveal>{inner}</Reveal>
      </Container>
    </Section>
  )
}

export { CtaSection }
