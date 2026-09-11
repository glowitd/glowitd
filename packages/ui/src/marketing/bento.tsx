import * as React from "react"

import { cn } from "../lib/utils"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type BentoSpan = "1x1" | "2x1" | "1x2" | "2x2" | "3x1"

export type BentoCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** A screenshot, chart or illustration. Fills the bottom of the tile. */
  media?: React.ReactNode
  action?: React.ReactNode
  /**
   * How many columns × rows this tile occupies on large screens. Everything
   * collapses to a single column on small ones.
   */
  span?: BentoSpan
  /** Lift the tile with the brand accent. Use on at most one per grid. */
  featured?: boolean
}

const SPAN: Record<BentoSpan, string> = {
  "1x1": "lg:col-span-1 lg:row-span-1",
  "2x1": "lg:col-span-2 lg:row-span-1",
  "1x2": "lg:col-span-1 lg:row-span-2",
  "2x2": "lg:col-span-2 lg:row-span-2",
  "3x1": "lg:col-span-3 lg:row-span-1",
}

/** One tile of a `BentoGrid`. */
function BentoCard({
  className,
  eyebrow,
  title,
  description,
  media,
  action,
  span = "1x1",
  featured = false,
  ...props
}: BentoCardProps) {
  return (
    <div
      data-slot="bento-card"
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border p-6",
        featured ? "border-primary/40 bg-card ring-primary/10 ring-1" : "border-border bg-card",
        SPAN[span],
        className
      )}
      {...props}
    >
      <div className="flex flex-col gap-2">
        {eyebrow ? <p className="eyebrow text-brand">{eyebrow}</p> : null}
        <h3 className="text-lg font-semibold text-balance">{title}</h3>
        {description ? (
          <p className="text-muted-foreground max-w-prose text-sm text-pretty">{description}</p>
        ) : null}
      </div>

      {action ? <div className="mt-4">{action}</div> : null}

      {media ? (
        // Bleeds to the tile's edges so screenshots read as part of the surface.
        <div className="relative -mx-6 -mb-6 mt-6 flex-1 overflow-hidden [&_img]:size-full [&_img]:object-cover">
          {media}
        </div>
      ) : null}
    </div>
  )
}

export type BentoGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items: BentoCardProps[]
  /** Grid width in columns on large screens. Default 3. */
  columns?: 2 | 3 | 4
  align?: "start" | "center"
  tone?: "default" | "muted" | "inverted"
}

const COLUMNS = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
} as const

/**
 * A mixed-size feature grid. Vary the `span` of each tile so the layout has a
 * focal point — a common shape is one `2x2` and the rest `1x1`.
 *
 * ```tsx
 * <BentoGrid
 *   eyebrow="The system"
 *   title="Everything in one place"
 *   items={[
 *     { title: "One import path", span: "2x1", description: "…" },
 *     { title: "Tokens, not hex", span: "1x2", description: "…", media: <Swatches /> },
 *     { title: "Storybook", description: "…" },
 *   ]}
 * />
 * ```
 *
 * Rows are a fixed height on large screens so `1x2` and `2x2` tiles line up.
 */
function BentoGrid({
  className,
  eyebrow,
  title,
  description,
  items,
  columns = 3,
  align = "start",
  tone = "default",
  ...props
}: BentoGridProps) {
  return (
    <Section data-slot="bento-grid" tone={tone} width="wide" className={className} {...props}>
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
        className={cn("grid gap-4 sm:grid-cols-2", COLUMNS[columns], "lg:auto-rows-[13rem]")}
      >
        {items.map((item, i) => (
          <StaggerItem key={i} className={cn("min-h-56", SPAN[item.span ?? "1x1"])}>
            <BentoCard {...item} span="1x1" className="h-full" />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { BentoCard, BentoGrid }
