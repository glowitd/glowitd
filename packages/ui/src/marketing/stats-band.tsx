import * as React from "react"

import { cn } from "../lib/utils"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type MetricProps = React.ComponentProps<"div"> & {
  /** The number itself. Pre-format it — "1,284", "99.98%", "41s". */
  value: React.ReactNode
  label: React.ReactNode
  /** One line of context under the label. */
  hint?: React.ReactNode
}

/** One headline number. `Stat` is the app-side equivalent; this one is bigger. */
function Metric({ className, value, label, hint, ...props }: MetricProps) {
  return (
    <div data-slot="metric" className={cn("flex flex-col gap-1", className)} {...props}>
      <p className="text-display-sm sm:text-display-md font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="text-sm font-medium">{label}</p>
      {hint ? <p className="text-muted-foreground text-sm text-pretty">{hint}</p> : null}
    </div>
  )
}

export type StatsBandProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  metrics: MetricProps[]
  columns?: 2 | 3 | 4
  align?: "start" | "center"
  tone?: "default" | "muted" | "inverted"
  /** Hairlines between the metrics. Good on a plain band, noisy inside a card. */
  divided?: boolean
}

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
} as const

/**
 * A row of proof numbers.
 *
 * ```tsx
 * <StatsBand
 *   tone="inverted"
 *   metrics={[
 *     { value: "4s", label: "Median rollback", hint: "No rebuild required" },
 *     { value: "12×", label: "Deploy frequency", hint: "Versus their old pipeline" },
 *     { value: "41s", label: "Median build", hint: "Down from 2m 51s" },
 *   ]}
 * />
 * ```
 */
function StatsBand({
  className,
  eyebrow,
  title,
  description,
  metrics,
  columns = 3,
  align = "start",
  tone = "default",
  divided = false,
  ...props
}: StatsBandProps) {
  return (
    <Section data-slot="stats-band" tone={tone} className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align={align}
          className="mb-14"
        />
      ) : null}
      <Stagger
        className={cn(
          "grid gap-10",
          COLUMNS[columns],
          divided && "sm:divide-border sm:gap-0 sm:divide-x",
          align === "center" && "text-center"
        )}
      >
        {metrics.map((metric, i) => (
          <StaggerItem key={i} className={cn(divided && "sm:px-8 sm:first:pl-0 sm:last:pr-0")}>
            <Metric {...metric} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { Metric, StatsBand }
