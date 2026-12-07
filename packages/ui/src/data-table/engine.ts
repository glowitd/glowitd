// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// The only module that imports @tanstack/react-table. It owns the feature
// registry and converts Glow's column and state types to TanStack's and back,
// so TanStack never appears in a public signature (decision 3).

import {
  aggregationFn_count,
  aggregationFn_max,
  aggregationFn_mean,
  aggregationFn_min,
  aggregationFn_sum,
  columnFilteringFeature,
  columnGroupingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createFilteredRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  tableFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type SortingState,
} from "@tanstack/react-table"

import { DEFAULT_FILTER, DEFAULT_WIDTH, getValue, matchesFilter } from "./format"
import type { DataTableColumn, DataTableState, FilterValue } from "./types"

/**
 * Every feature DataTable can switch on, registered once at module scope as
 * v9 requires. A table switches features off with `enable*` options, but the
 * code for all of them ships regardless: v9's tree-shaking is per
 * `tableFeatures` call, and DataTable has one call because its feature props
 * are runtime values.
 */
export const features = tableFeatures({
  columnVisibilityFeature,
  columnOrderingFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnPinningFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  columnGroupingFeature,
  groupedRowModel: createGroupedRowModel(),
  rowAggregationFeature,
  aggregationFns: {
    sum: aggregationFn_sum,
    count: aggregationFn_count,
    mean: aggregationFn_mean,
    min: aggregationFn_min,
    max: aggregationFn_max,
  },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime },
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
})

export type Features = typeof features

/** A column's filters, all of which must match. TanStack allows one value per column, so it is a list. */
const glowFilterFn: FilterFn<Features, any> = (row, columnId, value: FilterValue[]) =>
  value.every((filter) => matchesFilter(row.getValue(columnId), filter))
glowFilterFn.autoRemove = (value: unknown) => !Array.isArray(value) || value.length === 0

export type TableSwitches = {
  sortable: boolean
  hideable: boolean
  resizable: boolean
  pinnable: boolean
  groupable: boolean
}

/** Glow column → TanStack column. Rendering stays Glow's: no `cell` or `header` templates go across. */
export function toTanStackColumns<Row extends object>(
  columns: DataTableColumn<Row>[],
  switches: TableSwitches
): ColumnDef<Features, Row & Record<string, any>, unknown>[] {
  return columns.map((column) => {
    const type = column.type ?? "text"
    const filter = column.filter ?? DEFAULT_FILTER[type]
    const def: ColumnDef<Features, Row & Record<string, any>, unknown> = {
      id: column.id,
      accessorFn: (row) => {
        const v = getValue(column, row as Row)
        // Sort and group a user by name, not by object identity.
        return v && typeof v === "object" && "name" in v ? (v as { name: unknown }).name : v
      },
      header: column.header,
      enableSorting: column.sortable ?? switches.sortable,
      enableHiding: column.hideable ?? switches.hideable,
      enableResizing: column.resizable ?? switches.resizable,
      enablePinning: column.pinnable ?? switches.pinnable,
      enableGrouping: column.groupable ?? switches.groupable,
      enableColumnFilter: filter !== false,
      enableGlobalFilter: column.searchable ?? false,
      filterFn: glowFilterFn,
      sortFn: type === "date" || type === "datetime" ? "datetime" : "alphanumeric",
      // `sortUndefined` keeps empty cells last whichever way the column sorts.
      sortUndefined: "last",
      size: column.width ?? DEFAULT_WIDTH[type],
      minSize: column.minWidth ?? 60,
      maxSize: column.maxWidth ?? 800,
    }
    if (column.aggregate) def.aggregationFn = column.aggregate
    return def
  })
}

/* ----------------------------------------------------- state conversions */

export function toSorting(state: DataTableState): SortingState {
  return state.sort.map((s) => ({ id: s.column, desc: s.direction === "desc" }))
}

export function fromSorting(sorting: SortingState): DataTableState["sort"] {
  return sorting.map((s) => ({ column: s.id, direction: s.desc ? "desc" : "asc" }))
}

/** Glow's flat filter list → TanStack's one-entry-per-column list. */
export function toColumnFilters(filters: FilterValue[], columnIds: Set<string>): ColumnFiltersState {
  const byColumn = new Map<string, FilterValue[]>()
  for (const f of filters) {
    // A filter from `extraFilterFields` matches no column: the app applies it.
    if (!columnIds.has(f.column)) continue
    byColumn.set(f.column, [...(byColumn.get(f.column) ?? []), f])
  }
  return [...byColumn].map(([id, value]) => ({ id, value }))
}
