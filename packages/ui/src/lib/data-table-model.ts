// `DataTable`'s types, defaults and pure helpers. No "use client": a Server
// Component imports `DEFAULT_DATA_TABLE_STATE` and `DATA_TABLE_LABELS` from
// here, and a server-side parser of the table's state will build on these types.

import type * as React from "react"

import {
  DATE_PICKER_LABELS,
  compareISODates,
  formatDate,
  formatDateRange,
  isISODate,
  utcNoon,
  type DateRangePreset,
  type DateRangeValue,
  type ISODate,
} from "./dates"
import { formatNumberValue, type NumberValueType } from "./number-format"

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
  /**
   * Renders the cell, in place of the type's rendering. `value` is the
   * accessor's result. It is called during render, not mounted as a
   * component, so it must not call hooks: render a component of your own
   * from it instead. That also keeps the columns definable in a module with
   * no `"use client"`, which `defineDataTable` needs.
   */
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
  /** Overrides the table's `hideable` for this column, in either direction. */
  hideable?: boolean
  /** Overrides the table's `reorderable` for this column, in either direction. */
  reorderable?: boolean
  /** Overrides the table's `resizable` for this column, in either direction. */
  resizable?: boolean
  /** Overrides the table's `pinnable` for this column, in either direction. */
  pinnable?: boolean
  /** Client mode: the search in `state.q` looks in this column. Default `false`. */
  searchable?: boolean
  /**
   * The filter `FilterBar` offers for this column, once the table is
   * `filterable`. Default: from `type`: `number`, `currency` and `percent`
   * filter as `number`, `date` and `datetime` as `date`, `status` as `enum`
   * (with the column's `options`), `boolean` as `boolean`, and `text` and
   * `user` as `text`. `false` offers none. An object sets the field's `type`,
   * `label`, `options` or date `presets`.
   */
  filter?: DataTableFilterType | false | DataTableColumnFilter
  /**
   * Width in px. Columns have fixed widths (the table uses `table-layout: fixed`),
   * and space left over goes to an empty column at the end. Default: from `type`:
   * 200 for `text` and `user`, 190 for `datetime`, 140 for `status`, 130 for
   * `currency` and `date`, 110 for `number`, 100 for `percent`, 90 for `boolean`.
   */
  width?: number
  /** The narrowest the column can be, in px, also when it is resized. Default `60`. */
  minWidth?: number
  /** The widest the column can be, in px, also when it is resized. Default `800`. */
  maxWidth?: number
  /** The column `rowHref` and `onRowClick` turn into the row's link or button. Default: the first column. */
  primary?: boolean
  /**
   * The reader can edit this column's cells, once the table has
   * `onCellEdit`. Default: `true` when the column sets `editor`, `false`
   * otherwise. So `editable: true` takes the editor from `type`, an `editor`
   * alone opts in with that editor, and `editable: false` turns an `editor`
   * off. A `user` column has no editor from its type: give it one.
   */
  editable?: boolean
  /**
   * How a cell is edited. Default: from `type`: `text` edits as `"text"`,
   * `number`, `currency` and `percent` as `"number"`, `date` and `datetime`
   * as `"date"`, `boolean` as `"checkbox"` and `status` as `"select"` (with
   * the column's `options`). A function renders an editor of your own.
   *
   * What each editor hands `onCellEdit`:
   *
   * - `"text"`: a string.
   * - `"number"`: a number, or `null` once the box is emptied. A `percent`
   *   column edits `25` for a value of `0.25`, and hands back `0.25`.
   * - `"select"` and `"combobox"`: the chosen option's `value`, from `options`.
   * - `"checkbox"`: a boolean. The cell shows a checkbox, and Enter, Space
   *   or a click toggles it and saves at once.
   * - `"date"`: an `ISODate` for a `date` column. A `datetime` column edits
   *   its day and keeps its time of day in the table's `timeZone`, and hands
   *   back the same kind it holds: a `Date`, a timestamp or an ISO 8601 string.
   */
  editor?: DataTableEditor<Row>
  /**
   * Overrides the table's `groupable` for this column, in either direction.
   * Client mode only. Rows group by the value as the column shows it: a
   * `status` by its option, a `user` by name, and a `date` or `datetime` by
   * its day in the table's `timeZone`.
   */
  groupable?: boolean
  /**
   * What a group row shows in this column: a value worked out from the
   * group's rows, formatted as the column formats its cells.
   *
   * - `"sum"` and `"average"`: `number`, `currency` and `percent` columns.
   * - `"min"` and `"max"`: those, and `date` and `datetime` (the earliest
   *   and latest).
   * - `"count"`: any column. How many of the group's rows have a value in
   *   it, shown as a plain number.
   *
   * Empty cells are left out of every aggregate. Default: none.
   */
  aggregate?: DataTableAggregate
  /**
   * Overrides which columns a CSV export writes, in either direction. By
   * default an export writes the columns showing; `false` leaves this one
   * out even while it shows, and `true` writes it even while it is hidden,
   * after the columns showing.
   */
  exportable?: boolean
  /**
   * The text a CSV export writes for this column, in place of the value as
   * the column's type formats it. Give one to a column whose `cell` renders
   * something other than its value. Like `cell`, it is called with the row
   * and the accessor's result.
   */
  exportValue?: (context: { row: Row; value: unknown }) => string
}

/** What a group row shows in a column: see a column's `aggregate`. */
export type DataTableAggregate = "sum" | "count" | "average" | "min" | "max"

/** The editors a `DataTable` column can use without writing one. */
export type DataTableEditorType = "text" | "number" | "select" | "combobox" | "checkbox" | "date"

/**
 * What an editor of your own receives. The table keeps the `draft`, so Tab
 * can save it: call `setDraft` as the reader types, `commit()` to save the
 * draft (or `commit(value)` to save a value outright), and `cancel()` to
 * close without saving. Escape and Tab are the table's; Enter is yours.
 */
export type DataTableEditorProps<Row> = {
  row: Row
  /** The cell's value before the edit. */
  value: unknown
  draft: unknown
  setDraft: (draft: unknown) => void
  /** Saves `value` when given, otherwise the draft, and ends the edit. */
  commit: (value?: unknown) => void
  cancel: () => void
  /** A name for your control, such as "Branch for web-storefront-001". */
  label: string
}

/**
 * A column's editor: a built-in one, or a function that renders your own.
 * The function is called during render, not mounted as a component, so it
 * must not call hooks: render a component of your own from it, and focus its
 * control on mount (`autoFocus`).
 */
export type DataTableEditor<Row> = DataTableEditorType | ((props: DataTableEditorProps<Row>) => React.ReactNode)

/** The editor each column type gets unless its `editor` says otherwise. `user` has none. */
export const DATA_TABLE_DEFAULT_EDITORS: Partial<Record<DataTableColumnType, DataTableEditorType>> = {
  text: "text",
  number: "number",
  currency: "number",
  percent: "number",
  date: "date",
  datetime: "date",
  boolean: "checkbox",
  status: "select",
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

/** How a field filters, which sets its operators and its value control in `FilterBar`. */
export type DataTableFilterType = DataTableFilter["type"]

/** Every operator a filter can have: `DataTableFilter["operator"]`. */
export type DataTableFilterOperator = DataTableFilter["operator"]

/** The operators of each filter type, in the order `FilterBar` lists them. The first is the default. */
export const DATA_TABLE_FILTER_OPERATORS: {
  readonly [Type in DataTableFilterType]: readonly Extract<DataTableFilter, { type: Type }>["operator"][]
} = {
  text: ["contains", "is", "starts-with", "is-empty"],
  number: ["eq", "neq", "lt", "gt", "between"],
  enum: ["any-of", "none-of"],
  date: ["between", "before", "after"],
  boolean: ["is"],
}

/** The filter type a column offers unless its `filter` says otherwise. */
export const DATA_TABLE_DEFAULT_FILTERS: Record<DataTableColumnType, DataTableFilterType> = {
  text: "text",
  number: "number",
  currency: "number",
  percent: "number",
  date: "date",
  datetime: "date",
  boolean: "boolean",
  status: "enum",
  user: "text",
}

/**
 * One thing a `FilterBar` can filter on: a column of a table, a field of a
 * card, or a filter that matches no column, such as "Owner is me".
 */
export type DataTableFilterField = {
  /** The filter's `column` in the state, and its key in the URL (`f.<id>.<operator>`). URL-safe. */
  id: string
  /** The field's name in the "+ Filter" list and on its chip. */
  label: string
  type: DataTableFilterType
  /** `enum`: the choices. The parser drops a value from the URL that is not one of them. */
  options?: DataTableOption[]
  /**
   * `date`: the presets listed beside the calendar for `between`. Default:
   * every built-in preset. The URL keeps the preset's id, so the server
   * resolves the same list.
   */
  presets?: DateRangePreset[]
  /**
   * `enum`: called with the search text as the person types in the list.
   * Setting it turns off the list's own filtering, so load matching `options`
   * yourself. A function, so set it in a client component.
   */
  onSearchChange?: (query: string) => void
  /** `enum`: shows a spinner in the list while `onSearchChange` results load. */
  loading?: boolean
  /**
   * `number`: how the value is typed and shown on the chip. A `percent`
   * field is typed as "25" and filters on 0.25. Default `"number"`;
   * `filterFieldsFor` takes it from a `currency` or `percent` column.
   */
  valueType?: NumberValueType
  /** `number`: ISO 4217 code for a `currency` field. Default `"USD"`. */
  currency?: string
  /** `number`: `Intl.NumberFormat` options, laid over the value type's own. */
  format?: Intl.NumberFormatOptions
}

/** A column's `filter`, as an object: any of the field's settings, over those the column implies. */
export type DataTableColumnFilter = Partial<Omit<DataTableFilterField, "id">>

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

  /* ----- the toolbar and `FilterBar` */
  /** The search box's name for screen readers. */
  search: string
  /** The search box's placeholder. */
  searchPlaceholder: string
  /** The "+ Filter" button. */
  addFilter: string
  /** The search box in the "+ Filter" list of fields. */
  filterFields: string
  /** The "+ Filter" list when no field matches its search. */
  noFields: string
  /** The button that removes every filter. */
  clearAll: string
  /** The bar's name, and the sheet's title below `md`. */
  filters: string
  /** The button that opens the sheet below `md`, once a filter is on. */
  filtersCount: string
  /** A chip's remove button. `{filter}` is the chip's text. */
  removeFilter: string
  /** Applies a text, number, list or yes-or-no filter. */
  apply: string
  /** The operator dropdown in a filter's popover. */
  operator: string
  /** The first box of a number `between`. */
  from: string
  /** The second box of a number `between`. */
  to: string
  /** The search box of an `enum` list. `{field}` is the field's label. */
  searchOptions: string
  /** An `enum` list when no option matches its search. */
  noOptions: string
  /** Beside the spinner while an `enum` list's options load. */
  loadingOptions: string
  /** The operator names, on chips and in the operator dropdown. */
  operators: Record<DataTableFilterOperator, string>

  /* ----- layout */
  /** The toolbar button and menu that show and hide columns. */
  columns: string
  /** The item in the columns menu that puts every column back as the table started. */
  resetColumns: string
  /** The toolbar button and menu that set the row height. */
  density: string
  densityCompact: string
  densityDefault: string
  densityComfortable: string
  /** A header's menu button. `{column}` is the header text. */
  columnMenu: string
  moveLeft: string
  moveRight: string
  pinStart: string
  pinEnd: string
  unpin: string
  hideColumn: string
  /** A header's resize handle. `{column}` is the header text. */
  resizeColumn: string
  /** Announced after a column moves. `{column}`, `{position}` and `{count}`. */
  columnMoved: string

  /* ----- `cursor` and `infinite` paging */
  /** The selection checkbox in the header, when rows load in batches. */
  selectAllLoaded: string
  /** The banner once every loaded row is selected. */
  loadedSelected: string
  /** The footer's button with `pagination="cursor"`. */
  loadMore: string
  /** The last row while more rows load, also announced. */
  loadingMore: string
  /** Shown when `onLoadMore` throws, beside a "Try again" button. */
  loadMoreError: string
  /** How many rows have loaded, when the total is not known. */
  rowsLoaded: string
  /** How many rows have loaded, out of `rowCount`. */
  rowsLoadedOf: string

  /* ----- editing */
  /** An editor's name for screen readers. `{column}` and `{name}`, the row's primary cell as text. */
  editCell: string
  /** Announced, and shown on the cell, when `onCellEdit` throws. `{column}`, `{name}` and `{message}`. */
  editFailed: string
  /** The `{message}` when the error `onCellEdit` threw has none. */
  editFailedFallback: string

  /* ----- grouping and expansion */
  /** The toolbar button and menu that group the rows. */
  groupBy: string
  /** The toolbar button once rows are grouped. `{count}` is how many columns they group by. */
  groupByCount: string
  /** The item in the toolbar menu that removes every grouping. */
  ungroupAll: string
  /** In a header's menu. `{column}` is the header text. */
  groupByColumn: string
  /** In a header's menu, once the rows group by that column. `{column}` is the header text. */
  ungroupColumn: string
  /** A group row's count beside its value, for one row. */
  groupCountOne: string
  /** A group row's count beside its value. `{count}`. */
  groupCount: string
  /** A group's name in its expand button and selection checkbox: `{column}` and `{value}`. */
  groupName: string
  /** Which groups are showing, in the footer while the rows are grouped. */
  groupRange: string
  /** The expand button of a row or group, with `aria-expanded`. `{name}` is the row's primary cell as text, or the group's name. */
  expandRow: string
  /** The row shown while `onExpand` loads a row's children, also announced. */
  loadingChildren: string
  /** Shown when `onExpand` throws, beside a "Try again" button, also announced. `{name}` is the row's primary cell as text. */
  childrenError: string
  /** The short names of the aggregates, shown before a group row's values. */
  aggregates: Record<DataTableAggregate, string>

  /* ----- views */
  /** The toolbar button and menu of saved views. */
  views: string
  /** The menu's line when there are no saved views. */
  noViews: string
  /** The menu item that opens the save dialog. */
  saveView: string
  /** The save dialog's title. */
  saveViewTitle: string
  /** The save dialog's description. */
  saveViewDescription: string
  /** The save dialog's name field. */
  viewName: string
  /** Shown under the name field when it is empty. */
  viewNameRequired: string
  /** Shown under the name field when a view of that name exists. `{name}`. */
  viewNameTaken: string
  /** The save dialog's submit button. */
  save: string
  /** The save dialog's cancel button. */
  cancel: string
  /** Shown in the save dialog when `onSaveView` throws. `{message}`. */
  saveViewFailed: string
  /** The `{message}` when the error `onSaveView` threw has none. */
  saveViewFailedFallback: string
  /** The submenu of views to delete. */
  deleteView: string
  /** Announced once a view is saved. `{name}`. */
  viewSaved: string
  /** Announced once a view is applied. `{name}`. */
  viewApplied: string
  /** Announced once a view is deleted. `{name}`. */
  viewDeleted: string
  /** Announced, and shown as a toast, when `onDeleteView` throws. `{name}` and `{message}`. */
  deleteViewFailed: string

  /* ----- export */
  /** The toolbar button that exports, or opens the export menu. */
  export: string
  /** The export menu's item for every matching row. */
  exportAll: string
  /** The export menu's item for the selected rows. `{count}`. */
  exportSelected: string
  /** Announced after a CSV download starts. `{count}` rows. */
  exportDone: string
  /** Announced, and shown as a toast, when `onExport` throws. `{message}`. */
  exportFailed: string
  /** The `{message}` when the error `onExport` threw has none. */
  exportFailedFallback: string
}

/**
 * Labels as a `labels` prop takes them: any of them, with `operators` and
 * `aggregates` merged entry by entry.
 */
export type DataTableLabelsInput = Partial<Omit<DataTableLabels, "operators" | "aggregates">> & {
  operators?: Partial<DataTableLabels["operators"]>
  aggregates?: Partial<DataTableLabels["aggregates"]>
}

/**
 * The English defaults for every `DataTable` and `FilterBar` string. Pass any
 * of them as `labels` to translate the table; `operators` merges operator by
 * operator, so you can pass only the ones you change:
 *
 * ```tsx
 * const labels: DataTableLabelsInput = {
 *   selected: "{count} sélectionnés",
 *   rowsPerPage: "Lignes par page",
 *   operators: { contains: "contient", "any-of": "est l’un de" },
 * }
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
  search: "Search",
  searchPlaceholder: "Search…",
  addFilter: "Filter",
  filterFields: "Filter by…",
  noFields: "No matching fields.",
  clearAll: "Clear all",
  filters: "Filters",
  filtersCount: "Filters ({count})",
  removeFilter: "Remove filter: {filter}",
  apply: "Apply",
  operator: "Operator",
  from: "From",
  to: "To",
  searchOptions: "Search {field}…",
  noOptions: "No matching options.",
  loadingOptions: "Loading…",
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
  columns: "Columns",
  resetColumns: "Reset columns",
  density: "Density",
  densityCompact: "Compact",
  densityDefault: "Default",
  densityComfortable: "Comfortable",
  columnMenu: "{column} column options",
  moveLeft: "Move left",
  moveRight: "Move right",
  pinStart: "Pin to start",
  pinEnd: "Pin to end",
  unpin: "Unpin",
  hideColumn: "Hide column",
  resizeColumn: "Resize {column}",
  columnMoved: "{column} moved to position {position} of {count}.",
  selectAllLoaded: "Select all loaded rows",
  loadedSelected: "All {count} loaded rows are selected.",
  loadMore: "Load more",
  loadingMore: "Loading more rows…",
  loadMoreError: "More rows could not load.",
  rowsLoaded: "{count} rows",
  rowsLoadedOf: "{count} of {total} rows",
  editCell: "{column} for {name}",
  editFailed: "{column} for {name} was not saved. {message}",
  editFailedFallback: "The change could not be saved.",
  groupBy: "Group by",
  groupByCount: "Group by ({count})",
  ungroupAll: "Ungroup all",
  groupByColumn: "Group by {column}",
  ungroupColumn: "Stop grouping by {column}",
  groupCountOne: "1 row",
  groupCount: "{count} rows",
  groupName: "{column}: {value}",
  groupRange: "{from}–{to} of {total} groups",
  expandRow: "Expand {name}",
  loadingChildren: "Loading rows…",
  childrenError: "The rows under {name} could not load.",
  aggregates: { sum: "Total", count: "Count", average: "Avg", min: "Min", max: "Max" },
  views: "Views",
  noViews: "No saved views yet.",
  saveView: "Save view…",
  saveViewTitle: "Save view",
  saveViewDescription: "Saves the columns, filters, sort, search and grouping as they are now.",
  viewName: "Name",
  viewNameRequired: "Enter a name for the view.",
  viewNameTaken: "Saving replaces the view called {name}.",
  save: "Save",
  cancel: "Cancel",
  saveViewFailed: "The view was not saved. {message}",
  saveViewFailedFallback: "Try again.",
  deleteView: "Delete view",
  viewSaved: "Saved the view {name}.",
  viewApplied: "Showing the view {name}.",
  viewDeleted: "Deleted the view {name}.",
  deleteViewFailed: "The view {name} was not deleted. {message}",
  export: "Export",
  exportAll: "Export all rows",
  exportSelected: "Export {count} selected",
  exportDone: "Exported {count} rows as CSV.",
  exportFailed: "The export failed. {message}",
  exportFailedFallback: "Try again.",
}

/** `DATA_TABLE_LABELS` with a `labels` prop laid over it, `operators` and `aggregates` merged one by one. */
export function mergeDataTableLabels(labels?: DataTableLabelsInput): DataTableLabels {
  if (!labels) return DATA_TABLE_LABELS
  return {
    ...DATA_TABLE_LABELS,
    ...labels,
    operators: { ...DATA_TABLE_LABELS.operators, ...labels.operators },
    aggregates: { ...DATA_TABLE_LABELS.aggregates, ...labels.aggregates },
  }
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
    case "currency":
    case "percent":
      return formatNumberValue(Number(value), columnType(column) as NumberValueType, {
        locale,
        currency: column.currency,
        format: column.format as Intl.NumberFormatOptions,
      })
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

/* ------------------------------------------------------------ filter text */

/** A filter's chip text, in three parts: "Status", "is any of", "Running, Failed". */
export type FilterDescription = { field: string; operator: string; value: string }

/**
 * A filter as a chip reads it. A date preset reads as "Created is Last 30
 * days": `presetLabels` names the built-in presets, and a custom preset's
 * label comes from the field's `presets`.
 */
export function describeFilter(
  filter: DataTableFilter,
  field: DataTableFilterField | undefined,
  {
    labels,
    locale,
    presetLabels = DATE_PICKER_LABELS.presets,
  }: { labels: DataTableLabels; locale: string; presetLabels?: Record<string, string> }
): FilterDescription {
  const name = field?.label ?? filter.column
  let operator = labels.operators[filter.operator]
  let value = ""
  switch (filter.type) {
    case "text":
      value = filter.operator === "is-empty" ? "" : `“${filter.value}”`
      break
    case "number": {
      const format = (n: number) =>
        formatNumberValue(n, field?.valueType ?? "number", {
          locale,
          currency: field?.currency,
          format: field?.format,
        })
      value =
        filter.operator === "between"
          ? `${format(filter.value[0])}–${format(filter.value[1])}`
          : format(filter.value)
      break
    }
    case "enum": {
      const label = (v: string) => field?.options?.find((option) => option.value === v)?.label ?? v
      value = filter.value.map(label).join(", ")
      break
    }
    case "boolean":
      value = filter.value ? labels.yes : labels.no
      break
    case "date": {
      if (filter.operator !== "between") {
        value = formatDate(filter.value, { locale })
        break
      }
      const id = filter.preset
      const custom = field?.presets?.find((preset) => typeof preset === "object" && preset.id === id)
      const preset =
        id === undefined
          ? undefined
          : typeof custom === "object"
            ? custom.label
            : presetLabels[id]
      if (preset !== undefined) {
        // "Created is Last 30 days", not "Created between Last 30 days".
        operator = labels.operators.is
        value = preset
      } else {
        value = formatDateRange(filter.value, { locale })
      }
      break
    }
  }
  return { field: name, operator, value }
}

/* ---------------------------------------------------------------- editing */

/**
 * The editor a column's cells use, or `undefined` when they cannot be
 * edited: the column's `editor`, or its type's, once `editable` allows it.
 */
export function columnEditor<Row>(column: DataTableColumn<Row>): DataTableEditor<Row> | undefined {
  if (column.editable === false) return undefined
  if (column.editor !== undefined) return column.editor
  return column.editable ? DATA_TABLE_DEFAULT_EDITORS[columnType(column)] : undefined
}

/** A cell's value as its built-in editor holds it while the reader edits. */
export function toDraft<Row>(
  editor: DataTableEditorType,
  column: DataTableColumn<Row>,
  value: unknown,
  timeZone: string
): unknown {
  switch (editor) {
    case "number": {
      // A `number | null`, as `NumberInput` holds it. A percent stays a
      // fraction: the input shows 0.25 as "25".
      if (isEmptyValue(value)) return null
      const n = Number(value)
      return Number.isFinite(n) ? n : null
    }
    case "checkbox":
      return Boolean(value)
    case "date":
      return dayOf(value, timeZone) ?? ""
    default:
      return isEmptyValue(value) ? "" : String(value)
  }
}

/** The offset of `timeZone` from UTC at `date`, in ms. */
function zoneOffset(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value)
  const wall = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"), part("second"))
  return wall - (date.getTime() - date.getUTCMilliseconds())
}

/**
 * A `datetime` value moved to `day` in `timeZone`, keeping its time of day,
 * in the same form it came in: a `Date`, a timestamp or an ISO 8601 string.
 * An empty value becomes midnight of `day`, as an ISO 8601 string.
 */
export function moveToDay(value: unknown, day: ISODate, timeZone: string): Date | number | string {
  const date = toDate(value)
  const from = dayOf(value, timeZone)
  if (!date || !from) {
    const midnight = new Date(`${day}T00:00:00Z`)
    return new Date(midnight.getTime() - zoneOffset(midnight, timeZone)).toISOString()
  }
  const days = Math.round((utcNoon(day).getTime() - utcNoon(from).getTime()) / 86_400_000)
  const moved = new Date(date.getTime() + days * 86_400_000)
  // Across a daylight-saving change, keep the wall-clock time rather than the elapsed hours.
  const next = new Date(moved.getTime() + zoneOffset(date, timeZone) - zoneOffset(moved, timeZone))
  if (value instanceof Date) return next
  if (typeof value === "number") return next.getTime()
  return next.toISOString()
}

/** A built-in editor's draft as the value `onCellEdit` receives. */
export function fromDraft<Row>(
  editor: DataTableEditorType,
  column: DataTableColumn<Row>,
  draft: unknown,
  original: unknown,
  timeZone: string
): unknown {
  switch (editor) {
    case "number":
      if (draft === null || draft === undefined) return null
      return typeof draft === "number" && Number.isFinite(draft) ? draft : original
    case "checkbox":
      return Boolean(draft)
    case "date": {
      if (!isISODate(draft)) return original
      return columnType(column) === "datetime" ? moveToDay(original, draft, timeZone) : draft
    }
    default:
      return draft
  }
}

/** Whether an edit changed nothing, so `onCellEdit` need not run. Empty values are all the same. */
export function sameCellValue(a: unknown, b: unknown): boolean {
  if (isEmptyValue(a) && isEmptyValue(b)) return true
  const ta = a instanceof Date ? a.getTime() : a
  const tb = b instanceof Date ? b.getTime() : b
  return Object.is(ta, tb)
}

/* ------------------------------------------------- grouping and aggregation */

const RANGE_TYPES: ReadonlySet<DataTableColumnType> = new Set(["number", "currency", "percent", "date", "datetime"])

/** The column types each aggregate can summarise. `count` takes any. */
const AGGREGATE_TYPES: Record<Exclude<DataTableAggregate, "count">, ReadonlySet<DataTableColumnType>> = {
  sum: NUMERIC_COLUMN_TYPES,
  average: NUMERIC_COLUMN_TYPES,
  min: RANGE_TYPES,
  max: RANGE_TYPES,
}

/** A column's aggregate, or `undefined` when it has none or its type cannot take it. */
export function columnAggregate<Row>(column: DataTableColumn<Row>): DataTableAggregate | undefined {
  const aggregate = column.aggregate
  if (!aggregate) return undefined
  if (aggregate === "count") return aggregate
  return AGGREGATE_TYPES[aggregate].has(columnType(column)) ? aggregate : undefined
}

/**
 * The key a row groups under in a column: the value as the column shows it,
 * so two rows that read the same share a group. A `status` groups by its
 * option's value, a `user` by name, a `date` or `datetime` by its day in
 * `timeZone`, and an empty cell under `""`.
 */
export function groupKey<Row>(column: DataTableColumn<Row>, row: Row, timeZone: string): string {
  const value = getCellValue(column, row)
  if (isEmptyValue(value)) return ""
  switch (columnType(column)) {
    case "date":
    case "datetime":
      return dayOf(value, timeZone) ?? String(value)
    case "user":
      return isUser(value) ? value.name : String(value)
    case "boolean":
      return value ? "true" : "false"
    default:
      return value instanceof Date ? value.toISOString() : String(value)
  }
}

/**
 * The aggregate of `values`, each a row's `sortValue` in the column: numbers
 * for `number`, `currency` and `percent`, ISO 8601 strings for `date` and
 * `datetime`. Empty values are left out; with none left, `sum` and `count`
 * are 0 and the others `undefined`.
 */
export function aggregateValues(aggregate: DataTableAggregate, values: unknown[]): unknown {
  const present = values.filter((value) => !isEmptyValue(value))
  switch (aggregate) {
    case "count":
      return present.length
    case "sum":
    case "average": {
      const numbers = present.map(Number).filter((n) => !Number.isNaN(n))
      const sum = numbers.reduce((total, n) => total + n, 0)
      if (aggregate === "sum") return sum
      return numbers.length ? sum / numbers.length : undefined
    }
    case "min":
    case "max": {
      let result: number | string | undefined
      for (const value of present) {
        if (typeof value !== "number" && typeof value !== "string") continue
        if (result === undefined || (aggregate === "min" ? value < result : value > result)) result = value
      }
      return result
    }
  }
}

/** An aggregate as a group row shows it: through the column's type, except `count`, which is a plain number. */
export function formatAggregate<Row>(
  column: DataTableColumn<Row>,
  aggregate: DataTableAggregate,
  value: unknown,
  context: FormatContext
): string {
  if (isEmptyValue(value)) return ""
  if (aggregate === "count") return Number(value).toLocaleString(context.locale)
  return formatCellValue(column, value, context)
}
