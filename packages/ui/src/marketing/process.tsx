import * as React from "react"

import { cn } from "../lib/utils"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type ProcessStep = {
  /** Overrides the automatic 01, 02, 03 numbering. */
  marker?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Anything extra — a screenshot, a code sample, a link. */
  detail?: React.ReactNode
}

export type ProcessStepsProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  steps: ProcessStep[]
  /**
   * "timeline"   — a vertical rail with connected markers. Best for 3–6 steps
   *                that happen in order. Default.
   * "horizontal" — steps side by side. Best for exactly 3 or 4 short steps.
   */
  layout?: "timeline" | "horizontal"
  tone?: "default" | "muted" | "inverted"
}

const pad = (n: number) => String(n + 1).padStart(2, "0")

/**
 * "How it works" — an ordered set of steps. Renders as an `<ol>`, so screen
 * readers announce the order.
 *
 * ```tsx
 * <ProcessSteps
 *   eyebrow="How it works"
 *   title="Three proxies, two days"
 *   steps={[
 *     { title: "Audit the estate", description: "…" },
 *     { title: "Extract the shared framework", description: "…" },
 *     { title: "Fold the proxies in", description: "…" },
 *   ]}
 * />
 * ```
 */
function ProcessSteps({
  className,
  eyebrow,
  title,
  description,
  steps,
  layout = "timeline",
  tone = "default",
  ...props
}: ProcessStepsProps) {
  return (
    <Section data-slot="process-steps" tone={tone} className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align={layout === "horizontal" ? "center" : "start"}
          className="mb-14"
        />
      ) : null}

      {layout === "horizontal" ? (
        <Stagger as="ol" className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, i) => (
            <StaggerItem key={i} as="li" className="flex flex-col gap-3">
              <span className="border-border text-brand flex size-10 items-center justify-center rounded-full border font-mono text-sm font-medium">
                {step.marker ?? pad(i)}
              </span>
              <h3 className="text-base font-semibold">{step.title}</h3>
              {step.description ? (
                <p className="text-muted-foreground text-sm text-pretty">{step.description}</p>
              ) : null}
              {step.detail}
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <Stagger as="ol" className="relative flex flex-col">
          {steps.map((step, i) => (
            <StaggerItem key={i} as="li" className="relative flex gap-6 pb-10 last:pb-0">
              {/* The rail. Stops at the last marker rather than running past it. */}
              {i < steps.length - 1 ? (
                <span
                  aria-hidden
                  className="bg-border absolute top-10 bottom-0 left-5 w-px -translate-x-1/2"
                />
              ) : null}
              <span className="border-border bg-background text-brand relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-medium">
                {step.marker ?? pad(i)}
              </span>
              <div className="flex min-w-0 flex-col gap-2 pt-1.5">
                <h3 className="text-base font-semibold">{step.title}</h3>
                {step.description ? (
                  <p className="text-muted-foreground max-w-2xl text-sm text-pretty">
                    {step.description}
                  </p>
                ) : null}
                {step.detail ? <div className="pt-2">{step.detail}</div> : null}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </Section>
  )
}

export type TimelineEntry = {
  /** "March 2026", "v2.0". Rendered in the marker column. */
  date: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Highlight this entry — the current release, say. */
  current?: boolean
}

export type TimelineProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  entries: TimelineEntry[]
  tone?: "default" | "muted" | "inverted"
}

/**
 * A dated history — a changelog, a roadmap, a company story.
 * Use `ProcessSteps` instead when the items are instructions rather than events.
 */
function Timeline({
  className,
  eyebrow,
  title,
  description,
  entries,
  tone = "default",
  ...props
}: TimelineProps) {
  return (
    <Section data-slot="timeline" tone={tone} className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          className="mb-14"
        />
      ) : null}
      <Stagger as="ol" className="flex flex-col">
        {entries.map((entry, i) => (
          <StaggerItem
            key={i}
            as="li"
            className="relative grid gap-2 pb-10 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-8"
          >
            <p className="eyebrow text-muted-foreground sm:pt-1">{entry.date}</p>
            <div className="border-border relative flex flex-col gap-2 border-l pb-2 pl-6 sm:pl-8">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 left-0 size-2.5 -translate-x-1/2 rounded-full",
                  entry.current ? "bg-primary ring-primary/20 ring-4" : "bg-border"
                )}
              />
              <h3 className="text-base font-semibold">{entry.title}</h3>
              {entry.description ? (
                <p className="text-muted-foreground text-sm text-pretty">{entry.description}</p>
              ) : null}
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { ProcessSteps, Timeline }
