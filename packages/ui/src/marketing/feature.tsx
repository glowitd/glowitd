import * as React from "react"

import { cn } from "../lib/utils"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type FeatureCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** A "Read more" link or similar. */
  action?: React.ReactNode
  /**
   * "plain"  — no border, for dense grids of many small features. Default.
   * "card"   — a bordered surface, for 3–6 larger features.
   */
  variant?: "plain" | "card"
}

/** One feature. Usually rendered by `FeatureGrid`, but usable on its own. */
function FeatureCard({
  className,
  icon,
  title,
  description,
  action,
  variant = "plain",
  ...props
}: FeatureCardProps) {
  return (
    <div
      data-slot="feature-card"
      className={cn(
        "flex flex-col gap-3",
        variant === "card" && "bg-card border-border rounded-xl border p-6",
        className
      )}
      {...props}
    >
      {icon ? (
        <div className="bg-accent text-accent-foreground flex size-10 items-center justify-center rounded-lg [&_svg]:size-5">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-semibold">{title}</h3>
      {description ? (
        <p className="text-muted-foreground text-sm text-pretty">{description}</p>
      ) : null}
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  )
}

export type FeatureGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  features: FeatureCardProps[]
  /** Default 3. Use 2 for long descriptions, 4 for short ones. */
  columns?: 2 | 3 | 4
  variant?: FeatureCardProps["variant"]
  align?: "start" | "center"
  tone?: "default" | "muted" | "inverted"
}

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const

/**
 * The workhorse "what it does" section.
 *
 * ```tsx
 * <FeatureGrid
 *   eyebrow="Why Glow"
 *   title="One system, every app"
 *   columns={3}
 *   variant="card"
 *   features={[
 *     { icon: <LayersIcon />, title: "One import path", description: "…" },
 *     …
 *   ]}
 * />
 * ```
 */
function FeatureGrid({
  className,
  eyebrow,
  title,
  description,
  features,
  columns = 3,
  variant = "plain",
  align = "start",
  tone = "default",
  ...props
}: FeatureGridProps) {
  return (
    <Section data-slot="feature-grid" tone={tone} className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align={align}
          className="mb-14"
        />
      ) : null}
      <Stagger className={cn("grid gap-8", COLUMNS[columns])}>
        {features.map((feature, i) => (
          <StaggerItem key={i}>
            <FeatureCard {...feature} variant={feature.variant ?? variant} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { FeatureCard, FeatureGrid }
