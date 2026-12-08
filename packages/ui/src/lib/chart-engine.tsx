"use client"

// The only module that imports recharts. It takes Glow's own shapes (series
// with a colour variable and a dash, formatters, a tooltip renderer) and draws
// them with Recharts, so no Recharts type reaches a public signature and the
// engine can be replaced without breaking apps.
//
// Every colour here is a CSS variable, never a value read from computed
// styles: the SVG is right on the first paint and re-points with the theme.
// The legend is not drawn here: `chart.tsx` renders it outside the Recharts
// wrapper, whose key handler would otherwise move the tooltip when a legend
// button has focus.

import * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts"

import type { ChartXType } from "./chart-model"

/** One series as the engine draws it. */
export type EngineSeries = {
  key: string
  /** `var(--chart-N)`. */
  color: string
  /** An SVG `stroke-dasharray`, for line series. */
  dash?: string
  hidden: boolean
}

type EngineCommon = {
  /** The accessible name of the focusable SVG surface. */
  label: string
  /** The tooltip for the row or segment at `index`. */
  renderTooltip: (index: number) => React.ReactNode
}

export type CartesianEngineProps = EngineCommon & {
  kind: "line" | "area" | "bar"
  data: readonly object[]
  x: string
  xType: ChartXType
  series: EngineSeries[]
  stacked: boolean
  /** Bars lie along the x axis, categories down the side. */
  horizontal: boolean
  curve: "linear" | "monotone"
  dots: boolean
  grid: boolean
  formatXTick: (value: unknown) => string
  formatYTick: (value: unknown) => string
}

/** Axis text: `muted-foreground` at `text-xs`. */
const TICK = { fill: "var(--muted-foreground)", fontSize: 12 }
const AXIS_LINE = { stroke: "var(--border)" }
const FILL = { width: "100%", height: "100%" } as const

/**
 * The tooltip content. Recharts clones this element with its own props; Glow
 * renders the tooltip, and the engine only works out which row or segment
 * it is for. A stable component type, so the tooltip is not remounted on
 * every render.
 */
function GlowTooltipContent({
  render,
  fromPayload,
  ...props
}: Partial<TooltipContentProps> & {
  render: (index: number) => React.ReactNode
  fromPayload: boolean
}) {
  if (!props.active) return null
  const index = fromPayload
    ? (props.payload?.[0]?.payload as { index?: number } | undefined)?.index
    : props.activeIndex == null
      ? undefined
      : Number(props.activeIndex)
  if (index === undefined || !Number.isInteger(index) || index < 0) return null
  return render(index)
}

/**
 * Recharts' keyboard layer (3.11) shows the first point when the chart takes
 * focus, then moves the tooltip on the left and right arrow keys. Horizontal
 * bars list their categories top to bottom, and there the layer moves down
 * the list on ArrowLeft. This turns that round: ArrowDown and ArrowRight move
 * down, ArrowUp and ArrowLeft move up.
 *
 * The translated key is dispatched on the surface again. It is not trusted,
 * which is how this handler lets it through to Recharts.
 */
function KeyboardBridge({ vertical, children }: { vertical: boolean; children: React.ReactNode }) {
  if (!vertical) return children

  function onKeyDownCapture(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = event.target
    if (!event.nativeEvent.isTrusted || event.altKey || event.ctrlKey || event.metaKey) return
    if (!(target instanceof Element) || !target.matches("svg.recharts-surface")) return
    const next = event.key === "ArrowRight" || event.key === "ArrowDown"
    const previous = event.key === "ArrowLeft" || event.key === "ArrowUp"
    if (!next && !previous) return
    event.preventDefault()
    event.stopPropagation()
    target.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: next ? "ArrowLeft" : "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    )
  }

  return (
    <div style={FILL} onKeyDownCapture={onKeyDownCapture}>
      {children}
    </div>
  )
}

/**
 * Recharts 3 calls `Math.random()` while rendering, through the Redux
 * Toolkit store each chart creates. With Next.js Cache Components on, a
 * prerender refuses that outside a `Suspense` boundary, so each chart has one:
 * the prerender keeps this empty box, which fills the plot's fixed height,
 * and the chart renders on the request. Without Cache Components nothing
 * suspends and the boundary does nothing.
 */
function PrerenderBoundary({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense fallback={<div data-slot="chart-placeholder" style={FILL} />}>
      {children}
    </React.Suspense>
  )
}

export function CartesianEngine({
  kind,
  data,
  x,
  xType,
  series,
  stacked,
  horizontal,
  curve,
  dots,
  grid,
  label,
  formatXTick,
  formatYTick,
  renderTooltip,
}: CartesianEngineProps) {
  const content = <GlowTooltipContent render={renderTooltip} fromPayload={false} />
  const chartProps = {
    data: data as object[],
    responsive: true,
    style: FILL,
    margin: { top: 8, right: 8, bottom: 0, left: 0 },
    "aria-label": label,
    accessibilityLayer: true,
  }
  const categoryAxis = {
    dataKey: x,
    type: xType === "number" ? ("number" as const) : ("category" as const),
    domain: xType === "number" ? (["dataMin", "dataMax"] as [string, string]) : undefined,
    tick: TICK,
    tickLine: false,
    axisLine: AXIS_LINE,
    tickFormatter: (value: unknown) => formatXTick(value),
    minTickGap: 16,
  }
  const valueAxis = {
    type: "number" as const,
    tick: TICK,
    tickLine: false,
    axisLine: false,
    tickFormatter: (value: unknown) => formatYTick(value),
  }
  const tooltip = (
    <Tooltip
      content={content}
      isAnimationActive={false}
      cursor={
        kind === "bar" ? { fill: "var(--muted)", fillOpacity: 0.6 } : { stroke: "var(--border)" }
      }
      wrapperStyle={{ outline: "none", zIndex: 10 }}
    />
  )
  const gridLines = grid ? (
    <CartesianGrid stroke="var(--border)" vertical={horizontal} horizontal={!horizontal} />
  ) : null

  if (kind === "bar") {
    const bars = (
      <BarChart
        {...chartProps}
        layout={horizontal ? "vertical" : "horizontal"}
        barCategoryGap="20%"
      >
        {gridLines}
        {horizontal ? (
          <>
            <XAxis {...valueAxis} />
            <YAxis {...categoryAxis} width="auto" interval={0} />
          </>
        ) : (
          <>
            <XAxis {...categoryAxis} />
            <YAxis {...valueAxis} width="auto" />
          </>
        )}
        {tooltip}
        {series.map((s, i) => {
          // Only the outermost bar of a stack is rounded.
          const outer = !stacked || series.slice(i + 1).every((later) => later.hidden)
          const r = outer ? 4 : 0
          return (
            <Bar
              key={s.key}
              dataKey={s.key}
              fill={s.color}
              hide={s.hidden}
              stackId={stacked ? "stack" : undefined}
              radius={horizontal ? [0, r, r, 0] : [r, r, 0, 0]}
              maxBarSize={48}
              isAnimationActive="auto"
              activeBar={false}
            />
          )
        })}
      </BarChart>
    )
    return (
      <PrerenderBoundary>
        <KeyboardBridge vertical={horizontal}>{bars}</KeyboardBridge>
      </PrerenderBoundary>
    )
  }

  const Chart = kind === "area" ? AreaChart : LineChart
  return (
    <PrerenderBoundary>
      <Chart {...chartProps}>
        {gridLines}
        <XAxis {...categoryAxis} />
        <YAxis {...valueAxis} width="auto" />
        {tooltip}
        {series.map((s) => {
          const shared = {
            dataKey: s.key,
            type: curve,
            stroke: s.color,
            strokeWidth: 2,
            strokeDasharray: s.dash,
            hide: s.hidden,
            isAnimationActive: "auto" as const,
            activeDot: { r: 4, fill: s.color, stroke: "var(--background)", strokeWidth: 2 },
          }
          return kind === "area" ? (
            <Area
              key={s.key}
              {...shared}
              fill={s.color}
              fillOpacity={stacked ? 0.35 : 0.15}
              stackId={stacked ? "stack" : undefined}
              dot={false}
            />
          ) : (
            <Line
              key={s.key}
              {...shared}
              dot={
                dots ? { r: 3, fill: s.color, stroke: s.color, strokeDasharray: undefined } : false
              }
            />
          )
        })}
      </Chart>
    </PrerenderBoundary>
  )
}

/** One donut segment as the engine draws it. */
export type EngineSegment = {
  /** The segment's position in `data`, which the tooltip reads back. */
  index: number
  name: string
  value: number
  color: string
}

export type DonutEngineProps = EngineCommon & {
  /** The visible segments. */
  segments: EngineSegment[]
}

export function DonutEngine({ segments, label, renderTooltip }: DonutEngineProps) {
  const content = <GlowTooltipContent render={renderTooltip} fromPayload />
  const data = segments.map((segment) => ({ ...segment, fill: segment.color }))
  return (
    <PrerenderBoundary>
      <PieChart responsive style={FILL} aria-label={label} accessibilityLayer>
        <Tooltip
          content={content}
          isAnimationActive={false}
          wrapperStyle={{ outline: "none", zIndex: 10 }}
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          // From 12 o'clock, clockwise, as a share is read.
          startAngle={90}
          endAngle={-270}
          innerRadius="62%"
          outerRadius="92%"
          paddingAngle={segments.length > 1 ? 2 : 0}
          stroke="none"
          isAnimationActive="auto"
        />
      </PieChart>
    </PrerenderBoundary>
  )
}
