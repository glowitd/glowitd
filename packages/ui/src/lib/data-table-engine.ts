// The only module that imports @tanstack/react-table. It registers the
// features `DataTable` uses and converts Glow's column and state types to
// TanStack's and back, so no TanStack type reaches a public signature and the
// engine can be replaced without breaking apps.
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
