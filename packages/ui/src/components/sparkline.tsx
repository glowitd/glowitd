import * as React from "react"

import { cn } from "../lib/utils"

type SparklineName =
  | {
      /** What the line shows and which way it goes, such as "Deploys over the last 14 days, rising". */
      "aria-label": string
      "aria-hidden"?: never
    }
  | {
      /** Set when the text beside the line already says what it shows, as in `Stat`. */
      "aria-hidden": true
      "aria-label"?: never
    }

export type SparklineProps = SparklineName & {
  /** The values, oldest first. */
  data: readonly number[]
  /** `"line"` (default), or `"area"` to fill under it. */
  variant?: "line" | "area"
  /** In px. Default `80`. A `w-*` class in `className` overrides it, and the line stretches to fit. */
  width?: number
  /** In px. Default `24`. */
  height?: number
  className?: string
}

/** Room for half the stroke, so the top and bottom points are not clipped. */
const INSET = 1.5

/** The line through the values, scaled to the box. */
function points(data: readonly number[], width: number, height: number): [number, number][] {
  const values = data.filter((value) => Number.isFinite(value))
  if (values.length === 0) return []
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  const y = (value: number) =>
    range === 0 ? height / 2 : INSET + (1 - (value - min) / range) * (height - INSET * 2)
  if (values.length === 1)
    return [
      [0, y(values[0]!)],
      [width, y(values[0]!)],
    ]
  const step = width / (values.length - 1)
  return values.map((value, i) => [i * step, y(value)])
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * A tiny trend line with no axes, drawn as a plain SVG path. It has no
 * `"use client"`, so it renders on the server and costs almost nothing:
 * put one in each of hundreds of `DataTable` cells. It draws in
 * `currentColor`, so set its colour with a text colour class.
 *
 * Give it an `aria-label` that says what it shows and which way it goes, or
 * `aria-hidden` when the text beside it already does.
 *
 * ```tsx
 * <Sparkline
 *   aria-label="Deploys over the last 14 days, rising"
 *   data={[12, 14, 11, 18, 21, 19, 24, 22, 27, 25, 31, 29, 33, 36]}
 *   className="text-success"
 * />
 * ```
 */
function Sparkline({
  data,
  variant = "line",
  width = 80,
  height = 24,
  className,
  ...name
}: SparklineProps) {
  const line = points(data, width, height)
  const path = line.map(([x, y], i) => `${i === 0 ? "M" : "L"}${round(x)} ${round(y)}`).join(" ")
  const area = line.length > 0 ? `${path} L${width} ${height} L0 ${height} Z` : ""

  return (
    <svg
      data-slot="sparkline"
      role={name["aria-hidden"] ? undefined : "img"}
      {...name}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      fill="none"
      className={cn("shrink-0 overflow-visible", className)}
    >
      {variant === "area" && area ? (
        <path d={area} fill="currentColor" fillOpacity={0.15} stroke="none" />
      ) : null}
      {path ? (
        <path
          d={path}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  )
}

export { Sparkline }
