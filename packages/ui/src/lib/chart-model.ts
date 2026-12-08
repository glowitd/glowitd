// Glow's own chart types, strings and formatting. Nothing here imports
// Recharts: `chart-engine.tsx` is the one module that does, so these types are
// what the public chart props are written in.
//
// Values and dates format through `formatCellValue` from the DataTable model,
// so a chart and a table showing the same data print the same text.

import {
  DATA_TABLE_LABELS,
  fillLabel,
  formatCellValue,
  type DataTableColumn,
} from "./data-table-model"
import { isISODate } from "./dates"

/* ---------------------------------------------------------------- types */

/** One of the five chart colours, `chart-1` to `chart-5`. */
export type ChartColor = 1 | 2 | 3 | 4 | 5

/** How a chart formats its values, as `DataTable` formats a column of the same type. */
export type ChartValueType = "number" | "currency" | "percent"

/**
 * What the x axis holds. `date` takes an `ISODate` (`"2026-12-05"`) or an
 * ISO 8601 date-time string, read in the chart's `timeZone`.
 */
export type ChartXType = "category" | "date" | "number"

/** Value formatting, on a chart and, to override it, on one series. */
export type ChartValueFormat = {
  /** Default `"number"`. A `percent` value of `0.25` is 25%, as `Intl` reads it. */
  valueType?: ChartValueType
  /** ISO 4217 code for a `currency` value. Default `"USD"`. */
  currency?: string
  /** `Intl.NumberFormat` options, laid over the type's own. */
  format?: Intl.NumberFormatOptions
}

/**
 * One series of a `LineChart`, `AreaChart` or `BarChart`: the row field it
 * plots, its name in the legend, tooltip and table, and optionally its colour
 * and formatting.
 *
 * ```ts
 * const series: ChartSeries<Day>[] = [
 *   { key: "deploys", label: "Deploys" },
 *   { key: "revenue", label: "Revenue", valueType: "currency", color: 3 },
 * ]
 * ```
 */
export type ChartSeries<Row> = ChartValueFormat & {
  /** The row field this series plots. Its values are numbers. */
  key: keyof Row & string
  /** The series' name in the legend, the tooltip and the table. */
  label: string
  /** Which of `chart-1` to `chart-5`. Default: the series' position, so the first is `1`. */
  color?: ChartColor
}

/* ---------------------------------------------------------------- strings */

/** Every built-in string the charts show. Strings with a value are templates. */
export type ChartLabels = {
  /** Shown in the chart's box when `data` is empty. `emptyText` overrides it for one chart. */
  empty: string
  /** The button under the chart, with `table="toggle"`, while the table is hidden. */
  showTable: string
  /** The same button while the table shows. */
  hideTable: string
  /** A legend entry's hint while its series is hidden. `{series}`. */
  showSeries: string
  /** A legend entry's hint while its series shows. `{series}`. */
  hideSeries: string
}

/** Labels as a `labels` prop takes them: any of them. */
export type ChartLabelsInput = Partial<ChartLabels>

/**
 * The English defaults for every chart string. Pass any of them as `labels`
 * to translate a chart, or spread your own over them once and pass the result
 * to every chart:
 *
 * ```tsx
 * const labels: ChartLabelsInput = {
 *   empty: "Aucune donnée",
 *   showTable: "Afficher le tableau",
 *   hideSeries: "Masquer {series}",
 * }
 * <LineChart labels={labels} … />
 * ```
 */
export const CHART_LABELS: ChartLabels = {
  empty: "No data",
  showTable: "Show as table",
  hideTable: "Hide table",
  showSeries: "Show {series}",
  hideSeries: "Hide {series}",
}

export function mergeChartLabels(labels?: ChartLabelsInput): ChartLabels {
  return labels ? { ...CHART_LABELS, ...labels } : CHART_LABELS
}

export { fillLabel }

/* ---------------------------------------------------------------- series */

/** The most series or segments a chart colours apart. */
export const MAX_CHART_SERIES = 5

/** A series' colour slot: its own `color`, or its position. Six and on wrap round. */
export function seriesColorSlot(index: number, color?: ChartColor): ChartColor {
  return color ?? (((index % MAX_CHART_SERIES) + 1) as ChartColor)
}

/** The CSS variable for a colour slot, so the SVG re-points with the theme. */
export function chartColorVar(slot: ChartColor): string {
  return `var(--chart-${slot})`
}

/**
 * Each line series' dash pattern, so colour is never the only cue: solid,
 * dashed, dotted, dash-dot, then long dashes.
 */
const DASHES = [undefined, "6 4", "2 3", "8 3 2 3", "12 4"] as const

export function seriesDash(index: number): string | undefined {
  return DASHES[index % DASHES.length]
}

/** Warn in development when a chart has more series than colours. */
export function warnTooManySeries(component: string, count: number, what = "series") {
  if (process.env.NODE_ENV !== "production" && count > MAX_CHART_SERIES) {
    console.warn(
      `${component}: ${count} ${what}, but a chart tells at most ${MAX_CHART_SERIES} apart by colour. ` +
        `Fold the smallest into one "Other" ${what === "series" ? "series" : "segment"}.`,
    )
  }
}

/* ---------------------------------------------------------------- formatting */

export type ChartFormatContext = { locale: string; timeZone: string }

/** The `DataTable` column that formats a value the same way. */
function valueColumn({
  valueType = "number",
  currency,
  format,
}: ChartValueFormat): DataTableColumn<unknown> {
  return { id: "value", header: "", type: valueType, currency, format }
}

/** A value as the tooltip and table show it. An empty value is `""`. */
export function formatChartValue(
  value: unknown,
  fmt: ChartValueFormat,
  context: ChartFormatContext,
): string {
  return formatCellValue(valueColumn(fmt), value, { ...context, labels: DATA_TABLE_LABELS })
}

/** A value as an axis tick shows it: the same, in compact notation (`12K`). */
export function formatChartTick(
  value: unknown,
  fmt: ChartValueFormat,
  context: ChartFormatContext,
): string {
  return formatChartValue(
    value,
    { ...fmt, format: { notation: "compact", ...fmt.format } },
    context,
  )
}

/** Short date options for an axis tick, and the reset that lets them replace `dateStyle`. */
const TICK_DATE: Intl.DateTimeFormatOptions = {
  dateStyle: undefined,
  month: "short",
  day: "numeric",
}

/**
 * An x value as text. `tick` is the short form under the axis (`Dec 5`);
 * `full` heads the tooltip and fills the table (`Dec 5, 2026`, with the time
 * for a date-time string).
 */
export function formatChartX(
  value: unknown,
  xType: ChartXType,
  mode: "tick" | "full",
  context: ChartFormatContext,
): string {
  if (value === null || value === undefined) return ""
  if (xType === "number") {
    return formatChartValue(
      value,
      mode === "tick" ? { format: { notation: "compact" } } : {},
      context,
    )
  }
  if (xType === "date") {
    const dateTime = !isISODate(value) && typeof value === "string" && value.includes("T")
    const column: DataTableColumn<unknown> = {
      id: "x",
      header: "",
      type: mode === "full" && dateTime ? "datetime" : "date",
      format: mode === "tick" ? TICK_DATE : undefined,
    }
    return formatCellValue(column, value, { ...context, labels: DATA_TABLE_LABELS })
  }
  return String(value)
}

/** The value of `key` in a row. */
export function readField(row: object, key: PropertyKey): unknown {
  return (row as Record<PropertyKey, unknown>)[key]
}
