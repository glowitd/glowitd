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
  columnGroupingFeature,
  constructAggregationFn,
  createExpandedRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  functionalUpdate,
  createSortedRowModel,
  rowAggregationFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ExpandedState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { defaultRangeExtractor, useVirtualizer, useWindowVirtualizer, type Range } from "@tanstack/react-virtual"

import {
  aggregateValues,
  columnAggregate,
  columnType,
  groupKey,
  sortValue,
  type DataTableAggregate,
  type DataTableColumn,
  type DataTableSort,
} from "./data-table-model"

/** One of Glow's aggregates as a TanStack aggregation function, over each row's sort value. */
function aggregationFn(aggregate: DataTableAggregate) {
  return constructAggregationFn({
    aggregate: ({ rows, getValue }) => aggregateValues(aggregate, rows.map((row) => getValue(row))),
  })
}

/**
 * Every feature `DataTable` uses, registered once at module scope as v9
 * requires. A later feature joins this one call.
 */
export const dataTableFeatures = tableFeatures({
  columnGroupingFeature,
  groupedRowModel: createGroupedRowModel(),
  rowAggregationFeature,
  aggregationFns: {
    sum: aggregationFn("sum"),
    count: aggregationFn("count"),
    average: aggregationFn("average"),
    min: aggregationFn("min"),
    max: aggregationFn("max"),
  },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
})

export type DataTableFeatures = typeof dataTableFeatures

/** Glow column → TanStack column. Only the accessor, sorting, grouping and the aggregate go across. */
export function toEngineColumns<Row extends object>(
  columns: DataTableColumn<Row>[],
  { sortable, groupable, timeZone }: { sortable: boolean; groupable: boolean; timeZone: string }
): ColumnDef<DataTableFeatures, Row>[] {
  return columns.map((column) => {
    const type = columnType(column)
    const byValue = type !== "text" && type !== "status" && type !== "user"
    const aggregate = columnAggregate(column)
    return {
      id: column.id,
      accessorFn: (row: Row) => sortValue(column, row),
      enableSorting: column.sortable ?? sortable,
      // Numbers and dates compare as they are; text compares "item 2" before "item 10".
      sortFn: byValue ? "basic" : "alphanumeric",
      // Empty cells sort last whichever way the column sorts.
      sortUndefined: "last",
      enableGrouping: column.groupable ?? groupable,
      getGroupingValue: (row: Row) => groupKey(column, row, timeZone),
      // Explicitly none otherwise: TanStack's default, "auto", would sum every number column.
      aggregationFn: aggregate,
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
  /** The column ids the rows group by, outermost first. Empty: no grouping. */
  grouping: string[]
  /** Client mode with `groupable`: columns can group. */
  groupable: boolean
  /** The ids of the rows and groups that are expanded. */
  expanded: string[]
  onExpandedChange: (next: string[]) => void
  /** A row's children, or `undefined` for none. */
  getSubRows?: (row: Row) => Row[] | undefined
  /** Whether a row (not a group) can expand. */
  getRowCanExpand: (row: Row, hasChildren: boolean) => boolean
  timeZone: string
}

function toExpandedState(ids: string[]): ExpandedState {
  return Object.fromEntries(ids.map((id) => [id, true]))
}

function fromExpandedState(state: ExpandedState, rowIds: () => string[]): string[] {
  if (state === true) return rowIds()
  return Object.keys(state).filter((id) => state[id])
}

/** The TanStack table behind a `DataTable`. Its type stays inside the component. */
export function useDataTableEngine<Row extends object>(options: EngineOptions<Row>) {
  const { columns, sortable, sort, page, pageSize, rowSelection, groupable, timeZone, expanded } = options
  const engineColumns = React.useMemo(
    () => toEngineColumns(columns, { sortable, groupable, timeZone }),
    [columns, sortable, groupable, timeZone]
  )
  const expandedState = React.useMemo(() => toExpandedState(expanded), [expanded])
  const sorting = React.useMemo(() => toSortingState(sort), [sort])
  const pagination: PaginationState = React.useMemo(
    () => ({ pageIndex: page - 1, pageSize }),
    [page, pageSize]
  )

  const table = useTable({
    features: dataTableFeatures,
    columns: engineColumns,
    data: options.data,
    getRowId: options.getRowId,
    getSubRows: options.getSubRows,
    state: {
      sorting,
      pagination,
      rowSelection: rowSelection as RowSelectionState,
      grouping: options.grouping,
      expanded: expandedState,
    },
    onSortingChange: (updater) => options.onSortChange(fromSortingState(functionalUpdate(updater, sorting))),
    onRowSelectionChange: (updater) =>
      options.onRowSelectionChange(functionalUpdate(updater, rowSelection as RowSelectionState)),
    manualSorting: options.manual,
    manualPagination: options.manual || !options.paginate,
    // Asc, then desc, then off. Shift-click adds a column to the sort.
    sortDescFirst: false,
    enableSortingRemoval: true,
    enableMultiSort: true,
    isMultiSortEvent: (event) => Boolean((event as { shiftKey?: boolean } | undefined)?.shiftKey),
    // The table owns `page` through `DataTableState`; TanStack must not reset it.
    autoResetPageIndex: false,
    // A group is not a record: its checkbox stands for its rows, which the
    // table ticks itself. A parent row's own checkbox ticks only that row.
    enableRowSelection: (row) => options.selectable && !row.getIsGrouped(),
    enableSubRowSelection: false,
    enableGrouping: groupable,
    // Grouped columns stay where the layout puts them.
    groupedColumnMode: false,
    onExpandedChange: (updater) =>
      options.onExpandedChange(
        fromExpandedState(functionalUpdate(updater, expandedState), () =>
          table.getPrePaginatedRowModel().flatRows.map((row) => row.id)
        )
      ),
    getRowCanExpand: (row) =>
      row.getIsGrouped() ? true : options.getRowCanExpand(row.original, row.subRows.length > 0),
    // Expansion is the app's to reset, through `expanded`.
    autoResetExpanded: false,
    // A page holds `pageSize` top-level rows or groups; the rows under an
    // expanded one stay on its page.
    paginateExpandedRows: false,
  })
  return table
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
   * For a line that is not a row, such as an expanded row's detail panel:
   * the height to assume until it is measured. `undefined` for a row, which
   * is always `rowHeight`. Only lines with a size here are measured, through
   * `measure`.
   */
  measuredSize?: (index: number) => number | undefined
  /** A stable key per index, so a measured height stays with its line when lines come and go above it. */
  getKey?: (index: number) => string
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
  /**
   * Indexes rendered wherever the window is, such as the row holding focus:
   * unmounting it would drop focus to the page. Out-of-range indexes are ignored.
   */
  keep?: number[]
  /**
   * Px at the top of the view that rows scroll under, such as a sticky
   * header: `scrollToIndex` brings a row in below it.
   */
  scrollPaddingStart?: number
  /** Px at the bottom of the view that rows scroll under, such as a floating bar. */
  scrollPaddingEnd?: number
}

/**
 * Which rows a table renders: every row, or with `enabled` only those in view
 * plus `OVERSCAN` either side and any `keep` index, with the height of the
 * rows left out for spacer rows. Both TanStack virtualisers are created,
 * because hooks cannot be called conditionally; the one not in use is disabled.
 */
export type RowWindow = {
  /** The indexes to render, in order, or `null` for every row. */
  indexes: number[] | null
  /** Px of unrendered rows just before each index in `indexes`: the spacer above it. */
  gaps: number[]
  /** Px of unrendered rows below the last rendered one. */
  after: number
  /**
   * Scrolls the least distance that brings row `index` fully into view,
   * clear of `scrollPaddingStart` and `scrollPaddingEnd`. Returns `false`,
   * and does nothing, when the window is off: every row is rendered, so the
   * row's own `scrollIntoView` or `focus()` does the job.
   */
  scrollToIndex: (index: number) => boolean
  /**
   * A ref for a line with a `measuredSize`, carrying `data-index`: its real
   * height replaces the estimate.
   */
  measure: (element: HTMLTableRowElement | null) => void
}

export function useRowWindow(options: RowWindowOptions): RowWindow {
  const { enabled, count, rowHeight, getScrollElement, rowsTop, initialHeight } = options
  const inBox = getScrollElement !== null
  const { measuredSize, getKey } = options
  const estimateSize = React.useCallback(
    (index: number) => measuredSize?.(index) ?? rowHeight,
    [measuredSize, rowHeight]
  )
  const getItemKey = React.useCallback((index: number) => getKey?.(index) ?? index, [getKey])
  // A string, so a new array of the same indexes keeps the extractor, and
  // TanStack's memo, as they were.
  const keepKey = [...new Set(options.keep ?? [])]
    .filter((index) => index >= 0 && index < count)
    .sort((a, b) => a - b)
    .join(",")
  const rangeExtractor = React.useCallback(
    (range: Range) => {
      const indexes = defaultRangeExtractor(range)
      if (!keepKey) return indexes
      const all = new Set(indexes)
      for (const index of keepKey.split(",")) all.add(Number(index))
      return [...all].sort((a, b) => a - b)
    },
    [keepKey]
  )
  const shared = {
    count,
    estimateSize,
    getItemKey,
    overscan: OVERSCAN,
    scrollMargin: rowsTop,
    initialRect: { width: 0, height: initialHeight },
    rangeExtractor,
    scrollPaddingStart: options.scrollPaddingStart ?? 0,
    scrollPaddingEnd: options.scrollPaddingEnd ?? 0,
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

  const scrollToIndex = React.useCallback(
    (index: number) => {
      if (!enabled || index < 0 || index >= count) return false
      virtualizer.scrollToIndex(index, { align: "auto" })
      return true
    },
    [enabled, count, virtualizer]
  )

  const measure = React.useCallback(
    (element: HTMLTableRowElement | null) => {
      if (enabled) virtualizer.measureElement(element)
    },
    [enabled, virtualizer]
  )

  if (!enabled) return { indexes: null, gaps: [], after: 0, scrollToIndex, measure }
  // Rows are `rowHeight` tall and never measured; only lines with a
  // `measuredSize` are. A spacer stands in for the lines between two rendered ones.
  const items = virtualizer.getVirtualItems()
  const indexes = items.map((item) => item.index)
  const gaps = items.map((item, at) => Math.max(0, item.start - (at === 0 ? rowsTop : items[at - 1]!.end)))
  const last = items[items.length - 1]
  const after = Math.max(0, rowsTop + virtualizer.getTotalSize() - (last ? last.end : rowsTop))
  return { indexes, gaps, after, scrollToIndex, measure }
}
