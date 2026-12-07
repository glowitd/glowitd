// The only module that imports @tanstack/react-table and
// @tanstack/react-virtual. It registers the features `DataTable` uses,
// converts Glow's column and state types to TanStack's and back, and works
// out which rows a virtualised table renders, so no TanStack type reaches a
// public signature and either engine can be replaced without breaking apps.
//
// Rendering never goes through TanStack's `cell` and `header` templates:
// `DataTable` reads Glow's own column objects, and uses TanStack for state and
// row models only.

import * as React from "react"
import {
  createPaginatedRowModel,
  functionalUpdate,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual"

import { columnType, sortValue, type DataTableColumn, type DataTableSort } from "./data-table-model"

/**
 * Every feature `DataTable` uses, registered once at module scope as v9
 * requires. A later feature (filtering, sizing, pinning) joins this one call.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
})

export type DataTableFeatures = typeof dataTableFeatures

/** Glow column → TanStack column. Only the accessor and sorting go across. */
export function toEngineColumns<Row extends object>(
  columns: DataTableColumn<Row>[],
  { sortable }: { sortable: boolean }
): ColumnDef<DataTableFeatures, Row>[] {
  return columns.map((column) => {
    const type = columnType(column)
    const byValue = type !== "text" && type !== "status" && type !== "user"
    return {
      id: column.id,
      accessorFn: (row: Row) => sortValue(column, row),
      enableSorting: column.sortable ?? sortable,
      // Numbers and dates compare as they are; text compares "item 2" before "item 10".
      sortFn: byValue ? "basic" : "alphanumeric",
      // Empty cells sort last whichever way the column sorts.
      sortUndefined: "last",
    }
  })
}

export function toSortingState(sort: DataTableSort[]): SortingState {
  return sort.map((entry) => ({ id: entry.column, desc: entry.direction === "desc" }))
}

export function fromSortingState(sorting: SortingState): DataTableSort[] {
  return sorting.map((entry) => ({ column: entry.id, direction: entry.desc ? "desc" : "asc" }))
}

export type EngineOptions<Row extends object> = {
  columns: DataTableColumn<Row>[]
  /** Client mode: the rows after the query. Server mode: the page the app passed. Must be stable between renders. */
  data: Row[]
  getRowId: (row: Row) => string
  sortable: boolean
  sort: DataTableSort[]
  onSortChange: (sort: DataTableSort[]) => void
  /** 1-based. */
  page: number
  pageSize: number
  /** Server mode: the app sorts and pages. */
  manual: boolean
  /** Client mode with `pagination={false}`: every row on one page. */
  paginate: boolean
  selectable: boolean
  rowSelection: Record<string, true>
  onRowSelectionChange: (next: Record<string, true>) => void
}

/** The TanStack table behind a `DataTable`. Its type stays inside the component. */
export function useDataTableEngine<Row extends object>(options: EngineOptions<Row>) {
  const { columns, sortable, sort, page, pageSize, rowSelection } = options
  const engineColumns = React.useMemo(() => toEngineColumns(columns, { sortable }), [columns, sortable])
  const sorting = React.useMemo(() => toSortingState(sort), [sort])
  const pagination: PaginationState = React.useMemo(
    () => ({ pageIndex: page - 1, pageSize }),
    [page, pageSize]
  )

  return useTable({
    features: dataTableFeatures,
    columns: engineColumns,
    data: options.data,
    getRowId: options.getRowId,
    state: { sorting, pagination, rowSelection: rowSelection as RowSelectionState },
    onSortingChange: (updater) => options.onSortChange(fromSortingState(functionalUpdate(updater, sorting))),
    onRowSelectionChange: (updater) =>
      options.onRowSelectionChange(functionalUpdate(updater, rowSelection as RowSelectionState)),
    manualSorting: options.manual,
    manualPagination: options.manual || !options.paginate,
    enableRowSelection: options.selectable,
    // Asc, then desc, then off. Shift-click adds a column to the sort.
    sortDescFirst: false,
    enableSortingRemoval: true,
    enableMultiSort: true,
    isMultiSortEvent: (event) => Boolean((event as { shiftKey?: boolean } | undefined)?.shiftKey),
    // The table owns `page` through `DataTableState`; TanStack must not reset it.
    autoResetPageIndex: false,
  })
}

export type DataTableEngine<Row extends object> = ReturnType<typeof useDataTableEngine<Row>>
export type EngineRow<Row extends object> = ReturnType<DataTableEngine<Row>["getRowModel"]>["rows"][number]

/* ---------------------------------------------------------- virtualisation */

/** Rows rendered beyond each edge of the visible ones, so a fast scroll or a Tab lands on a row that exists. */
const OVERSCAN = 10

export type RowWindowOptions = {
  /** Render only the rows in view. Off: every row, and the other options are ignored. */
  enabled: boolean
  /** How many rows there are in all. */
  count: number
  /** Every row's height in px: fixed per density, so no row is measured. */
  rowHeight: number
  /**
   * The box the rows scroll in, for a table with `height`. `null`: the rows
   * scroll with the page, and the window is measured instead.
   */
  getScrollElement: (() => HTMLElement | null) | null
  /**
   * Where the first row starts, in px: from the top of the document when the
   * page scrolls, or from the top of the box (under its sticky header).
   */
  rowsTop: number
  /** The height assumed before anything is measured, so the server renders a screenful. */
  initialHeight: number
}

/**
 * Which rows a table renders: every row, or with `enabled` only those in view
 * plus `OVERSCAN` either side, with the height of the rest above and below
 * for spacer rows. Both TanStack virtualisers are created, because hooks
 * cannot be called conditionally; the one not in use is disabled.
 */
export type RowWindow = {
  /** The indexes to render, in order. */
  indexes: number[] | null
  /** Px of unrendered rows above the first rendered one. */
  before: number
  /** Px of unrendered rows below the last rendered one. */
  after: number
}

export function useRowWindow(options: RowWindowOptions): RowWindow {
  const { enabled, count, rowHeight, getScrollElement, rowsTop, initialHeight } = options
  const inBox = getScrollElement !== null
  const estimateSize = React.useCallback(() => rowHeight, [rowHeight])
  const shared = {
    count,
    estimateSize,
    overscan: OVERSCAN,
    scrollMargin: rowsTop,
    initialRect: { width: 0, height: initialHeight },
    // React 19 warns when flushSync runs during a render; the overscan covers the frame it saves.
    useFlushSync: false,
  }
  const page = useWindowVirtualizer<HTMLTableRowElement>({ ...shared, enabled: enabled && !inBox })
  const box = useVirtualizer<HTMLElement, HTMLTableRowElement>({
    ...shared,
    getScrollElement: getScrollElement ?? (() => null),
    enabled: enabled && inBox,
  })
  const virtualizer = inBox ? box : page
  // A density change changes every row's height.
  React.useEffect(() => {
    virtualizer.measure()
  }, [virtualizer, rowHeight])

  if (!enabled) return { indexes: null, before: 0, after: 0 }
  const items = virtualizer.getVirtualItems()
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return { indexes: [], before: 0, after: 0 }
  return {
    indexes: items.map((item) => item.index),
    before: Math.max(0, first.start - rowsTop),
    after: Math.max(0, virtualizer.getTotalSize() - (last.end - rowsTop)),
  }
}
