import * as React from "react"
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { cn } from "../lib/utils"

/**
 * A single headline metric. Group them in a `<div className="grid gap-4 sm:grid-cols-3">`.
 *
 * ```tsx
 * <Stat label="Proxies consolidated" value="3" trend={{ direction: "up", value: "+2 this week" }} />
 * ```
 */
function Stat({
  className,
  label,
  value,
  hint,
  trend,
  ...props
}: React.ComponentProps<"div"> & {
  label: React.ReactNode
  value: React.ReactNode
  hint?: React.ReactNode
  trend?: { direction: "up" | "down"; value: React.ReactNode; /** Set when up is bad. */ inverted?: boolean }
}) {
  const good = trend ? (trend.inverted ? trend.direction === "down" : trend.direction === "up") : true
  const TrendIcon = trend?.direction === "down" ? TrendingDownIcon : TrendingUpIcon

  return (
    <div
      data-slot="stat"
      className={cn("bg-card border-border rounded-lg border p-4", className)}
      {...props}
    >
      <p className="eyebrow text-muted-foreground">{label}</p>
      <p className="text-foreground mt-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      {trend ? (
        <p
          className={cn(
            "mt-1.5 flex items-center gap-1 text-xs font-medium tabular-nums",
            good ? "text-success" : "text-destructive"
          )}
        >
          <TrendIcon className="size-3.5" aria-hidden />
          {trend.value}
        </p>
      ) : null}
      {hint ? <p className="text-muted-foreground mt-1.5 text-xs">{hint}</p> : null}
    </div>
  )
}

export { Stat }
