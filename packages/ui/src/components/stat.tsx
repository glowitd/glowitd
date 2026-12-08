import * as React from "react"
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Sparkline } from "./sparkline"

/**
 * A single headline metric. Group them in a `<div className="grid gap-4 sm:grid-cols-3">`.
 *
 * `sparkline` draws the values behind the number as a line under it, coloured
 * by the trend's meaning: `text-success` when the trend is good,
 * `text-destructive` when it is bad (set `inverted` when going up is bad), and
 * `text-muted-foreground` with no trend. `Stat` stays a Server Component.
 *
 * ```tsx
 * <Stat
 *   label="Deployments today"
 *   value="248"
 *   trend={{ direction: "up", value: "+18%" }}
 *   sparkline={[180, 192, 175, 210, 204, 231, 248]}
 * />
 * ```
 */
function Stat({
  className,
  label,
  value,
  hint,
  trend,
  sparkline,
  ...props
}: React.ComponentProps<"div"> & {
  label: React.ReactNode
  value: React.ReactNode
  hint?: React.ReactNode
  trend?: { direction: "up" | "down"; value: React.ReactNode; /** Set when up is bad. */ inverted?: boolean }
  /**
   * The values behind `value`, oldest first, drawn as a line under it. The
   * line is hidden from screen readers: `value` and `trend` say what it shows.
   */
  sparkline?: readonly number[]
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
      {sparkline ? (
        <Sparkline
          aria-hidden
          data={sparkline}
          height={32}
          className={cn(
            "mt-3 w-full",
            !trend ? "text-muted-foreground" : good ? "text-success" : "text-destructive"
          )}
        />
      ) : null}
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
