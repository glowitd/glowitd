"use client"

import * as React from "react"
import { CheckIcon, MinusIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { useOverflows } from "../lib/use-overflows"
import { Badge } from "../components/badge"
import { Separator } from "../components/separator"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type PricingPeriod = "monthly" | "annual"

export type PricingTier = {
  name: React.ReactNode
  /** One line: who this tier is for. */
  description?: React.ReactNode
  /**
   * Either a fixed price ("Free", "Custom") or one per period. When you supply
   * both periods, `PricingTable` shows the billing toggle.
   */
  price: React.ReactNode | Record<PricingPeriod, React.ReactNode>
  /** "per user / month". Rendered small, next to the price. */
  unit?: React.ReactNode
  /** Shown under the price when annual is selected — "billed £290 yearly". */
  annualNote?: React.ReactNode
  features: React.ReactNode[]
  /** The tier's button. You supply it, so it can link wherever you need. */
  action?: React.ReactNode
  /** Lift this tier visually. Set on exactly one. */
  featured?: boolean
  /** Ribbon text on the featured tier. Default "Most popular". */
  badge?: React.ReactNode
}

function priceFor(price: PricingTier["price"], period: PricingPeriod): React.ReactNode {
  if (price && typeof price === "object" && !React.isValidElement(price)) {
    return (price as Record<PricingPeriod, React.ReactNode>)[period]
  }
  return price as React.ReactNode
}

function hasBothPeriods(tiers: PricingTier[]) {
  return tiers.some(
    (t) =>
      t.price &&
      typeof t.price === "object" &&
      !React.isValidElement(t.price) &&
      "monthly" in (t.price as object) &&
      "annual" in (t.price as object)
  )
}

/* -------------------------------------------------------------------------
   BillingToggle
   ---------------------------------------------------------------------- */

export type BillingToggleProps = {
  value: PricingPeriod
  onValueChange: (value: PricingPeriod) => void
  /** Shown beside "Annual" — "Save 20%". */
  annualNote?: React.ReactNode
  className?: string
}

/** Monthly / annual switch. Rendered by `PricingTable`; exported for custom layouts. */
function BillingToggle({ value, onValueChange, annualNote, className }: BillingToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn("bg-muted inline-flex items-center gap-1 rounded-full p-1", className)}
    >
      {(["monthly", "annual"] as const).map((period) => (
        <button
          key={period}
          type="button"
          role="radio"
          aria-checked={value === period}
          onClick={() => onValueChange(period)}
          className={cn(
            "focus-visible:ring-ring flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
            value === period
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {period === "monthly" ? "Monthly" : "Annual"}
          {period === "annual" && annualNote ? (
            <Badge variant="success" className="px-1.5 py-0 text-[10px]">
              {annualNote}
            </Badge>
          ) : null}
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------
   PricingCard
   ---------------------------------------------------------------------- */

function PricingCard({
  tier,
  period,
  className,
}: {
  tier: PricingTier
  period: PricingPeriod
  className?: string
}) {
  return (
    <div
      data-slot="pricing-card"
      data-featured={tier.featured || undefined}
      className={cn(
        "relative flex h-full flex-col rounded-xl border p-6",
        tier.featured
          ? "border-primary bg-card shadow-lg ring-primary/20 ring-1"
          : "border-border bg-card",
        className
      )}
    >
      {tier.featured ? (
        <Badge className="absolute -top-3 left-6">{tier.badge ?? "Most popular"}</Badge>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <h3 className="text-base font-semibold">{tier.name}</h3>
        {tier.description ? (
          <p className="text-muted-foreground text-sm text-pretty">{tier.description}</p>
        ) : null}
      </div>

      <div className="mt-6 flex items-baseline gap-1.5">
        <span className="text-display-xs font-semibold tracking-tight tabular-nums">
          {priceFor(tier.price, period)}
        </span>
        {tier.unit ? <span className="text-muted-foreground text-sm">{tier.unit}</span> : null}
      </div>
      {period === "annual" && tier.annualNote ? (
        <p className="text-muted-foreground mt-1 text-xs">{tier.annualNote}</p>
      ) : null}

      {tier.action ? <div className="mt-6 [&>*]:w-full">{tier.action}</div> : null}

      <Separator className="my-6" />

      <ul className="flex flex-1 flex-col gap-3">
        {tier.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <CheckIcon className="text-brand mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="text-pretty">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------
   PricingTable
   ---------------------------------------------------------------------- */

export type PricingTableProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  tiers: PricingTier[]
  /** Starting period. Default "monthly". */
  defaultPeriod?: PricingPeriod
  /** Badge beside "Annual" in the toggle — "Save 20%". */
  annualNote?: React.ReactNode
  /** Force the toggle off even when tiers carry both periods. */
  showToggle?: boolean
  tone?: "default" | "muted" | "inverted"
  /** Anything under the grid — a note about VAT, or an enterprise link. */
  footer?: React.ReactNode
}

/**
 * Pricing tiers, with an optional monthly/annual toggle.
 *
 * Give a tier `price: { monthly: "£29", annual: "£24" }` and the toggle appears
 * automatically. Give it `price: "Custom"` and it stays fixed.
 *
 * ```tsx
 * <PricingTable
 *   title="Simple pricing"
 *   annualNote="Save 20%"
 *   tiers={[
 *     { name: "Starter", price: { monthly: "£0", annual: "£0" }, unit: "/month",
 *       features: ["1 project", "Community support"], action: <Button variant="outline">Start free</Button> },
 *     { name: "Team", price: { monthly: "£29", annual: "£24" }, unit: "/user/month",
 *       annualNote: "billed £288 yearly", featured: true,
 *       features: ["Unlimited projects", "SSO", "Priority support"], action: <Button>Start a trial</Button> },
 *     { name: "Enterprise", price: "Custom",
 *       features: ["Dedicated support", "Custom SLAs"], action: <Button variant="outline">Talk to sales</Button> },
 *   ]}
 * />
 * ```
 */
function PricingTable({
  className,
  eyebrow,
  title,
  description,
  tiers,
  defaultPeriod = "monthly",
  annualNote,
  showToggle,
  tone = "default",
  footer,
  ...props
}: PricingTableProps) {
  const [period, setPeriod] = React.useState<PricingPeriod>(defaultPeriod)
  const toggle = showToggle ?? hasBothPeriods(tiers)

  return (
    <Section data-slot="pricing-table" tone={tone} width="wide" className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          className="mb-10"
        />
      ) : null}

      {toggle ? (
        <div className="mb-12 flex justify-center">
          <BillingToggle value={period} onValueChange={setPeriod} annualNote={annualNote} />
        </div>
      ) : null}

      <Stagger
        className={cn(
          "grid items-stretch gap-6",
          tiers.length === 2 && "sm:grid-cols-2",
          tiers.length === 3 && "lg:grid-cols-3",
          tiers.length >= 4 && "sm:grid-cols-2 xl:grid-cols-4"
        )}
      >
        {tiers.map((tier, i) => (
          <StaggerItem key={i} className="h-full">
            <PricingCard tier={tier} period={period} />
          </StaggerItem>
        ))}
      </Stagger>

      {footer ? (
        <p className="text-muted-foreground mt-10 text-center text-sm">{footer}</p>
      ) : null}
    </Section>
  )
}

/* -------------------------------------------------------------------------
   ComparisonTable
   ---------------------------------------------------------------------- */

export type ComparisonRow = {
  label: React.ReactNode
  /**
   * One entry per plan, in the same order as `plans`.
   * `true` renders a tick, `false` a dash, anything else renders as-is.
   */
  values: (boolean | React.ReactNode)[]
}

export type ComparisonGroup = {
  title: React.ReactNode
  rows: ComparisonRow[]
}

export type ComparisonTableProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  plans: React.ReactNode[]
  /** Index of the plan to highlight — usually the same one you featured above. */
  featuredIndex?: number
  groups: ComparisonGroup[]
  tone?: "default" | "muted" | "inverted"
}

function Cell({ value }: { value: boolean | React.ReactNode }) {
  if (value === true) {
    return (
      <>
        <CheckIcon className="text-brand mx-auto size-4" aria-hidden />
        <span className="sr-only">Included</span>
      </>
    )
  }
  if (value === false) {
    return (
      <>
        <MinusIcon className="text-muted-foreground mx-auto size-4" aria-hidden />
        <span className="sr-only">Not included</span>
      </>
    )
  }
  return <span className="text-sm">{value}</span>
}

/**
 * The detailed feature matrix that sits under `PricingTable`.
 * Scrolls horizontally on small screens rather than shrinking the text.
 */
function ComparisonTable({
  className,
  eyebrow,
  title,
  description,
  plans,
  featuredIndex,
  groups,
  tone = "default",
  ...props
}: ComparisonTableProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  // The matrix scrolls sideways on a phone; while it does, it is a Tab stop.
  const overflows = useOverflows(scrollRef, "x")
  return (
    <Section data-slot="comparison-table" tone={tone} width="wide" className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          className="mb-12"
        />
      ) : null}

      <div
        ref={scrollRef}
        tabIndex={overflows ? 0 : undefined}
        aria-label={overflows ? (typeof title === "string" ? title : "Plan comparison") : undefined}
        role={overflows ? "region" : undefined}
        // `relative`, so the sr-only text in its cells is clipped with them and
        // does not widen the page.
        className="relative overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <table className="w-full min-w-2xl border-collapse text-left">
          <thead>
            <tr>
              <th scope="col" className="w-2/5 pb-4">
                <span className="sr-only">Feature</span>
              </th>
              {plans.map((plan, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    "px-4 pb-4 text-center text-sm font-semibold",
                    i === featuredIndex && "text-brand"
                  )}
                >
                  {plan}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group, gi) => (
            <tbody key={gi}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={plans.length + 1}
                  className="border-border eyebrow text-muted-foreground border-t pt-8 pb-3 text-left"
                >
                  {group.title}
                </th>
              </tr>
              {group.rows.map((row, ri) => (
                <tr key={ri} className="border-border border-t">
                  <th scope="row" className="py-3 pr-4 text-sm font-normal">
                    {row.label}
                  </th>
                  {row.values.map((value, vi) => (
                    <td
                      key={vi}
                      className={cn(
                        "px-4 py-3 text-center",
                        vi === featuredIndex && "bg-accent/40"
                      )}
                    >
                      <Cell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </Section>
  )
}

export { BillingToggle, ComparisonTable, PricingCard, PricingTable }
