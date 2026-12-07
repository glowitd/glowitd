// `DataTable`'s types, defaults and pure helpers. No "use client": a Server
// Component imports `DEFAULT_DATA_TABLE_STATE` and `DATA_TABLE_LABELS` from
// here, and a server-side parser of the table's state will build on these types.

import type * as React from "react"

import { compareISODates, formatDate, isISODate, type DateRangeValue, type ISODate } from "./dates"

/* ---------------------------------------------------------------- columns */

/**
 * What a column holds. The type sets the cell's alignment, its formatting
 * through `Intl`, its default width and how it sorts.
 */
export type DataTableColumnType =
  | "text"
  | "number"
  | "currency"
  | "percent"
  | "date"
  | "datetime"
  | "boolean"
  | "status"
  | "user"

/** The colour a `status` option renders in: `Badge`'s status tones plus `muted`. */
export type DataTableStatusVariant = "success" | "warning" | "info" | "destructive" | "muted"

/** One value a `status` column can hold, with its label and colour. */
export type DataTableOption = {
  value: string
  label: string
  /** The `Badge` or `StatusDot` variant. Default `"muted"`. */
  variant?: DataTableStatusVariant
}

/** A `user` column's value. */
export type DataTableUser = {
  name: string
  /** An avatar image URL. Without one, the avatar shows the name's initials. */
  image?: string
}

/** One column of a `DataTable`. */
export type DataTableColumn<Row> = {
  /** Unique within the table, and URL-safe: it names the column in the state (`sort[].column`). */
  id: string
  /** The header text. Also the column's name for screen readers. */
  header: string
  /** Where the value comes from. Default: `row[id]`. */
  accessor?: keyof Row | ((row: Row) => unknown)
  /**
   * Sets alignment, formatting, the default width and how the column sorts.
   * Default `"text"`.
   *
   * - `number`, `currency` and `percent` align right with tabular figures.
   * - `date` takes an `ISODate` (`"2026-12-05"`), a `Date` or a timestamp.
   *   An `ISODate` never shifts a day; the others are read in the table's `timeZone`.
   * - `datetime` takes a `Date`, an ISO 8601 string or a timestamp, shown in the table's `timeZone`.
   * - `boolean` shows the `yes` and `no` labels.
   * - `status` shows the matching `options` entry as a `Badge` (or a `StatusDot`, see `statusDisplay`).
   * - `user` takes a `DataTableUser` and shows an avatar beside the name.
   */
  type?: DataTableColumnType
  /** Renders the cell, in place of the type's rendering. `value` is the accessor's result. */
  cell?: (context: { row: Row; value: unknown }) => React.ReactNode
  /** `Intl` options for `number`, `currency`, `percent` (number options), `date` and `datetime` (date options). */
  format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions
  /** ISO 4217 code for a `currency` column. Default `"USD"`. */
  currency?: string
  /** For a `status` column: a `Badge` (default) or a `StatusDot` beside the label. */
  statusDisplay?: "badge" | "dot"
  /** For a `status` column: every value it can hold, with its label and colour. */
  options?: DataTableOption[]
  /** Overrides the table's `sortable` for this column, in either direction. */
  sortable?: boolean
  /** Client mode: the search in `state.q` looks in this column. Default `false`. */
  searchable?: boolean
  /**
   * Width in px. Columns have fixed widths (the table uses `table-layout: fixed`),
   * and space left over goes to an empty column at the end. Default: from `type`:
   * 200 for `text` and `user`, 190 for `datetime`, 140 for `status`, 130 for
   * `currency` and `date`, 110 for `number`, 100 for `percent`, 90 for `boolean`.
   */
  width?: number
  /** The narrowest the column can be, in px. Default `60`. */
  minWidth?: number
  /** The widest the column can be, in px. Default `800`. */
  maxWidth?: number
  /** The column `rowHref` and `onRowClick` turn into the row's link or button. Default: the first column. */
  primary?: boolean
}

/** The default width of each column type, in px. A column's `width` overrides it. */
export const DATA_TABLE_COLUMN_WIDTHS: Record<DataTableColumnType, number> = {
  text: 200,
  number: 110,
  currency: 130,
  percent: 100,
  date: 130,
  datetime: 190,
  boolean: 90,
  status: 140,
  user: 200,
}

export const NUMERIC_COLUMN_TYPES: ReadonlySet<DataTableColumnType> = new Set([
  "number",
  "currency",
  "percent",
])

/* ---------------------------------------------------------------- filters */

/**
 * One filter on a column. A row must match every filter in `state.filters` (AND).
 *
 * In server mode the app applies them. In client mode the table does, against
 * each filter's `column`; a filter on an id that is not a column is left to the app.
 *
 * A `date` filter with `preset` carries a preset id (such as `"last-30-days"`),
 * so a shared link keeps meaning "the last 30 days"; `value` is the range it
 * resolved to.
 */
export type DataTableFilter =
  | { column: string; type: "text"; operator: "contains" | "is" | "starts-with"; value: string }
  | { column: string; type: "text"; operator: "is-empty" }
  | { column: string; type: "number"; operator: "eq" | "neq" | "lt" | "gt"; value: number }
  | { column: string; type: "number"; operator: "between"; value: [number, number] }
  | { column: string; type: "enum"; operator: "any-of" | "none-of"; value: string[] }
  | { column: string; type: "date"; operator: "before" | "after"; value: ISODate }
  | { column: string; type: "date"; operator: "between"; value: DateRangeValue; preset?: string }
  | { column: string; type: "boolean"; operator: "is"; value: boolean }

/* ------------------------------------------------------------------ state */

/** One column of the sort order. The first entry sorts first. */
export type DataTableSort = { column: string; direction: "asc" | "desc" }

/**
 * Everything that decides which rows a table shows. In server mode the app
 * fetches from it; in client mode the table applies it to `rows` itself.
 */
export type DataTableState = {
  /** The sort order. Empty: the order of `rows`. */
  sort: DataTableSort[]
  /** Every filter, all of which must match. */
  filters: DataTableFilter[]
  /** Search text. Client mode matches it against columns marked `searchable`. */
  q: string
  /** The page, counting from 1. */
  page: number
  /** Rows per page. */
  pageSize: number
}

/**
 * The state a table starts from: no sort, filter or search, page 1 of 25 rows.
 * Spread it to start a controlled state, or as the fallback for a parsed one.
 *
 * ```ts
 * const [state, setState] = useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, pageSize: 50 })
 * ```
 */
export const DEFAULT_DATA_TABLE_STATE: DataTableState = {
  sort: [],
  filters: [],
  q: "",
  page: 1,
  pageSize: 25,
}

/**
 * What a bulk action runs on.
 *
 * - `all: false`: the rows ticked one by one, or every row on a page. `rows`
 *   holds each one the table has seen, across pages.
 * - `all: true`: server mode, after "Select all N matching". The app gets the
 *   query, not the ids, so it can run the action on the server: every row that
 *   matches `filters` and `q`, except the ids in `except`. `count` is how many that is.
 */
export type DataTableSelection<Row> =
  | { all: false; ids: string[]; rows: Row[] }
  | { all: true; except: string[]; filters: DataTableFilter[]; q: string; count: number }

/**
 * One entry in a row's actions menu, or `"separator"`. Data rather than menu
 * elements, because the same list renders in the row's "⋯" menu and in its
 * right-click menu, which need different item components.
 *
 * Give it `onSelect` to run code, or `href` to navigate.
 */
export type DataTableRowAction =
  | {
      label: string
      icon?: React.ReactNode
      onSelect?: () => void
      href?: string
      /** Red, for an action that deletes or cannot be undone. */
      destructive?: boolean
      disabled?: boolean
    }
  | "separator"

/* ----------------------------------------------------------------- labels */

/**
 * Every string a `DataTable` shows or announces. A value with `{count}`,
 * `{page}`, `{from}` or another name in braces is a template: the table fills
 * it in, with numbers formatted for its `locale`. Templates rather than
 * functions, so a Server Component can pass `labels`.
 */
export type DataTableLabels = {
  /** The selection checkbox in the header. */
  selectAll: string
  /** A row's selection checkbox. `{name}` is the row's primary cell as text. */
  selectRow: string
  /** The bulk-action bar's count, also announced. */
  selected: string
  /** The bulk-action bar's name for screen readers. */
  bulkActions: string
  clearSelection: string
  /** The banner once every row on the page is selected. */
  pageSelected: string
  /** The banner's button to extend the selection to every matching row. */
  selectAllMatching: string
  /** The banner once every matching row is selected. */
  allMatchingSelected: string
  /** The row-actions button. `{name}` is the row's primary cell as text. */
  rowActions: string
  /** The header of the row-actions column, for screen readers. */
  actionsColumn: string
  rowsPerPage: string
  /** Which rows are showing, when the total is known. */
  rowRange: string
  /** Which rows are showing, when it is not. */
  rowRangeOpen: string
  pageOf: string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
  emptyTitle: string
  emptyDescription: string
  noMatchesTitle: string
  noMatchesDescription: string
  clearFilters: string
  errorTitle: string
  retry: string
  /** Read in place of an empty cell's dash. */
  notSet: string
  /** Announced while a change is loading. */
  loading: string
  yes: string
  no: string
}

/**
 * The English defaults for every `DataTable` string. Pass a partial copy as
 * `labels` to translate the table, or build a whole one from this:
 *
 * ```tsx
 * const labels: Partial<DataTableLabels> = { selected: "{count} sélectionnés", rowsPerPage: "Lignes par page" }
 * <DataTable labels={labels} … />
 * ```
 */
export const DATA_TABLE_LABELS: DataTableLabels = {
  selectAll: "Select all rows on this page",
  selectRow: "Select {name}",
  selected: "{count} selected",
  bulkActions: "Bulk actions",
  clearSelection: "Clear selection",
  pageSelected: "All {count} rows on this page are selected.",
  selectAllMatching: "Select all {count} matching",
  allMatchingSelected: "All {count} matching rows are selected.",
  rowActions: "Actions for {name}",
  actionsColumn: "Actions",
  rowsPerPage: "Rows per page",
  rowRange: "{from}–{to} of {total}",
  rowRangeOpen: "{from}–{to}",
  pageOf: "Page {page} of {pageCount}",
  firstPage: "First page",
  previousPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
  emptyTitle: "Nothing here yet",
  emptyDescription: "Rows appear here once there is data.",
  noMatchesTitle: "No matches",
  noMatchesDescription: "No rows match the current filters or search.",
  clearFilters: "Clear filters",
  errorTitle: "This table could not load",
  retry: "Try again",
  notSet: "Not set",
  loading: "Loading",
  yes: "Yes",
  no: "No",
}

export function mergeDataTableLabels(labels?: Partial<DataTableLabels>): DataTableLabels {
  return labels ? { ...DATA_TABLE_LABELS, ...labels } : DATA_TABLE_LABELS
}

/**
 * Fill a label template. Numbers are formatted for `locale`; a name with no
 * value is left as it is, so a typo shows rather than vanishing.
 */
export function fillLabel(
  template: string,
  values: Record<string, string | number>,
  locale: string
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    if (value === undefined) return match
    return typeof value === "number" ? value.toLocaleString(locale) : value
  })
}

/* ---------------------------------------------------------------- values */

export function columnType<Row>(column: DataTableColumn<Row>): DataTableColumnType {
  return column.type ?? "text"
}

/** The accessor's value for a row. */
export function getCellValue<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  const accessor = column.accessor ?? (column.id as keyof Row)
  return typeof accessor === "function"
    ? accessor(row)
    : (row as Record<PropertyKey, unknown>)[accessor as PropertyKey]
}

export function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === ""
}

function isUser(value: unknown): value is DataTableUser {
  return typeof value === "object" && value !== null && "name" in value
}

function toDate(value: unknown): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? undefined : date
  }
  return undefined
}

/** The day a date or datetime value falls on in `timeZone`, as an `ISODate`. */
export function dayOf(value: unknown, timeZone: string): ISODate | undefined {
  if (isISODate(value)) return value
  const date = toDate(value)
  if (!date) return undefined
  // en-CA writes YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

export type FormatContext = { locale: string; timeZone: string; labels: DataTableLabels }

/**
 * A value as text, as its column type formats it: what a plain cell shows,
 * and what sorting and search compare for `status` and `user` columns.
 * An empty value is `""`.
 */
export function formatCellValue<Row>(
  column: DataTableColumn<Row>,
  value: unknown,
  { locale, timeZone, labels }: FormatContext
): string {
  if (isEmptyValue(value)) return ""
  switch (columnType(column)) {
    case "number":
      return new Intl.NumberFormat(locale, column.format as Intl.NumberFormatOptions).format(
        Number(value)
      )
    case "currency":
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: column.currency ?? "USD",
        ...(column.format as Intl.NumberFormatOptions),
      }).format(Number(value))
    case "percent":
      // 0.25 is 25%, as Intl reads it.
      return new Intl.NumberFormat(locale, {
        style: "percent",
        maximumFractionDigits: 1,
        ...(column.format as Intl.NumberFormatOptions),
      }).format(Number(value))
    case "date": {
      if (isISODate(value)) {
        return formatDate(value, { locale, format: column.format as Intl.DateTimeFormatOptions })
      }
      const date = toDate(value)
      if (!date) return String(value)
      return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        ...(column.format as Intl.DateTimeFormatOptions),
        timeZone,
      }).format(date)
    }
    case "datetime": {
      const date = toDate(value)
      if (!date) return String(value)
      // A fixed zone, so a server render and the browser print the same text.
      return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
        ...(column.format as Intl.DateTimeFormatOptions),
        timeZone,
      }).format(date)
    }
    case "boolean":
      return value ? labels.yes : labels.no
    case "status":
      return column.options?.find((option) => option.value === value)?.label ?? String(value)
    case "user":
      return isUser(value) ? value.name : String(value)
    default:
      return String(value)
  }
}

/**
 * The value a column sorts by. Numbers, booleans and dates sort by value;
 * `status` sorts by its label and `user` by name. Empty values become
 * `undefined`, which always sorts last.
 */
export function sortValue<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  const value = getCellValue(column, row)
  if (isEmptyValue(value)) return undefined
  switch (columnType(column)) {
    case "number":
    case "currency":
    case "percent":
      return Number(value)
    case "boolean":
      return value ? 1 : 0
    case "date":
    case "datetime": {
      if (isISODate(value)) return value
      const date = toDate(value)
      return date ? date.toISOString() : undefined
    }
    case "status":
      return column.options?.find((option) => option.value === value)?.label ?? String(value)
    case "user":
      return isUser(value) ? value.name : String(value)
    default:
      return String(value)
  }
}

/* ----------------------------------------------------- client-mode query */

/** Does this cell value pass the filter? */
export function matchesFilter(raw: unknown, filter: DataTableFilter, timeZone: string): boolean {
  const value = isUser(raw) ? raw.name : raw
  switch (filter.type) {
    case "text": {
      const text = isEmptyValue(value) ? "" : String(value).toLocaleLowerCase()
      if (filter.operator === "is-empty") return text === ""
      const term = filter.value.toLocaleLowerCase()
      if (filter.operator === "is") return text === term
      if (filter.operator === "starts-with") return text.startsWith(term)
      return text.includes(term)
    }
    case "number": {
      if (isEmptyValue(value)) return false
      const n = Number(value)
      if (Number.isNaN(n)) return false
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
      const has = !isEmptyValue(value) && filter.value.includes(String(value))
      return filter.operator === "any-of" ? has : !has
    }
    case "boolean":
      return Boolean(value) === filter.value
    case "date": {
      const day = dayOf(value, timeZone)
      if (!day) return false
      if (filter.operator === "between") {
        return (
          compareISODates(day, filter.value.from) >= 0 && compareISODates(day, filter.value.to) <= 0
        )
      }
      const order = compareISODates(day, filter.value)
      return filter.operator === "before" ? order < 0 : order > 0
    }
  }
}

/**
 * Client mode: the rows that match `state.filters` and `state.q`. A filter on
 * an id that is not a column is skipped, because the app applies those.
 */
export function applyClientQuery<Row>(
  rows: Row[],
  columns: DataTableColumn<Row>[],
  { filters, q }: Pick<DataTableState, "filters" | "q">,
  context: FormatContext
): Row[] {
  const byId = new Map(columns.map((column) => [column.id, column]))
  const active = filters.filter((filter) => byId.has(filter.column))
  const term = q.trim().toLocaleLowerCase()
  const searchable = columns.filter((column) => column.searchable)
  if (!active.length && (!term || !searchable.length)) return rows

  return rows.filter((row) => {
    for (const filter of active) {
      const column = byId.get(filter.column)!
      if (!matchesFilter(getCellValue(column, row), filter, context.timeZone)) return false
    }
    if (!term || !searchable.length) return true
    return searchable.some((column) =>
      formatCellValue(column, getCellValue(column, row), context).toLocaleLowerCase().includes(term)
    )
  })
}
