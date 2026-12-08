"use client"

import * as React from "react"
import { TableIcon } from "lucide-react"

import { CartesianEngine, DonutEngine, type EngineSeries } from "../lib/chart-engine"
import {
  chartColorVar,
  fillLabel,
  formatChartTick,
  formatChartValue,
  formatChartX,
  mergeChartLabels,
  readField,
  seriesColorSlot,
  seriesDash,
  warnTooManySeries,
  type ChartColor,
  type ChartFormatContext,
  type ChartLabels,
  type ChartLabelsInput,
  type ChartSeries,
  type ChartValueFormat,
  type ChartXType,
} from "../lib/chart-model"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Skeleton } from "./skeleton"
import { TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table"

/* ---------------------------------------------------------------- props */

/** Props every chart takes. */
export type ChartBaseProps = ChartValueFormat & {
  /** The chart's name for screen readers, such as "Deploys per day, last 14 days". Required. */
  "aria-label": string
  /** A longer summary for screen readers: what the chart shows and what stands out. */
  description?: string
  /** The plot's height in px. Default `240`. The width always fills the container. */
  height?: number
  /** Show the legend. Default: shown when there are two or more series or segments. */
  legend?: boolean
  /** Show a `Skeleton` of the chart's height in place of the chart. */
  loading?: boolean
  /** Shown in the chart's box when `data` is empty. Default `labels.empty`, "No data". */
  emptyText?: string
  /**
   * The data as a table, for readers who cannot use the chart. `true`
   * (default) renders it visually hidden; `"toggle"` adds a "Show as table"
   * button under the chart that shows it; `false` leaves it out, for when a
   * `DataTable` on the page already holds the same data.
   */
  table?: boolean | "toggle"
  /** Any built-in string, over `CHART_LABELS`. */
  labels?: ChartLabelsInput
  /** The `Intl` locale for values, dates and numbers. Default `"en-US"`. */
  locale?: string
  /** The zone a date-time value is read in. Default `"UTC"`, so the server and the browser agree. */
  timeZone?: string
  /** Classes for the `figure`. */
  className?: string
}

/** Props `LineChart`, `AreaChart` and `BarChart` share. */
export type CartesianChartProps<Row> = ChartBaseProps & {
  /** One object per point along the x axis. */
  data: readonly Row[]
  /** The row field on the x axis. */
  x: keyof Row & string
  /** What `x` holds, which sets how it is formatted. Default `"category"`. */
  xType?: ChartXType
  /** The x column's header in the table. Default: `x`. */
  xLabel?: string
  /** The series to plot, at most five. */
  series: readonly ChartSeries<Row>[]
  /** Draw gridlines along the value axis. Default `true`. */
  grid?: boolean
}

export type LineChartProps<Row> = CartesianChartProps<Row> & {
  /** Default `"monotone"`, a smooth curve through every point. */
  curve?: "linear" | "monotone"
  /** Mark every point. Default `false`. */
  dots?: boolean
}

export type AreaChartProps<Row> = CartesianChartProps<Row> & {
  /** Default `"monotone"`. */
  curve?: "linear" | "monotone"
  /** Stack the series, for parts of a whole over time. */
  stacked?: boolean
}

export type BarChartProps<Row> = CartesianChartProps<Row> & {
  /** Stack the series in one bar per category. */
  stacked?: boolean
  /** `"vertical"` (default) draws upright columns; `"horizontal"` draws bars along the x axis, categories down the side. */
  layout?: "vertical" | "horizontal"
}

export type DonutChartProps<Row> = ChartBaseProps & {
  /** One object per segment, at most five. */
  data: readonly Row[]
  /** The row field that names each segment. */
  category: keyof Row & string
  /** The row field that sizes each segment. */
  value: keyof Row & string
  /** Shown in the hole, such as the total. */
  centerLabel?: React.ReactNode
  /** The category column's header in the table. Default: `category`. */
  categoryLabel?: string
  /** The value column's header in the table. Default: `value`. */
  valueLabel?: string
}

/* ---------------------------------------------------------------- pieces */

const DEFAULT_HEIGHT = 240

type LegendEntry = { key: string; label: string; slot: ChartColor; dash?: string; hidden: boolean }

/** A series' colour mark: a short line with its dash, or a square swatch. */
function ChartMark({ slot, dash, line }: { slot: ChartColor; dash?: string; line: boolean }) {
  if (line) {
    return (
      <svg aria-hidden width="16" height="8" viewBox="0 0 16 8" className="shrink-0">
        <line
          x1="0"
          y1="4"
          x2="16"
          y2="4"
          stroke={chartColorVar(slot)}
          strokeWidth="2"
          strokeDasharray={dash}
        />
      </svg>
    )
  }
  return (
    <span
      aria-hidden
      className="size-2.5 shrink-0 rounded-[2px]"
      style={{ background: chartColorVar(slot) }}
    />
  )
}

/** The tooltip: the x value as a heading, then one row per series. */
function ChartTooltip({
  heading,
  rows,
  line,
}: {
  heading: string
  rows: { key: string; label: string; slot: ChartColor; dash?: string; value: string }[]
  line: boolean
}) {
  return (
    <div
      data-slot="chart-tooltip"
      className="min-w-36 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
    >
      {heading ? <p className="mb-1.5 font-medium text-foreground">{heading}</p> : null}
      <ul className="grid gap-1">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center gap-2">
            <ChartMark slot={row.slot} dash={row.dash} line={line} />
            <span className="text-muted-foreground">{row.label}</span>
            <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The legend: one toggle button per series. The last one showing cannot be hidden. */
function ChartLegend({
  entries,
  line,
  labels,
  locale,
  onToggle,
}: {
  entries: LegendEntry[]
  line: boolean
  labels: ChartLabels
  locale: string
  onToggle: (key: string) => void
}) {
  const showing = entries.filter((entry) => !entry.hidden).length
  return (
    <ul data-slot="chart-legend" className="flex flex-wrap items-center gap-x-1 gap-y-1">
      {entries.map((entry) => {
        const locked = !entry.hidden && showing <= 1
        return (
          <li key={entry.key}>
            <button
              type="button"
              aria-pressed={!entry.hidden}
              aria-disabled={locked || undefined}
              title={fillLabel(
                entry.hidden ? labels.showSeries : labels.hideSeries,
                { series: entry.label },
                locale,
              )}
              onClick={() => {
                if (!locked) onToggle(entry.key)
              }}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
                entry.hidden ? "text-muted-foreground" : "text-foreground",
                locked && "cursor-default hover:bg-transparent",
              )}
            >
              <span className={cn("inline-flex", entry.hidden && "opacity-30")}>
                <ChartMark slot={entry.slot} dash={entry.dash} line={line} />
              </span>
              <span className={cn(entry.hidden && "line-through")}>{entry.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** The data as a table: visually hidden, or shown by the toggle. */
function ChartTable({
  caption,
  headers,
  rows,
  visible,
  id,
}: {
  caption: string
  headers: string[]
  rows: string[][]
  visible: boolean
  id: string
}) {
  // Not `Table`: its scrolling wrapper, clipped to a pixel by `sr-only`,
  // would be a scrollable region no keyboard can reach. Shown, the wrapper
  // takes focus, so a reader can scroll a wide table with the arrow keys.
  return (
    <div
      id={id}
      data-slot="chart-table"
      tabIndex={visible ? 0 : undefined}
      className={
        visible
          ? "mt-3 overflow-x-auto rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          : "sr-only"
      }
    >
      <table className="w-full caption-bottom text-sm">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            {headers.map((header, i) => (
              <TableHead key={i} className={i > 0 ? "text-right" : undefined}>
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((cells, r) => (
            <TableRow key={r}>
              {cells.map((cell, i) =>
                i === 0 ? (
                  <TableHead key={i} scope="row" className="font-normal text-foreground">
                    {cell}
                  </TableHead>
                ) : (
                  <TableCell key={i} className="text-right tabular-nums">
                    {cell}
                  </TableCell>
                ),
              )}
            </TableRow>
          ))}
        </TableBody>
      </table>
    </div>
  )
}

/**
 * The frame every chart shares: a `figure` named by `aria-label`, the plot box
 * at exactly `height` (so the server render reserves its space), the legend,
 * and the table.
 */
function ChartFigure({
  props,
  slot,
  isEmpty,
  legend,
  table,
  overlay,
  children,
}: {
  props: ChartBaseProps
  slot: string
  isEmpty: boolean
  legend: React.ReactNode
  table: { headers: string[]; rows: string[][] }
  overlay?: React.ReactNode
  children: React.ReactNode
}) {
  const labels = mergeChartLabels(props.labels)
  const height = props.height ?? DEFAULT_HEIGHT
  const tableMode = props.table ?? true
  const [tableOpen, setTableOpen] = React.useState(false)
  const id = React.useId()
  const descriptionId = `${id}-description`
  const tableId = `${id}-table`

  return (
    <figure
      data-slot={slot}
      aria-label={props["aria-label"]}
      aria-describedby={props.description ? descriptionId : undefined}
      aria-busy={props.loading || undefined}
      className={cn("m-0 grid min-w-0 gap-3", props.className)}
    >
      {props.description ? (
        <p id={descriptionId} className="sr-only">
          {props.description}
        </p>
      ) : null}
      {props.loading ? (
        <Skeleton data-slot="chart-skeleton" style={{ height }} />
      ) : isEmpty ? (
        <div
          data-slot="chart-empty"
          style={{ height }}
          className="flex items-center justify-center text-sm text-muted-foreground"
        >
          {props.emptyText ?? labels.empty}
        </div>
      ) : (
        <>
          <div
            data-slot="chart-plot"
            style={{ height }}
            className={cn(
              "relative min-w-0 rounded-md",
              "[&_.recharts-surface]:outline-none",
              "has-[.recharts-surface:focus-visible]:ring-[3px] has-[.recharts-surface:focus-visible]:ring-ring/50",
            )}
          >
            {children}
            {overlay}
          </div>
          {legend}
        </>
      )}
      {!props.loading && !isEmpty && tableMode !== false ? (
        <>
          {tableMode === "toggle" ? (
            <div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={tableOpen}
                aria-controls={tableId}
                onClick={() => setTableOpen((open) => !open)}
                className="-ml-2 text-muted-foreground"
              >
                <TableIcon aria-hidden />
                {tableOpen ? labels.hideTable : labels.showTable}
              </Button>
              <ChartTable
                id={tableId}
                caption={props["aria-label"]}
                headers={table.headers}
                rows={table.rows}
                visible={tableOpen}
              />
            </div>
          ) : (
            <ChartTable
              id={tableId}
              caption={props["aria-label"]}
              headers={table.headers}
              rows={table.rows}
              visible={false}
            />
          )}
        </>
      ) : null}
    </figure>
  )
}

/** Which series or segments the legend has hidden, and the toggle. */
function useHidden() {
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(() => new Set())
  const toggle = React.useCallback((key: string) => {
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])
  return [hidden, toggle] as const
}

function formatContext(props: ChartBaseProps): ChartFormatContext {
  return { locale: props.locale ?? "en-US", timeZone: props.timeZone ?? "UTC" }
}

/** A series' formatting: its own, over the chart's. */
function seriesFormat(chart: ChartValueFormat, series: ChartValueFormat): ChartValueFormat {
  return {
    valueType: series.valueType ?? chart.valueType,
    currency: series.currency ?? chart.currency,
    format: series.format ?? chart.format,
  }
}

/* ---------------------------------------------------------------- cartesian */

type CartesianKind = "line" | "area" | "bar"

function CartesianChart<Row extends object>({
  props,
  kind,
  slot,
  stacked = false,
  horizontal = false,
  curve = "monotone",
  dots = false,
}: {
  props: CartesianChartProps<Row>
  kind: CartesianKind
  slot: string
  stacked?: boolean
  horizontal?: boolean
  curve?: "linear" | "monotone"
  dots?: boolean
}) {
  const { data, x, xType = "category", series, grid = true } = props
  const context = formatContext(props)
  const [hidden, toggle] = useHidden()
  const line = kind !== "bar"

  const name = slot === "line-chart" ? "LineChart" : slot === "area-chart" ? "AreaChart" : "BarChart"
  React.useEffect(() => warnTooManySeries(name, series.length), [name, series.length])

  const entries = series.map((s, i) => {
    const slotIndex = seriesColorSlot(i, s.color)
    return {
      key: s.key,
      label: s.label,
      slot: slotIndex,
      dash: line ? seriesDash(i) : undefined,
      // A series cannot be hidden when it is the last one showing.
      hidden:
        hidden.has(s.key) && series.some((other) => other.key !== s.key && !hidden.has(other.key)),
      format: seriesFormat(props, s),
    }
  })

  const engineSeries: EngineSeries[] = entries.map((entry) => ({
    key: entry.key,
    color: chartColorVar(entry.slot),
    dash: entry.dash,
    hidden: entry.hidden,
  }))

  const renderTooltip = (index: number) => {
    const row = data[index]
    if (!row) return null
    return (
      <ChartTooltip
        heading={formatChartX(readField(row, x), xType, "full", context)}
        line={line}
        rows={entries
          .filter((entry) => !entry.hidden)
          .map((entry) => ({
            key: entry.key,
            label: entry.label,
            slot: entry.slot,
            dash: entry.dash,
            value: formatChartValue(readField(row, entry.key), entry.format, context),
          }))}
      />
    )
  }

  const showLegend = props.legend ?? series.length >= 2

  return (
    <ChartFigure
      props={props}
      slot={slot}
      isEmpty={data.length === 0 || series.length === 0}
      legend={
        showLegend ? (
          <ChartLegend
            entries={entries}
            line={line}
            labels={mergeChartLabels(props.labels)}
            locale={context.locale}
            onToggle={toggle}
          />
        ) : null
      }
      table={{
        headers: [props.xLabel ?? x, ...series.map((s) => s.label)],
        rows: data.map((row) => [
          formatChartX(readField(row, x), xType, "full", context),
          ...entries.map((entry) =>
            formatChartValue(readField(row, entry.key), entry.format, context),
          ),
        ]),
      }}
    >
      <CartesianEngine
        kind={kind}
        data={data}
        x={x}
        xType={xType}
        series={engineSeries}
        stacked={stacked}
        horizontal={horizontal}
        curve={curve}
        dots={dots}
        grid={grid}
        label={props["aria-label"]}
        formatXTick={(value) => formatChartX(value, xType, "tick", context)}
        formatYTick={(value) => formatChartTick(value, props, context)}
        renderTooltip={renderTooltip}
      />
    </ChartFigure>
  )
}

/**
 * A trend over time or over an ordered category, one line per series. Each
 * line has its own dash pattern as well as its colour. The data is rows, as
 * in `DataTable`; `x` names the field on the x axis and `series` the fields
 * to plot, at most five.
 *
 * Focus the chart and press the left and right arrow keys to move the tooltip
 * between points. Screen readers also get the data as a table.
 *
 * ```tsx
 * const days = [
 *   { day: "2026-12-01", deploys: 18, rollbacks: 1 },
 *   { day: "2026-12-02", deploys: 24, rollbacks: 0 },
 *   { day: "2026-12-03", deploys: 21, rollbacks: 2 },
 * ]
 *
 * <LineChart
 *   aria-label="Deploys and rollbacks per day"
 *   data={days}
 *   x="day"
 *   xType="date"
 *   series={[
 *     { key: "deploys", label: "Deploys" },
 *     { key: "rollbacks", label: "Rollbacks" },
 *   ]}
 * />
 * ```
 */
function LineChart<Row extends object>({ curve, dots, ...props }: LineChartProps<Row>) {
  return <CartesianChart props={props} kind="line" slot="line-chart" curve={curve} dots={dots} />
}

/**
 * A trend where the volume matters, filled under each line. `stacked` stacks
 * the series, for parts of a whole over time.
 *
 * ```tsx
 * <AreaChart
 *   aria-label="Build minutes by plan, last 6 months"
 *   data={months}
 *   x="month"
 *   xType="date"
 *   stacked
 *   series={[
 *     { key: "free", label: "Free" },
 *     { key: "team", label: "Team" },
 *     { key: "enterprise", label: "Enterprise" },
 *   ]}
 * />
 * ```
 */
function AreaChart<Row extends object>({ curve, stacked, ...props }: AreaChartProps<Row>) {
  return (
    <CartesianChart props={props} kind="area" slot="area-chart" curve={curve} stacked={stacked} />
  )
}

/**
 * Compares categories. Upright columns by default; `layout="horizontal"`
 * lays the bars along the x axis, which suits long category names. `stacked`
 * puts the series in one bar per category.
 *
 * ```tsx
 * <BarChart
 *   aria-label="Monthly revenue by region"
 *   data={[
 *     { region: "Europe", revenue: 48200 },
 *     { region: "Americas", revenue: 61900 },
 *     { region: "Asia Pacific", revenue: 30400 },
 *   ]}
 *   x="region"
 *   valueType="currency"
 *   series={[{ key: "revenue", label: "Revenue" }]}
 * />
 * ```
 */
function BarChart<Row extends object>({
  stacked,
  layout = "vertical",
  ...props
}: BarChartProps<Row>) {
  return (
    <CartesianChart
      props={props}
      kind="bar"
      slot="bar-chart"
      stacked={stacked}
      horizontal={layout === "horizontal"}
    />
  )
}

/* ---------------------------------------------------------------- donut */

/**
 * Parts of one whole, at most five segments: fold the rest into "Other".
 * `category` names each segment and `value` sizes it. `centerLabel` goes in
 * the hole, such as the total.
 *
 * ```tsx
 * <DonutChart
 *   aria-label="Deploys by environment this month"
 *   data={[
 *     { environment: "Production", deploys: 412 },
 *     { environment: "Preview", deploys: 1290 },
 *     { environment: "Development", deploys: 318 },
 *   ]}
 *   category="environment"
 *   value="deploys"
 *   centerLabel={<><span className="text-2xl font-semibold">2,020</span><span className="text-muted-foreground text-xs">deploys</span></>}
 * />
 * ```
 */
function DonutChart<Row extends object>({
  category,
  value,
  centerLabel,
  categoryLabel,
  valueLabel,
  ...props
}: DonutChartProps<Row>) {
  const { data } = props
  const context = formatContext(props)
  const [hidden, toggle] = useHidden()

  React.useEffect(() => warnTooManySeries("DonutChart", data.length, "segments"), [data.length])

  const keys = data.map((row, index) => `${index}:${String(readField(row, category) ?? "")}`)
  const segments = data.map((row, index) => {
    const key = keys[index]!
    return {
      key,
      index,
      name: String(readField(row, category) ?? ""),
      value: Number(readField(row, value)) || 0,
      slot: seriesColorSlot(index),
      // A segment cannot be hidden when it is the last one showing.
      hidden: hidden.has(key) && keys.some((other) => other !== key && !hidden.has(other)),
    }
  })

  const renderTooltip = (index: number) => {
    const segment = segments[index]
    if (!segment) return null
    return (
      <ChartTooltip
        heading=""
        line={false}
        rows={[
          {
            key: segment.key,
            label: segment.name,
            slot: segment.slot,
            value: formatChartValue(segment.value, props, context),
          },
        ]}
      />
    )
  }

  const showLegend = props.legend ?? data.length >= 2

  return (
    <ChartFigure
      props={props}
      slot="donut-chart"
      isEmpty={data.length === 0}
      legend={
        showLegend ? (
          <ChartLegend
            entries={segments.map((segment) => ({
              key: segment.key,
              label: segment.name,
              slot: segment.slot,
              hidden: segment.hidden,
            }))}
            line={false}
            labels={mergeChartLabels(props.labels)}
            locale={context.locale}
            onToggle={toggle}
          />
        ) : null
      }
      table={{
        headers: [categoryLabel ?? category, valueLabel ?? value],
        rows: segments.map((segment) => [
          segment.name,
          formatChartValue(segment.value, props, context),
        ]),
      }}
      overlay={
        centerLabel ? (
          <div
            data-slot="donut-chart-center"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
          >
            {centerLabel}
          </div>
        ) : null
      }
    >
      <DonutEngine
        label={props["aria-label"]}
        segments={segments
          .filter((segment) => !segment.hidden)
          .map((segment) => ({
            index: segment.index,
            name: segment.name,
            value: segment.value,
            color: chartColorVar(segment.slot),
          }))}
        renderTooltip={renderTooltip}
      />
    </ChartFigure>
  )
}

export { AreaChart, BarChart, DonutChart, LineChart }
