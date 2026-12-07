// Saved views of a `DataTable`. No "use client": a view is plain data, so an
// app can load its views on the server and pass them to the table.

import { DATE_RANGE_PRESETS, isDateRangePresetId, presetId, resolveDateRangePreset } from "./dates"
import { completeLayout, orderedIds, type DataTableLayout } from "./data-table-layout"
import type {
  DataTableColumn,
  DataTableFilter,
  DataTableFilterField,
  DataTableSort,
} from "./data-table-model"

/**
 * Everything a view restores: how the columns are laid out, and which rows
 * show and in what order. What `onViewChange` reports and `onSaveView`
 * receives. It holds no page or page size, so a view opens on page 1 at the
 * reader's page size.
 */
export type DataTableViewState = {
  /** Column order, visibility, widths, pinning and density. */
  layout: DataTableLayout
  sort: DataTableSort[]
  filters: DataTableFilter[]
  /** The search text. */
  q: string
  /**
   * The column ids the rows group by, outermost first. Client mode only: a
   * server-mode table saves `[]` and ignores it when a view is applied.
   */
  grouping: string[]
}

/**
 * A named view, as the "Views" menu lists it. The app gives it an `id` when
 * it stores it, and passes the list back as `views`.
 *
 * A view is plain JSON, so it can go in a database, a cookie or
 * `localStorage` as it is. A date preset filter keeps its `preset` id, and the
 * table resolves it again when the view is applied, so "Last 30 days" still
 * means the last 30 days.
 *
 * ```ts
 * const failedThisMonth: DataTableView = {
 *   id: "failed-this-month",
 *   name: "Failed this month",
 *   layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["size"] },
 *   sort: [{ column: "created", direction: "desc" }],
 *   filters: [
 *     { column: "status", type: "enum", operator: "any-of", value: ["failed"] },
 *     { column: "created", type: "date", operator: "between", preset: "this-month", value: { from: "2026-12-01", to: "2026-12-07" } },
 *   ],
 *   q: "",
 *   grouping: [],
 * }
 * ```
 */
export type DataTableView = DataTableViewState & {
  /** The app's id for the view: what `onDeleteView` receives. */
  id: string
  /** The view's name in the "Views" menu. */
  name: string
}

/** A filter as two views compare it: a preset by its id, not by the days it resolved to on the day it was saved. */
function filterKey(filter: DataTableFilter): unknown {
  if (filter.type === "date" && filter.operator === "between" && filter.preset !== undefined) {
    return { ...filter, value: undefined }
  }
  return filter
}

/** The parts of a view that decide what shows, in a form two views compare equal in when they show the same. */
function viewKey<Row>(view: DataTableViewState, columns: DataTableColumn<Row>[]): string {
  const layout = completeLayout(view.layout)
  return JSON.stringify([
    orderedIds(columns, layout),
    [...layout.hidden].sort(),
    Object.entries(layout.widths).sort(([a], [b]) => a.localeCompare(b)),
    layout.pinned,
    layout.density,
    view.sort,
    view.filters.map(filterKey),
    view.q.trim(),
    view.grouping,
  ])
}

/** Whether two views show the same table: the view a menu marks as current. */
export function sameView<Row>(a: DataTableViewState, b: DataTableViewState, columns: DataTableColumn<Row>[]): boolean {
  return viewKey(a, columns) === viewKey(b, columns)
}

/**
 * The filters of a saved view, with each date preset resolved again for
 * today. A preset the field no longer offers keeps the days it was saved with.
 */
export function refreshPresets(
  filters: DataTableFilter[],
  fields: DataTableFilterField[],
  timeZone: string
): DataTableFilter[] {
  return filters.map((filter) => {
    if (filter.type !== "date" || filter.operator !== "between" || filter.preset === undefined) return filter
    const presets = fields.find((field) => field.id === filter.column)?.presets ?? DATE_RANGE_PRESETS
    const preset = presets.find((item) => presetId(item) === filter.preset)
    if (preset === undefined || (typeof preset !== "object" && !isDateRangePresetId(preset))) return filter
    return { ...filter, value: resolveDateRangePreset(preset, { timeZone }) }
  })
}
