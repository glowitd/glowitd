// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// No "use client": the server-side `searchParams` parser imports these types
// and the label defaults, so this module must stay importable on the server.

import type * as React from "react"

import type { DateRangeValue, ISODate } from "../lib/dates"

/* ---------------------------------------------------------------- columns */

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

export type FilterType = "text" | "number" | "enum" | "date" | "boolean"

export type StatusVariant = "success" | "warning" | "info" | "destructive" | "muted"

/** One choice of an `enum` filter, a `select` editor, or a `status` column. */
export type DataTableOption = {
  value: string
  label: string
  /** For `status` columns: the badge or dot colour. */
  variant?: StatusVariant
}

export type DataTableEditorType = "text" | "number" | "select" | "combobox" | "checkbox" | "date"

export type DataTableEditorProps<Row> = {
  row: Row
  value: unknown
  /** Commit a new value. The editor closes; `onCellEdit` runs. */
  commit: (value: unknown) => void
  /** Close without saving. */
  cancel: () => void
}

export type DataTableAggregate = "sum" | "count" | "mean" | "min" | "max"

export type DataTableColumn<Row> = {
  /** Unique, URL-safe: it names the column in the URL (`sort=size.desc`). */
  id: string
  header: string
  /** Where the value comes from. Default: `row[id]`. */
  accessor?: keyof Row | ((row: Row) => unknown)
  /** Sets alignment, formatting, the default filter and the default editor. Default `"text"`. */
  type?: DataTableColumnType
  /** Overrides the type's rendering. */
  cell?: (context: { row: Row; value: unknown }) => React.ReactNode
  /** `Intl` options for `number`, `currency`, `percent`, `date` and `datetime`. */
  format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions
  /** ISO 4217 code for `currency`. Default `"USD"`. */
  currency?: string
  /** `status`: a `Badge` (default) or a `StatusDot` beside the label. */
  statusDisplay?: "badge" | "dot"
  /** Options for `status` columns, `enum` filters and `select` / `combobox` editors. */
  options?: DataTableOption[]

  /* ----- feature switches; each overrides the table-level prop */
  sortable?: boolean
  hideable?: boolean
  resizable?: boolean
  pinnable?: boolean
  reorderable?: boolean
  groupable?: boolean
  /** Client mode: global search looks in this column. Default `false`. */
  searchable?: boolean
  /** The filter this column offers. Default: from `type`. `false` for none. */
  filter?: FilterType | false
  /** Turns on editing for this column (with the table's `onCellEdit`). */
  editor?: DataTableEditorType | ((props: DataTableEditorProps<Row>) => React.ReactNode)
  /** Client mode, with grouping: how group rows summarise this column. */
  aggregate?: DataTableAggregate

  /* ----- layout */
  /** Width in px. Default: from `type`. */
  width?: number
  minWidth?: number
  maxWidth?: number
  /** Pinned on first render. */
  pin?: "start" | "end"
  /** Hidden on first render. */
  hidden?: boolean
  /** The column `rowHref` turns into the row's link. Default: the first column. */
  primary?: boolean
  /** The text written to CSV. Default: the formatted value. */
  exportValue?: (row: Row) => string
}

/* ---------------------------------------------------------------- filters */

export type TextOperator = "contains" | "is" | "starts-with" | "is-empty"
export type NumberOperator = "eq" | "neq" | "lt" | "gt" | "between"
export type EnumOperator = "any-of" | "none-of"
export type DateOperator = "before" | "after" | "between"
export type BooleanOperator = "is"

/**
 * One active filter. All filters must match (AND).
 *
 * A `date` filter with `preset` keeps the preset's id in the URL, so a shared
 * link keeps meaning "the last 7 days"; `value` is the range it resolved to.
 */
export type FilterValue =
  | { column: string; type: "text"; operator: TextOperator; value: string }
  | { column: string; type: "number"; operator: Exclude<NumberOperator, "between">; value: number }
  | { column: string; type: "number"; operator: "between"; value: [number, number] }
  | { column: string; type: "enum"; operator: EnumOperator; value: string[] }
  | { column: string; type: "date"; operator: "before" | "after"; value: ISODate }
  | { column: string; type: "date"; operator: "between"; value: DateRangeValue; preset?: string }
  | { column: string; type: "boolean"; operator: "is"; value: boolean }

export type FilterField = {
  id: string
  label: string
  type: FilterType
  /** `enum`: the choices. */
  options?: DataTableOption[]
  /** `enum`: load options from the server as the person types. */
  onSearchChange?: (query: string) => void
  loading?: boolean
}

/* ------------------------------------------------------------------ state */

export type SortDirection = "asc" | "desc"

/** What the table reports, and what the server-side parser returns. */
export type DataTableState = {
  sort: { column: string; direction: SortDirection }[]
  filters: FilterValue[]
  /** Global search. */
  q: string
  /** 1-based, for `pagination="pages"`. */
  page: number
  pageSize: number
  /** For `pagination="cursor"` and `"infinite"`: the app's opaque cursor. */
  cursor?: string
}

export const DEFAULT_DATA_TABLE_STATE: DataTableState = {
  sort: [],
  filters: [],
  q: "",
  page: 1,
  pageSize: 25,
}

export type Density = "compact" | "default" | "comfortable"

/** The layout a reader can change. Together with the filters, it makes a view. */
export type DataTableLayout = {
  columnOrder: string[]
  hidden: string[]
  widths: Record<string, number>
  pinned: { start: string[]; end: string[] }
  density: Density
}

export type DataTableView = {
  id: string
  name: string
  layout: DataTableLayout
  filters: FilterValue[]
  sort: DataTableState["sort"]
  q: string
}

/**
 * What a bulk action runs on. After "Select all N matching" in server mode the
 * app gets the query, not the ids, so it can run the action on the server.
 */
export type DataTableSelection<Row> =
  | { all: false; ids: string[]; rows: Row[] }
  | { all: true; except: string[]; filters: FilterValue[]; q: string; count: number }

/**
 * A row action. Data, not elements, because the same list renders twice: in a
 * `DropdownMenu` and in a `ContextMenu`, which need different item components.
 */
export type DataTableRowAction =
  | {
      label: string
      icon?: React.ReactNode
      onSelect?: () => void
      href?: string
      destructive?: boolean
      disabled?: boolean
    }
  | "separator"

/* ----------------------------------------------------------------- labels */

export type DataTableLabels = {
  search: string
  addFilter: string
  clearAll: string
  filters: (count: number) => string
  removeFilter: (label: string) => string
  apply: string
  rowsPerPage: string
  pageOf: (page: number, pageCount: number) => string
  rowsRange: (from: number, to: number, total?: number) => string
  previousPage: string
  nextPage: string
  loadMore: string
  selected: (count: number) => string
  selectAllMatching: (count: number) => string
  allMatchingSelected: (count: number) => string
  clearSelection: string
  selectRow: string
  selectAll: string
  rowActions: string
  columns: string
  density: string
  densities: Record<Density, string>
  sortAscending: string
  sortDescending: string
  clearSort: string
  hideColumn: string
  pinStart: string
  pinEnd: string
  unpin: string
  moveLeft: string
  moveRight: string
  groupBy: string
  ungroup: string
  resizeColumn: (header: string) => string
  expandRow: string
  collapseRow: string
  views: string
  saveView: string
  deleteView: string
  viewName: string
  export: string
  exportAll: string
  exportSelected: string
  emptyTitle: string
  emptyDescription: string
  noMatchesTitle: string
  noMatchesDescription: string
  clearFilters: string
  errorTitle: string
  retry: string
  editFailed: string
  yes: string
  no: string
  operators: {
    contains: string
    is: string
    "starts-with": string
    "is-empty": string
    eq: string
    neq: string
    lt: string
    gt: string
    between: string
    "any-of": string
    "none-of": string
    before: string
    after: string
  }
}

export const DATA_TABLE_LABELS: DataTableLabels = {
  search: "Search",
  addFilter: "Filter",
  clearAll: "Clear all",
  filters: (count) => (count ? `Filters (${count})` : "Filters"),
  removeFilter: (label) => `Remove filter: ${label}`,
  apply: "Apply",
  rowsPerPage: "Rows per page",
  pageOf: (page, count) => `Page ${page} of ${count}`,
  rowsRange: (from, to, total) =>
    total === undefined ? `${from}–${to}` : `${from}–${to} of ${total.toLocaleString("en-US")}`,
  previousPage: "Previous page",
  nextPage: "Next page",
  loadMore: "Load more",
  selected: (count) => `${count.toLocaleString("en-US")} selected`,
  selectAllMatching: (count) => `Select all ${count.toLocaleString("en-US")} matching`,
  allMatchingSelected: (count) => `All ${count.toLocaleString("en-US")} matching rows are selected.`,
  clearSelection: "Clear selection",
  selectRow: "Select row",
  selectAll: "Select all rows on this page",
  rowActions: "Row actions",
  columns: "Columns",
  density: "Density",
  densities: { compact: "Compact", default: "Default", comfortable: "Comfortable" },
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  clearSort: "Clear sort",
  hideColumn: "Hide column",
  pinStart: "Pin to start",
  pinEnd: "Pin to end",
  unpin: "Unpin",
  moveLeft: "Move left",
  moveRight: "Move right",
  groupBy: "Group by this column",
  ungroup: "Ungroup",
  resizeColumn: (header) => `Resize ${header} column`,
  expandRow: "Expand row",
  collapseRow: "Collapse row",
  views: "Views",
  saveView: "Save current view…",
  deleteView: "Delete view",
  viewName: "View name",
  export: "Export",
  exportAll: "Export CSV",
  exportSelected: "Export selected rows",
  emptyTitle: "Nothing here yet",
  emptyDescription: "Rows appear here once there is data.",
  noMatchesTitle: "No matches",
  noMatchesDescription: "No rows match these filters.",
  clearFilters: "Clear filters",
  errorTitle: "This table could not load",
  retry: "Try again",
  editFailed: "The change was not saved",
  yes: "Yes",
  no: "No",
  operators: {
    contains: "contains",
    is: "is",
    "starts-with": "starts with",
    "is-empty": "is empty",
    eq: "=",
    neq: "≠",
    lt: "<",
    gt: ">",
    between: "between",
    "any-of": "is any of",
    "none-of": "is none of",
    before: "before",
    after: "after",
  },
}

export type DataTableLabelsInput = Partial<Omit<DataTableLabels, "operators" | "densities">> & {
  operators?: Partial<DataTableLabels["operators"]>
  densities?: Partial<DataTableLabels["densities"]>
}

export function mergeDataTableLabels(labels?: DataTableLabelsInput): DataTableLabels {
  if (!labels) return DATA_TABLE_LABELS
  return {
    ...DATA_TABLE_LABELS,
    ...labels,
    operators: { ...DATA_TABLE_LABELS.operators, ...labels.operators },
    densities: { ...DATA_TABLE_LABELS.densities, ...labels.densities },
  }
}
