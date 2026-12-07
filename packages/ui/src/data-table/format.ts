// PROTOTYPE (#97 step 1). Throwaway: never merged.
// No "use client": pure helpers, used by the table, the CSV export and the filter chips.

import { compareISODates, formatDate, formatDateRange, isISODate } from "../lib/dates"
import type {
  DataTableColumn,
  DataTableColumnType,
  DataTableLabels,
  FilterField,
  FilterType,
  FilterValue,
} from "./types"

export const DEFAULT_FILTER: Record<DataTableColumnType, FilterType> = {
  text: "text",
  number: "number",
  currency: "number",
  percent: "number",
  date: "date",
  datetime: "date",
  boolean: "boolean",
  status: "enum",
  user: "enum",
}

export const DEFAULT_WIDTH: Record<DataTableColumnType, number> = {
  text: 200,
  number: 110,
  currency: 130,
  percent: 100,
  date: 130,
  datetime: 180,
  boolean: 90,
  status: 140,
  user: 200,
}

export const NUMERIC = new Set<DataTableColumnType>(["number", "currency", "percent"])

export function getValue<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  const a = column.accessor ?? (column.id as keyof Row)
  return typeof a === "function" ? a(row) : (row as Record<PropertyKey, unknown>)[a as PropertyKey]
}

/** The value as text: what a cell shows for a plain type, and what CSV gets. */
export function formatValue<Row>(column: DataTableColumn<Row>, value: unknown, locale: string, labels: DataTableLabels): string {
  if (value === null || value === undefined || value === "") return ""
  const type = column.type ?? "text"
  switch (type) {
    case "number":
      return new Intl.NumberFormat(locale, column.format as Intl.NumberFormatOptions).format(Number(value))
    case "currency":
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: column.currency ?? "USD",
        ...(column.format as Intl.NumberFormatOptions),
      }).format(Number(value))
    case "percent":
      return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, ...(column.format as Intl.NumberFormatOptions) }).format(Number(value))
    case "date":
      // An ISODate formats with no time-zone shift. Anything else goes through Date.
      return isISODate(value)
        ? formatDate(value, { locale, format: column.format as Intl.DateTimeFormatOptions })
        : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC", ...(column.format as Intl.DateTimeFormatOptions) }).format(new Date(String(value)))
    case "datetime":
      // A server render and the browser can be in different zones, so the
      // time zone must be fixed or the cell mismatches on hydration.
      return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
        ...(column.format as Intl.DateTimeFormatOptions),
      }).format(new Date(String(value)))
    case "boolean":
      return value ? labels.yes : labels.no
    case "status":
      return column.options?.find((o) => o.value === value)?.label ?? String(value)
    case "user":
      return typeof value === "object" && value && "name" in value ? String((value as { name: string }).name) : String(value)
    default:
      return String(value)
  }
}

/** The day part of a date or datetime value, for date filters. */
function dayOf(value: unknown): string | undefined {
  if (isISODate(value)) return value
  if (typeof value === "string" || value instanceof Date || typeof value === "number") {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10)
  }
  return undefined
}

/** The comparable value of a cell for filtering: a `user` column filters by name. */
function filterable(value: unknown): unknown {
  if (value && typeof value === "object" && "name" in value) return (value as { name: unknown }).name
  return value
}

/** Client mode: does this cell value pass the filter? */
export function matchesFilter(raw: unknown, filter: FilterValue): boolean {
  const value = filterable(raw)
  switch (filter.type) {
    case "text": {
      const text = value === null || value === undefined ? "" : String(value).toLowerCase()
      const term = filter.value.toLowerCase()
      if (filter.operator === "is-empty") return text === ""
      if (filter.operator === "is") return text === term
      if (filter.operator === "starts-with") return text.startsWith(term)
      return text.includes(term)
    }
    case "number": {
      const n = Number(value)
      if (value === null || value === undefined || Number.isNaN(n)) return false
      switch (filter.operator) {
        case "eq":
          return n === filter.value
        case "neq":
          return n !== filter.value
        case "lt":
          return n < filter.value
        case "gt":
          return n > filter.value
        case "between":
          return n >= filter.value[0] && n <= filter.value[1]
      }
      return false
    }
    case "enum": {
      const has = filter.value.includes(String(value))
      return filter.operator === "any-of" ? has : !has
    }
    case "boolean":
      return Boolean(value) === filter.value
    case "date": {
      const day = dayOf(value)
      if (!day) return false
      if (filter.operator === "between") {
        return compareISODates(day, filter.value.from) >= 0 && compareISODates(day, filter.value.to) <= 0
      }
      return filter.operator === "before"
        ? compareISODates(day, filter.value) < 0
        : compareISODates(day, filter.value) > 0
    }
  }
}

/** A chip's text: "Status is any of Running, Failed". */
export function describeFilter(
  filter: FilterValue,
  field: FilterField | undefined,
  labels: DataTableLabels,
  locale: string,
  presetLabel?: (id: string) => string | undefined
): { field: string; operator: string; value: string } {
  const name = field?.label ?? filter.column
  const operator = labels.operators[filter.operator as keyof DataTableLabels["operators"]] ?? filter.operator
  const optionLabel = (v: string) => field?.options?.find((o) => o.value === v)?.label ?? v
  let value = ""
  switch (filter.type) {
    case "text":
      value = filter.operator === "is-empty" ? "" : `“${filter.value}”`
      break
    case "number":
      value =
        filter.operator === "between"
          ? `${filter.value[0].toLocaleString(locale)} – ${filter.value[1].toLocaleString(locale)}`
          : filter.value.toLocaleString(locale)
      break
    case "enum":
      value = filter.value.map(optionLabel).join(", ")
      break
    case "boolean":
      value = filter.value ? labels.yes : labels.no
      break
    case "date":
      value =
        filter.operator === "between"
          ? ((filter.preset && presetLabel?.(filter.preset)) ?? formatDateRange(filter.value, { locale }))
          : formatDate(filter.value, { locale })
      break
  }
  // A preset reads "Created is Last 7 days", not "Created between Last 7 days".
  const op = filter.type === "date" && filter.operator === "between" && filter.preset ? labels.operators.is : operator
  return { field: name, operator: op, value }
}

/** The CSV for these rows and columns. Values are formatted, and quoted when they need it. */
export function toCSV<Row>(rows: Row[], columns: DataTableColumn<Row>[], locale: string, labels: DataTableLabels): string {
  const escape = (s: string) => {
    // A leading =, +, - or @ is a formula in a spreadsheet: prefix it so it stays text.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  const head = columns.map((c) => escape(c.header)).join(",")
  const body = rows.map((row) =>
    columns
      .map((c) => escape(c.exportValue ? c.exportValue(row) : formatValue(c, getValue(c, row), locale, labels)))
      .join(",")
  )
  return [head, ...body].join("\r\n")
}

export function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * The filter fields a column list offers: what `DataTable` shows in its
 * `FilterBar`, and what `parseDataTableSearchParams` needs to read each
 * filter's value as its type. Server-safe, so a page can call it.
 */
export function filterFieldsFor<Row>(columns: DataTableColumn<Row>[]): FilterField[] {
  return columns
    .filter((c) => (c.filter ?? DEFAULT_FILTER[c.type ?? "text"]) !== false)
    .map((c) => ({
      id: c.id,
      label: c.header,
      type: (c.filter || DEFAULT_FILTER[c.type ?? "text"]) as FilterType,
      options: c.options,
    }))
}
