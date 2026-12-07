"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged. Quick rather than polished.

import * as React from "react"
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers"
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { functionalUpdate, useTable, type Row as TRow, type Updater } from "@tanstack/react-table"
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual"
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns3Icon,
  DownloadIcon,
  EllipsisIcon,
  EyeOffIcon,
  GroupIcon,
  InboxIcon,
  PinIcon,
  PinOffIcon,
  Rows3Icon,
  SearchXIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import { Combobox } from "../components/combobox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "../components/context-menu"
import { DatePicker } from "../components/date-picker"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/dropdown-menu"
import { EmptyState } from "../components/empty-state"
import { ErrorState } from "../components/error-state"
import { Input } from "../components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select"
import { Skeleton } from "../components/skeleton"
import { StatusDot } from "../components/status-dot"
import { type DateRangePreset } from "../lib/dates"
import { cn } from "../lib/utils"
import {
  features,
  fromSorting,
  toColumnFilters,
  toSorting,
  toTanStackColumns,
  type Features,
} from "./engine"
import { FilterBar } from "./filter-bar"
import { DEFAULT_FILTER, downloadCSV, formatValue, getValue, NUMERIC, toCSV } from "./format"
import {
  DEFAULT_DATA_TABLE_STATE,
  mergeDataTableLabels,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableLabelsInput,
  type DataTableLayout,
  type DataTableRowAction,
  type DataTableSelection,
  type DataTableState,
  type DataTableView,
  type Density,
  type FilterField,
} from "./types"

/* ------------------------------------------------------------------ props */

export type DataTableProps<Row extends object> = {
  mode: "client" | "server"
  columns: DataTableColumn<Row>[]
  rows: Row[]
  /** Required: a stable id per row. Selection, edits and expansion key on it. */
  rowId: keyof Row | ((row: Row) => string)

  /* state */
  state?: DataTableState
  defaultState?: Partial<DataTableState>
  onStateChange?: (state: DataTableState) => void
  /** Server mode: a change is loading. The rows fade and a bar runs along the top. */
  isPending?: boolean
  /** Server mode: the total matching rows. Optional with `cursor` and `infinite`. */
  rowCount?: number
  /** Server mode, `cursor` / `infinite`: the app's cursor for the next page, or `null` at the end. */
  nextCursor?: string | null
  /**
   * `cursor` / `infinite`, the alternative the prototype recommends: the app
   * keeps every loaded page in `rows` and Glow only asks for more. Without it
   * Glow accumulates pages itself, and cannot tell which cursor a `rows`
   * prop answers while a fetch is in flight.
   */
  onLoadMore?: () => void

  /* feature switches (decision 7, defaults decision 8) */
  sortable?: boolean
  hideable?: boolean
  reorderable?: boolean
  resizable?: boolean
  pinnable?: boolean
  selectable?: boolean
  groupable?: boolean
  /** The densities offered to the reader. Off unless set. */
  densities?: Density[]
  defaultDensity?: Density
  exportable?: boolean
  /** Saved views, listed in the "Views" menu. */
  views?: DataTableView[]
  onSaveView?: (view: DataTableView) => void
  onDeleteView?: (view: DataTableView) => void
  onViewChange?: (view: Omit<DataTableView, "id" | "name">) => void
  /** Default: on past 200 rows in the DOM. */
  virtualize?: boolean
  /** Scroll inside a box of this height instead of with the page. */
  height?: number
  pagination?: "pages" | "cursor" | "infinite" | false
  pageSizes?: number[]

  /* filtering */
  /** Show the search box. Default: on in server mode, or when a column is `searchable`. */
  search?: boolean
  searchPlaceholder?: string
  extraFilterFields?: FilterField[]
  datePresets?: DateRangePreset[]

  /* selection and actions */
  bulkActions?: (selection: DataTableSelection<Row>, clear: () => void) => React.ReactNode
  rowActions?: (row: Row) => DataTableRowAction[]
  rowHref?: (row: Row) => string
  onRowClick?: (row: Row) => void

  /* editing */
  onCellEdit?: (row: Row, column: string, value: unknown) => void | Promise<void>

  /* expansion */
  /** Client mode: a row's children, already in the data. */
  getSubRows?: (row: Row) => Row[] | undefined
  /** Server mode: load a row's children when it is first expanded. */
  onExpand?: (row: Row) => Promise<Row[]>
  canExpand?: (row: Row) => boolean

  /* states */
  /** The first load: skeleton rows. */
  loading?: boolean
  /** Replaces the rows with `ErrorState`. A string is its description. */
  error?: React.ReactNode
  onRetry?: () => void
  /** "No data yet": replaces the default `EmptyState`. */
  emptyState?: React.ReactNode

  /* export */
  /** Server mode: "Export" calls this, because the browser holds only one page. */
  onExport?: (state: DataTableState, selection?: DataTableSelection<Row>) => void
  exportFilename?: string

  locale?: string
  labels?: DataTableLabelsInput
  /** Extra toolbar content, after the built-in menus. */
  toolbar?: React.ReactNode
  /** Names the table for screen readers. */
  "aria-label"?: string
  className?: string
}

const ROW_HEIGHT: Record<Density, number> = { compact: 32, default: 40, comfortable: 52 }
const SELECT_ID = "__select"
const ACTIONS_ID = "__actions"
const VIRTUAL_THRESHOLD = 200

type CellKey = `${string}::${string}`

/* ---------------------------------------------------------------- helpers */

function idOf<Row extends object>(rowId: keyof Row | ((row: Row) => string), row: Row): string {
  return typeof rowId === "function" ? rowId(row) : String((row as Record<PropertyKey, unknown>)[rowId as PropertyKey])
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

/** The default rendering for a column type. */
function TypedCell<Row>({
  column,
  row,
  value,
  locale,
  labels,
}: {
  column: DataTableColumn<Row>
  row: Row
  value: unknown
  locale: string
  labels: DataTableLabels
}) {
  if (column.cell) return <>{column.cell({ row, value })}</>
  const type = column.type ?? "text"
  if (value === null || value === undefined || value === "") {
    return (
      <>
        <span aria-hidden className="text-muted-foreground">
          —
        </span>
        <span className="sr-only">Not set</span>
      </>
    )
  }
  if (type === "status") {
    const option = column.options?.find((o) => o.value === value)
    const label = option?.label ?? String(value)
    const variant = option?.variant ?? "muted"
    return column.statusDisplay === "dot" ? (
      <span className="inline-flex items-center gap-2">
        <StatusDot variant={variant} /> {label}
      </span>
    ) : (
      <Badge variant={variant}>{label}</Badge>
    )
  }
  if (type === "user" && typeof value === "object") {
    const user = value as { name: string; image?: string }
    return (
      <span className="inline-flex min-w-0 items-center gap-2">
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="truncate">{user.name}</span>
      </span>
    )
  }
  return <>{formatValue(column, value, locale, labels)}</>
}

/* ---------------------------------------------------------------- editors */

function CellEditor<Row>({
  column,
  row,
  value,
  commit,
  cancel,
  locale,
}: {
  column: DataTableColumn<Row>
  row: Row
  value: unknown
  commit: (v: unknown) => void
  cancel: () => void
  locale: string
}) {
  const type = column.type ?? "text"
  const editor =
    column.editor ??
    (type === "boolean" ? "checkbox" : type === "status" ? "select" : type === "date" ? "date" : NUMERIC.has(type) ? "number" : "text")
  const [draft, setDraft] = React.useState(value)
  if (typeof editor === "function") return <>{editor({ row, value, commit, cancel })}</>

  switch (editor) {
    case "checkbox":
      return (
        <Checkbox
          autoFocus
          aria-label={column.header}
          checked={Boolean(draft)}
          onCheckedChange={(c) => commit(c === true)}
        />
      )
    case "select":
      return (
        <Select
          defaultOpen
          value={String(draft ?? "")}
          onValueChange={(v) => commit(v)}
          onOpenChange={(open) => {
            if (!open) cancel()
          }}
        >
          <SelectTrigger size="sm" aria-label={column.header} className="h-7 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(column.options ?? []).map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    case "combobox":
      return (
        <Combobox
          defaultOpen
          size="sm"
          aria-label={column.header}
          options={column.options ?? []}
          value={String(draft ?? "")}
          onValueChange={(v) => commit(v)}
          onOpenChange={(open) => {
            if (!open) cancel()
          }}
        />
      )
    case "date":
      return (
        <DatePicker
          defaultOpen
          size="sm"
          locale={locale}
          aria-label={column.header}
          value={typeof draft === "string" ? draft : ""}
          onValueChange={(v) => commit(v)}
          onOpenChange={(open) => {
            if (!open) cancel()
          }}
        />
      )
    case "number":
    case "text":
    default:
      return (
        <Input
          autoFocus
          aria-label={column.header}
          type={editor === "number" ? "number" : "text"}
          className="h-7"
          value={draft === null || draft === undefined ? "" : String(draft)}
          onChange={(e) => setDraft(editor === "number" ? e.target.valueAsNumber : e.target.value)}
          // Enter commits here; Tab and Escape are handled by the grid.
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              e.stopPropagation()
              commit(draft)
            }
          }}
          data-draft={JSON.stringify(draft ?? null)}
        />
      )
  }
}

/* ------------------------------------------------------------ header cell */

function SortableHeader({
  id,
  disabled,
  children,
  ...props
}: React.ComponentProps<"th"> & { id: string; disabled: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled })
  return (
    <th
      ref={setNodeRef}
      {...props}
      {...(disabled ? {} : attributes)}
      {...(disabled ? {} : listeners)}
      // dnd-kit's attributes give the th role="button"; a header must stay a columnheader.
      role="columnheader"
      style={{
        ...props.style,
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 20 : props.style?.zIndex,
        opacity: isDragging ? 0.8 : undefined,
      }}
    >
      {children}
    </th>
  )
}

/* ------------------------------------------------------------- the table */

/**
 * PROTOTYPE of the list-page table. See issue #97 for the decisions it tests.
 */
export function DataTable<Row extends object>(props: DataTableProps<Row>) {
  const {
    mode,
    columns,
    rows,
    rowId,
    isPending = false,
    rowCount,
    nextCursor,
    onLoadMore,
    sortable = true,
    hideable = true,
    reorderable = false,
    resizable = false,
    pinnable = false,
    selectable = false,
    groupable = false,
    densities,
    defaultDensity = "default",
    exportable = false,
    views,
    onSaveView,
    onDeleteView,
    onViewChange,
    virtualize,
    height,
    pagination = "pages",
    pageSizes = [10, 25, 50, 100],
    extraFilterFields = [],
    datePresets,
    bulkActions,
    rowActions,
    rowHref,
    onRowClick,
    onCellEdit,
    getSubRows,
    onExpand,
    canExpand,
    loading = false,
    error,
    onRetry,
    emptyState,
    onExport,
    exportFilename = "export.csv",
    locale = "en-US",
    toolbar,
    className,
  } = props
  const server = mode === "server"
  const labels = React.useMemo(() => mergeDataTableLabels(props.labels), [props.labels])
  const tableId = React.useId()

  /* ----- query state: controlled or internal */
  const [ownState, setOwnState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, ...props.defaultState })
  const state = props.state ?? ownState
  const stateRef = React.useRef(state)
  stateRef.current = state
  const setState = React.useCallback(
    (next: DataTableState) => {
      if (!props.state) setOwnState(next)
      props.onStateChange?.(next)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.state, props.onStateChange]
  )
  const update = (patch: Partial<DataTableState>) => setState({ ...stateRef.current, ...patch })

  /* ----- layout state, which makes a view together with the filters */
  const [columnOrder, setColumnOrder] = React.useState<string[]>(() => columns.map((c) => c.id))
  const [columnVisibility, setColumnVisibility] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false]))
  )
  const [columnSizing, setColumnSizing] = React.useState<Record<string, number>>({})
  const [columnPinning, setColumnPinning] = React.useState<{ start: string[]; end: string[] }>(() => ({
    start: columns.filter((c) => c.pin === "start").map((c) => c.id),
    end: columns.filter((c) => c.pin === "end").map((c) => c.id),
  }))
  const [density, setDensity] = React.useState<Density>(defaultDensity)
  const [grouping, setGrouping] = React.useState<string[]>([])
  const [expanded, setExpanded] = React.useState<Record<string, boolean> | true>({})
  const [rowSelection, setRowSelection] = React.useState<Record<string, true>>({})
  const [allMatching, setAllMatching] = React.useState(false)
  const [children, setChildren] = React.useState<Record<string, Row[]>>({})

  /* ----- editing (decision 24/25) */
  const editable = Boolean(onCellEdit) && columns.some((c) => c.editor !== undefined)
  const [edits, setEdits] = React.useState<Record<CellKey, { value: unknown; status: "saving" | "saved" | "error"; message?: string }>>({})
  const [active, setActive] = React.useState<{ row: number; col: number }>({ row: 0, col: 0 })
  const [editing, setEditing] = React.useState<CellKey | null>(null)

  // Saved and failed edits are dropped once new rows arrive: the app's data is the truth again.
  React.useEffect(() => {
    setEdits((current) => Object.fromEntries(Object.entries(current).filter(([, e]) => e.status === "saving")))
  }, [rows])

  /* ----- cursor and infinite: accumulate pages Glow is handed */
  const queryKey = JSON.stringify([state.sort, state.filters, state.q, state.pageSize])
  const [pages, setPages] = React.useState<{ key: string; cursor?: string; rows: Row[] }[]>([])
  const accumulate = server && !onLoadMore && (pagination === "cursor" || pagination === "infinite")
  React.useEffect(() => {
    if (!accumulate) return
    setPages((current) => {
      const sameQuery = current.length && current[0]!.key === queryKey
      if (!sameQuery || !state.cursor) return [{ key: queryKey, cursor: state.cursor, rows }]
      if (current.some((p) => p.cursor === state.cursor)) {
        return current.map((p) => (p.cursor === state.cursor ? { ...p, rows } : p))
      }
      return [...current, { key: queryKey, cursor: state.cursor, rows }]
    })
  }, [accumulate, rows, queryKey, state.cursor])
  const sourceRows = accumulate && pages.length ? pages.flatMap((p) => p.rows) : rows

  /* ----- the data TanStack sees: rows with loaded children attached */
  const data = React.useMemo(
    () => [...sourceRows] as (Row & Record<string, any>)[],
    // `children` changes when a server row's children load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourceRows, children]
  )

  const tsColumns = React.useMemo(
    () => toTanStackColumns(columns, { sortable, hideable, resizable, pinnable, groupable }),
    [columns, sortable, hideable, resizable, pinnable, groupable]
  )
  const allColumns = React.useMemo(() => {
    const extra = []
    if (selectable) extra.push({ id: SELECT_ID, size: 40, enableHiding: false, enableSorting: false, enableResizing: false, enableGrouping: false })
    const tail = rowActions
      ? [{ id: ACTIONS_ID, size: 48, enableHiding: false, enableSorting: false, enableResizing: false, enableGrouping: false }]
      : []
    return [...extra, ...tsColumns, ...tail] as typeof tsColumns
  }, [tsColumns, selectable, rowActions])

  const glowColumn = React.useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns])
  const columnIds = React.useMemo(() => new Set(columns.map((c) => c.id)), [columns])

  const sorting = React.useMemo(() => toSorting(state), [state])
  const columnFilters = React.useMemo(() => toColumnFilters(state.filters, columnIds), [state.filters, columnIds])
  const paginationState = React.useMemo(
    () => ({ pageIndex: state.page - 1, pageSize: state.pageSize }),
    [state.page, state.pageSize]
  )

  const onSortingChange = (u: Updater<ReturnType<typeof toSorting>>) =>
    update({ sort: fromSorting(functionalUpdate(u, sorting)), page: 1, cursor: undefined })
  const onPaginationChange = (u: Updater<{ pageIndex: number; pageSize: number }>) => {
    const next = functionalUpdate(u, paginationState)
    update({ page: next.pageIndex + 1, pageSize: next.pageSize })
  }

  // The selection and actions columns are pinned automatically (decision 13).
  const pinningState = React.useMemo(
    () => ({
      start: [...(selectable ? [SELECT_ID] : []), ...columnPinning.start],
      end: [...columnPinning.end, ...(rowActions ? [ACTIONS_ID] : [])],
    }),
    [columnPinning, selectable, rowActions]
  )

  const searchable = columns.some((c) => c.searchable)

  const table = useTable({
    features,
    columns: allColumns,
    data,
    getRowId: (row) => idOf(rowId, row as Row),
    getSubRows: (row) => {
      const r = row as Row
      return (getSubRows?.(r) ?? children[idOf(rowId, r)]) as (Row & Record<string, any>)[] | undefined
    },
    getRowCanExpand: (row) => (canExpand ? canExpand(row.original as Row) : row.subRows.length > 0),
    state: {
      sorting,
      columnFilters,
      globalFilter: server ? "" : state.q,
      pagination: paginationState,
      columnOrder: [SELECT_ID, ...columnOrder, ACTIONS_ID],
      columnVisibility,
      columnSizing,
      columnPinning: pinningState,
      grouping: server ? [] : grouping,
      expanded,
      rowSelection,
    },
    onSortingChange,
    onPaginationChange,
    onColumnVisibilityChange: (u) => setColumnVisibility((c) => functionalUpdate(u, c)),
    onColumnSizingChange: (u) => setColumnSizing((c) => functionalUpdate(u, c)),
    onColumnPinningChange: (u) =>
      setColumnPinning((c) => {
        const next = functionalUpdate(u, pinningState)
        return {
          start: (next.start ?? []).filter((id) => id !== SELECT_ID),
          end: (next.end ?? []).filter((id) => id !== ACTIONS_ID),
        }
      }),
    onGroupingChange: (u) => setGrouping((c) => functionalUpdate(u, c)),
    onExpandedChange: (u) => setExpanded((c) => functionalUpdate(u, c)),
    onRowSelectionChange: (u) => {
      setAllMatching(false)
      setRowSelection((c) => functionalUpdate(u, c))
    },
    isRowRangeSelectionEvent: (e) => Boolean((e as { shiftKey?: boolean }).shiftKey),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (column) => glowColumn.get(column.id)?.searchable ?? false,
    manualSorting: server,
    manualFiltering: server,
    manualPagination: server || pagination !== "pages",
    rowCount: server ? rowCount : undefined,
    enableRowSelection: selectable,
    enableColumnResizing: resizable,
    columnResizeMode: "onChange",
    enableColumnPinning: pinnable || selectable || Boolean(rowActions),
    enableGrouping: groupable && !server,
    groupedColumnMode: false,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    enableSortingRemoval: true,
    enableMultiSort: true,
    isMultiSortEvent: (e) => Boolean((e as { shiftKey?: boolean }).shiftKey),
  })

  // Client-mode global search needs `globalFilterFn` to know which columns
  // to check; "auto" resolves from the first row's primitive value, which is
  // why `getColumnCanGlobalFilter` is set above. `searchable` gates the box.
  void searchable

  const visibleRows = table.getRowModel().rows
  const leafColumns = table.getVisibleLeafColumns()
  const primaryId = (columns.find((c) => c.primary) ?? columns.find((c) => columnVisibility[c.id] !== false))?.id

  /* ----- filters */
  const fields: FilterField[] = React.useMemo(
    () => [
      ...columns
        .filter((c) => (c.filter ?? DEFAULT_FILTER[c.type ?? "text"]) !== false)
        .map((c) => ({
          id: c.id,
          label: c.header,
          type: (c.filter || DEFAULT_FILTER[c.type ?? "text"]) as FilterField["type"],
          options: c.options,
        })),
      ...extraFilterFields,
    ],
    [columns, extraFilterFields]
  )
  const hasQuery = state.filters.length > 0 || state.q !== ""
  const clearFilters = () => update({ filters: [], q: "", page: 1, cursor: undefined })

  /* ----- selection */
  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
  const total = server ? (rowCount ?? sourceRows.length) : table.getFilteredRowModel().rows.length
  const selection: DataTableSelection<Row> = allMatching
    ? { all: true, except: [], filters: state.filters, q: state.q, count: total }
    : { all: false, ids: selectedIds, rows: table.getSelectedRowModel().flatRows.map((r) => r.original as Row) }
  const selectedCount = allMatching ? total : selectedIds.length
  const clearSelection = () => {
    setAllMatching(false)
    setRowSelection({})
  }
  // Server mode keeps selection across pages by id; a new query clears it,
  // because the ids no longer describe what the reader sees.
  React.useEffect(() => {
    clearSelection()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify([state.filters, state.q])])

  /* ----- views (decision 30) */
  const layout: DataTableLayout = {
    columnOrder,
    hidden: Object.keys(columnVisibility).filter((k) => columnVisibility[k] === false),
    widths: columnSizing,
    pinned: columnPinning,
    density,
  }
  const layoutKey = JSON.stringify([layout, state.filters, state.sort, state.q])
  const firstLayout = React.useRef(true)
  React.useEffect(() => {
    if (firstLayout.current) {
      firstLayout.current = false
      return
    }
    onViewChange?.({ layout, filters: state.filters, sort: state.sort, q: state.q })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey])
  const applyView = (view: DataTableView) => {
    setColumnOrder(view.layout.columnOrder)
    setColumnVisibility(Object.fromEntries(view.layout.hidden.map((id) => [id, false])))
    setColumnSizing(view.layout.widths)
    setColumnPinning(view.layout.pinned)
    setDensity(view.layout.density)
    update({ filters: view.filters, sort: view.sort, q: view.q, page: 1, cursor: undefined })
  }

  /* ----- export (decision 31) */
  const exportCSV = (onlySelected: boolean) => {
    if (server) {
      if (onlySelected && !allMatching) {
        const visible = leafColumns.map((c) => glowColumn.get(c.id)).filter(Boolean) as DataTableColumn<Row>[]
        downloadCSV(toCSV(selection.all ? [] : selection.rows, visible, locale, labels), exportFilename)
        return
      }
      onExport?.(state, onlySelected ? selection : undefined)
      return
    }
    const visible = leafColumns.map((c) => glowColumn.get(c.id)).filter(Boolean) as DataTableColumn<Row>[]
    const source = onlySelected
      ? table.getSelectedRowModel().flatRows
      : table.getSortedRowModel().flatRows.filter((r) => !r.getIsGrouped())
    downloadCSV(toCSV(source.map((r) => r.original as Row), visible, locale, labels), exportFilename)
  }

  /* ----- expansion: server rows load their children on first expand */
  const toggleExpand = async (row: TRow<Features, Row & Record<string, any>>) => {
    const original = row.original as Row
    const id = row.id
    if (onExpand && !children[id] && !row.getIsExpanded()) {
      try {
        const loaded = await onExpand(original)
        setChildren((c) => ({ ...c, [id]: loaded }))
      } catch (e) {
        toast.error(e instanceof Error ? e.message : String(e))
        return
      }
    }
    row.toggleExpanded()
  }

  /* ----- column reordering (decision 11) */
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    setColumnOrder((order) => arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id))))
  }
  const move = (id: string, by: -1 | 1) =>
    setColumnOrder((order) => {
      const i = order.indexOf(id)
      const j = i + by
      if (j < 0 || j >= order.length) return order
      return arrayMove(order, i, j)
    })

  /* ----- scrolling, sticky header and virtualisation (decisions 10, 15) */
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const theadRef = React.useRef<HTMLTableSectionElement>(null)
  const rowHeight = ROW_HEIGHT[density]
  const virtual = virtualize ?? visibleRows.length > VIRTUAL_THRESHOLD
  const [scrollMargin, setScrollMargin] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!height && scrollRef.current) setScrollMargin(scrollRef.current.getBoundingClientRect().top + window.scrollY)
  }, [height, visibleRows.length, density])

  const windowVirtualizer = useWindowVirtualizer({
    count: visibleRows.length,
    estimateSize: () => rowHeight,
    overscan: 10,
    scrollMargin,
    enabled: virtual && !height,
  })
  const boxVirtualizer = useVirtualizer({
    count: visibleRows.length,
    estimateSize: () => rowHeight,
    overscan: 10,
    getScrollElement: () => scrollRef.current,
    enabled: virtual && Boolean(height),
  })
  const virtualizer = height ? boxVirtualizer : windowVirtualizer
  React.useEffect(() => {
    virtualizer.measure()
  }, [rowHeight, virtualizer])
  const items = virtual ? virtualizer.getVirtualItems() : []
  const offset = height ? 0 : scrollMargin
  const padTop = virtual && items.length ? items[0]!.start - offset : 0
  const padBottom = virtual && items.length ? virtualizer.getTotalSize() - (items[items.length - 1]!.end - offset) : 0
  const rendered = virtual ? items.map((i) => visibleRows[i.index]!) : visibleRows

  // The table scrolls sideways inside its own box, which makes that box a
  // scroll container on both axes, so `position: sticky` on the header would
  // stick to the box, never the page. The header is moved with the page instead.
  React.useEffect(() => {
    if (height) return
    const onScroll = () => {
      const box = scrollRef.current
      const head = theadRef.current
      if (!box || !head) return
      // A custom property is read back as written, so "3.5rem" needs converting.
      const raw = getComputedStyle(box).getPropertyValue("--data-table-sticky-top").trim()
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const top = (parseFloat(raw) || 0) * (raw.endsWith("rem") ? rem : 1)
      const rect = box.getBoundingClientRect()
      const shift = Math.max(0, Math.min(top - rect.top, rect.height - head.offsetHeight))
      head.style.transform = shift ? `translateY(${shift}px)` : ""
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [height, rendered.length])

  /* ----- infinite: load the next page near the end */
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (pagination !== "infinite" || !server || !nextCursor || isPending) return
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (onLoadMore) onLoadMore()
          else update({ cursor: nextCursor ?? undefined })
        }
      },
      { root: height ? scrollRef.current : null, rootMargin: "400px" }
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination, server, nextCursor, isPending, height, onLoadMore])

  /* ----- grid keyboard model (decision 25) */
  const cellKey = (row: { id: string }, colId: string): CellKey => `${row.id}::${colId}`
  const commitEdit = async (row: Row, rowKey: string, colId: string, value: unknown) => {
    const key: CellKey = `${rowKey}::${colId}`
    setEditing(null)
    setEdits((e) => ({ ...e, [key]: { value, status: "saving" } }))
    try {
      await onCellEdit?.(row, colId, value)
      setEdits((e) => ({ ...e, [key]: { value, status: "saved" } }))
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setEdits((e) => ({ ...e, [key]: { value: undefined, status: "error", message } }))
      toast.error(labels.editFailed, { description: message })
    }
  }
  const gridRef = React.useRef<HTMLTableElement>(null)
  const focusCell = (r: number, c: number) => {
    const rr = Math.max(0, Math.min(rendered.length - 1, r))
    const cc = Math.max(0, Math.min(leafColumns.length - 1, c))
    setActive({ row: rr, col: cc })
    requestAnimationFrame(() => {
      gridRef.current?.querySelector<HTMLElement>(`[data-cell="${rr}:${cc}"]`)?.focus()
    })
  }
  const onGridKeyDown = (e: React.KeyboardEvent) => {
    if (!editable) return
    const row = rendered[active.row]
    const col = leafColumns[active.col]
    if (!row || !col) return
    const key = cellKey(row, col.id)
    if (editing) {
      if (e.key === "Escape") {
        e.preventDefault()
        setEditing(null)
        focusCell(active.row, active.col)
      } else if (e.key === "Tab") {
        // Tab commits the draft and moves on.
        const input = (e.target as HTMLElement).closest("td")?.querySelector<HTMLInputElement>("input[data-draft]")
        if (input) {
          e.preventDefault()
          void commitEdit(row.original as Row, row.id, col.id, JSON.parse(input.dataset.draft ?? "null"))
          focusCell(active.row, active.col + (e.shiftKey ? -1 : 1))
        }
      }
      return
    }
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    if (moves[e.key]) {
      e.preventDefault()
      const [dr, dc] = moves[e.key]!
      focusCell(active.row + dr, active.col + dc)
    } else if (e.key === "Home") {
      e.preventDefault()
      focusCell(e.ctrlKey ? 0 : active.row, 0)
    } else if (e.key === "End") {
      e.preventDefault()
      focusCell(e.ctrlKey ? rendered.length - 1 : active.row, leafColumns.length - 1)
    } else if (e.key === "Enter" || e.key === "F2") {
      if (glowColumn.get(col.id)?.editor !== undefined) {
        e.preventDefault()
        setEditing(key)
      }
    }
  }

  /* ----- rendering helpers */
  const pinStyle = (column: ReturnType<typeof table.getVisibleLeafColumns>[number]): React.CSSProperties => {
    const pinned = column.getIsPinned()
    if (!pinned) return {}
    return {
      position: "sticky",
      insetInlineStart: pinned === "start" ? column.getStart("start") : undefined,
      insetInlineEnd: pinned === "end" ? column.getAfter("end") : undefined,
      zIndex: 2,
    }
  }
  const isGrid = editable
  const colCount = leafColumns.length + 1
  const firstLoad = loading && rows.length === 0

  const headerGroups = table.getHeaderGroups()
  const centerIds = columnOrder.filter((id) => leafColumns.some((c) => c.id === id && !c.getIsPinned()))

  const allPageSelected = table.getIsAllPageRowsSelected()
  const somePageSelected = table.getIsSomePageRowsSelected()

  const actionsFor = (row: Row) => rowActions?.(row) ?? []

  const renderHeader = (header: (typeof headerGroups)[number]["headers"][number]) => {
    const column = header.column
    const id = column.id
    const style: React.CSSProperties = { width: header.getSize(), ...pinStyle(column) }
    const thClass = cn(
      "bg-muted text-muted-foreground group/th relative h-10 px-2 text-left align-middle text-xs font-medium whitespace-nowrap",
      column.getIsPinned() && "bg-muted"
    )
    if (id === SELECT_ID) {
      return (
        <th key={id} style={style} className={thClass}>
          <Checkbox
            aria-label={labels.selectAll}
            checked={allPageSelected || allMatching ? true : somePageSelected ? "indeterminate" : false}
            onCheckedChange={(c) => table.toggleAllPageRowsSelected(c === true)}
          />
        </th>
      )
    }
    if (id === ACTIONS_ID) {
      return (
        <th key={id} style={style} className={thClass}>
          <span className="sr-only">{labels.rowActions}</span>
        </th>
      )
    }
    const glow = glowColumn.get(id)!
    const sorted = column.getIsSorted()
    const numeric = NUMERIC.has(glow.type ?? "text")
    const canReorder = (glow.reorderable ?? reorderable) && !column.getIsPinned()
    const Th = canReorder ? SortableHeader : "th"
    const thProps = canReorder ? { id, disabled: false } : {}
    return (
      <Th
        key={id}
        {...(thProps as { id: string; disabled: boolean })}
        style={style}
        className={thClass}
        aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : column.getCanSort() ? "none" : undefined}
      >
        <div className={cn("flex items-center gap-1", numeric && "flex-row-reverse")}>
          {column.getCanSort() ? (
            <button
              type="button"
              className="hover:text-foreground focus-visible:ring-ring/50 -mx-1 inline-flex min-w-0 items-center gap-1 rounded px-1 outline-none focus-visible:ring-[3px]"
              onClick={column.getToggleSortingHandler()}
            >
              <span className="truncate">{glow.header}</span>
              {sorted === "asc" ? (
                <ArrowUpIcon className="size-3.5" aria-hidden />
              ) : sorted === "desc" ? (
                <ArrowDownIcon className="size-3.5" aria-hidden />
              ) : (
                <ArrowUpDownIcon className="size-3.5 opacity-0 group-hover/th:opacity-50" aria-hidden />
              )}
            </button>
          ) : (
            <span className="truncate">{glow.header}</span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`${glow.header}: column menu`}
                className="opacity-0 group-hover/th:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {column.getCanSort() ? (
                <>
                  <DropdownMenuItem onSelect={() => column.toggleSorting(false)}>
                    <ArrowUpIcon /> {labels.sortAscending}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => column.toggleSorting(true)}>
                    <ArrowDownIcon /> {labels.sortDescending}
                  </DropdownMenuItem>
                  {sorted ? <DropdownMenuItem onSelect={() => column.clearSorting()}>{labels.clearSort}</DropdownMenuItem> : null}
                  <DropdownMenuSeparator />
                </>
              ) : null}
              {canReorder ? (
                <>
                  <DropdownMenuItem onSelect={() => move(id, -1)}>
                    <ArrowLeftIcon /> {labels.moveLeft}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => move(id, 1)}>
                    <ArrowRightIcon /> {labels.moveRight}
                  </DropdownMenuItem>
                </>
              ) : null}
              {column.getCanPin() && (glow.pinnable ?? pinnable) ? (
                column.getIsPinned() ? (
                  <DropdownMenuItem onSelect={() => column.pin(false)}>
                    <PinOffIcon /> {labels.unpin}
                  </DropdownMenuItem>
                ) : (
                  <>
                    <DropdownMenuItem onSelect={() => column.pin("start")}>
                      <PinIcon /> {labels.pinStart}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => column.pin("end")}>
                      <PinIcon /> {labels.pinEnd}
                    </DropdownMenuItem>
                  </>
                )
              ) : null}
              {column.getCanGroup() ? (
                <DropdownMenuItem onSelect={() => column.toggleGrouping()}>
                  <GroupIcon /> {column.getIsGrouped() ? labels.ungroup : labels.groupBy}
                </DropdownMenuItem>
              ) : null}
              {column.getCanHide() ? (
                <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}>
                  <EyeOffIcon /> {labels.hideColumn}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {column.getCanResize() ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={labels.resizeColumn(glow.header)}
            aria-valuenow={header.getSize()}
            aria-valuemin={column.columnDef.minSize}
            aria-valuemax={column.columnDef.maxSize}
            tabIndex={0}
            onMouseDown={header.getResizeHandler()}
            onTouchStart={header.getResizeHandler()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
              e.preventDefault()
              const step = e.shiftKey ? 50 : 10
              const size = header.getSize() + (e.key === "ArrowRight" ? step : -step)
              table.setColumnSizing((s) => ({
                ...s,
                [id]: Math.max(column.columnDef.minSize ?? 60, Math.min(column.columnDef.maxSize ?? 800, size)),
              }))
            }}
            className={cn(
              "hover:bg-ring focus-visible:bg-ring absolute inset-y-0 end-0 w-1 cursor-col-resize touch-none select-none outline-none",
              column.getIsResizing() && "bg-ring"
            )}
          />
        ) : null}
      </Th>
    )
  }

  const renderCell = (
    row: TRow<Features, Row & Record<string, any>>,
    cell: ReturnType<TRow<Features, Row & Record<string, any>>["getVisibleCells"]>[number],
    rIndex: number,
    cIndex: number
  ) => {
    const column = cell.column
    const id = column.id
    const original = row.original as Row
    const style = pinStyle(column)
    const pinned = column.getIsPinned()
    const gridProps = isGrid
      ? {
          role: "gridcell",
          tabIndex: active.row === rIndex && active.col === cIndex ? 0 : -1,
          "data-cell": `${rIndex}:${cIndex}`,
          onFocus: () => setActive({ row: rIndex, col: cIndex }),
          onDoubleClick: () => glowColumn.get(id)?.editor !== undefined && setEditing(cellKey(row, id)),
        }
      : {}
    const tdClass = cn(
      "overflow-hidden px-2 align-middle whitespace-nowrap text-ellipsis",
      pinned && "bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted",
      isGrid && "focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-inset"
    )

    if (id === SELECT_ID) {
      return (
        <td key={id} style={style} className={tdClass} {...gridProps}>
          <Checkbox
            aria-label={labels.selectRow}
            className="relative z-10"
            tabIndex={isGrid ? -1 : undefined}
            checked={allMatching || row.getIsSelected()}
            disabled={!row.getCanSelect()}
            // TanStack's handler reads `event.target.checked`, which a Radix
            // checkbox (a button) has not got. Hand it what it reads.
            onClick={(e) => {
              row.getToggleSelectedHandler()({ target: { checked: !row.getIsSelected() }, shiftKey: e.shiftKey })
            }}
          />
        </td>
      )
    }
    if (id === ACTIONS_ID) {
      const actions = actionsFor(original)
      return (
        <td key={id} style={style} className={cn(tdClass, "text-right")} {...gridProps}>
          {actions.length ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={labels.rowActions} className="relative z-10" tabIndex={isGrid ? -1 : undefined}>
                  <EllipsisIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {actions.map((a, i) =>
                  a === "separator" ? (
                    <DropdownMenuSeparator key={i} />
                  ) : a.href ? (
                    <DropdownMenuItem key={i} asChild variant={a.destructive ? "destructive" : "default"} disabled={a.disabled}>
                      <a href={a.href}>
                        {a.icon} {a.label}
                      </a>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={i} onSelect={a.onSelect} variant={a.destructive ? "destructive" : "default"} disabled={a.disabled}>
                      {a.icon} {a.label}
                    </DropdownMenuItem>
                  )
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </td>
      )
    }

    const glow = glowColumn.get(id)!
    const key = cellKey(row, id)
    const edit = edits[key]
    const value = edit && edit.status !== "error" ? edit.value : cell.getValue()
    const numeric = NUMERIC.has(glow.type ?? "text")
    const isPrimary = id === primaryId

    let content: React.ReactNode
    if (row.getIsGrouped() && cell.getIsGrouped()) {
      content = (
        <button
          type="button"
          onClick={() => row.toggleExpanded()}
          aria-expanded={row.getIsExpanded()}
          className="relative z-10 inline-flex items-center gap-1 font-medium"
        >
          {row.getIsExpanded() ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}
          <TypedCell column={glow} row={original} value={cell.getValue()} locale={locale} labels={labels} />
          <span className="text-muted-foreground">({row.subRows.length})</span>
        </button>
      )
    } else if (row.getIsGrouped() && cell.getIsAggregated()) {
      content = (
        <span className="text-muted-foreground font-medium">
          {glow.aggregate === "count" ? String(cell.getValue()) : formatValue(glow, cell.getValue(), locale, labels)}
        </span>
      )
    } else if (row.getIsGrouped() || cell.getIsPlaceholder()) {
      content = null
    } else if (editing === key) {
      content = (
        <CellEditor
          column={glow}
          row={original}
          value={value}
          locale={locale}
          commit={(v) => {
            void commitEdit(original, row.id, id, v)
            focusCell(rIndex, cIndex)
          }}
          cancel={() => {
            setEditing(null)
            focusCell(rIndex, cIndex)
          }}
        />
      )
    } else {
      const typed = <TypedCell column={glow} row={original} value={value} locale={locale} labels={labels} />
      const href = isPrimary && rowHref ? rowHref(original) : undefined
      const expander =
        isPrimary && (row.getCanExpand() || onExpand) && !row.getIsGrouped() ? (
          <button
            type="button"
            aria-label={row.getIsExpanded() ? labels.collapseRow : labels.expandRow}
            aria-expanded={row.getIsExpanded()}
            onClick={() => void toggleExpand(row)}
            className="hover:bg-accent relative z-10 -ms-1 me-1 inline-flex size-5 items-center justify-center rounded"
            tabIndex={isGrid ? -1 : undefined}
          >
            {row.getIsExpanded() ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}
          </button>
        ) : isPrimary && row.depth > 0 ? (
          <span className="me-1 inline-block w-5" />
        ) : null
      content = (
        <span className="inline-flex max-w-full items-center" style={isPrimary ? { paddingInlineStart: row.depth * 20 } : undefined}>
          {expander}
          {href ? (
            // The link is stretched over the whole row by `after:`, so
            // middle-click, cmd-click and screen readers treat the row as a link.
            <a
              href={href}
              tabIndex={isGrid ? -1 : undefined}
              className="focus-visible:ring-ring/50 truncate rounded-sm font-medium outline-none after:absolute after:inset-0 hover:underline focus-visible:ring-[3px]"
            >
              {typed}
            </a>
          ) : (
            <span className="truncate">{typed}</span>
          )}
        </span>
      )
    }

    return (
      <td
        key={id}
        style={style}
        className={cn(
          tdClass,
          numeric && "text-right tabular-nums",
          edit?.status === "saving" && "text-muted-foreground",
          edit?.status === "error" && "ring-destructive ring-2 ring-inset"
        )}
        aria-invalid={edit?.status === "error" || undefined}
        title={edit?.status === "error" ? edit.message : undefined}
        {...gridProps}
      >
        {content}
      </td>
    )
  }

  const renderRow = (row: TRow<Features, Row & Record<string, any>>, rIndex: number) => {
    const original = row.original as Row
    const tr = (
      <tr
        key={row.id}
        data-state={row.getIsSelected() || allMatching ? "selected" : undefined}
        style={{ height: rowHeight }}
        className={cn(
          "group/row border-border hover:bg-muted/50 data-[state=selected]:bg-muted relative border-b transition-colors",
          row.getIsGrouped() && "bg-muted/30",
          onRowClick && "cursor-pointer"
        )}
        onClick={
          onRowClick && !row.getIsGrouped()
            ? (e) => {
                // Checkboxes, menus, links and editors in the row keep their own clicks.
                if ((e.target as HTMLElement).closest("button, a, input, [role=checkbox], [role=menuitem]")) return
                onRowClick(original)
              }
            : undefined
        }
      >
        {row.getVisibleCells().map((cell, cIndex) => renderCell(row, cell, rIndex, cIndex))}
        <td aria-hidden className="p-0" />
      </tr>
    )
    const actions = rowActions && !row.getIsGrouped() ? actionsFor(original) : []
    if (!actions.length) return tr
    return (
      <ContextMenu key={row.id}>
        <ContextMenuTrigger asChild>{tr}</ContextMenuTrigger>
        <ContextMenuContent>
          {actions.map((a, i) =>
            a === "separator" ? (
              <ContextMenuSeparator key={i} />
            ) : a.href ? (
              <ContextMenuItem key={i} asChild variant={a.destructive ? "destructive" : "default"} disabled={a.disabled}>
                <a href={a.href}>
                  {a.icon} {a.label}
                </a>
              </ContextMenuItem>
            ) : (
              <ContextMenuItem key={i} onSelect={a.onSelect} variant={a.destructive ? "destructive" : "default"} disabled={a.disabled}>
                {a.icon} {a.label}
              </ContextMenuItem>
            )
          )}
        </ContextMenuContent>
      </ContextMenu>
    )
  }

  /* ----- body states */
  let body: React.ReactNode
  if (error) {
    body = (
      <tr>
        <td colSpan={colCount} className="p-4">
          <ErrorState
            title={labels.errorTitle}
            description={typeof error === "string" ? error : undefined}
            action={
              onRetry ? (
                <Button size="sm" variant="outline" onClick={onRetry}>
                  {labels.retry}
                </Button>
              ) : undefined
            }
          />
        </td>
      </tr>
    )
  } else if (firstLoad) {
    body = Array.from({ length: Math.min(state.pageSize, 10) }, (_, i) => (
      <tr key={i} style={{ height: rowHeight }} className="border-border border-b">
        {leafColumns.map((c) => (
          <td key={c.id} className="px-2">
            <Skeleton className="h-4 w-3/4" />
          </td>
        ))}
        <td />
      </tr>
    ))
  } else if (visibleRows.length === 0) {
    body = (
      <tr>
        <td colSpan={colCount} className="p-4">
          {hasQuery ? (
            <EmptyState
              icon={<SearchXIcon />}
              title={labels.noMatchesTitle}
              description={labels.noMatchesDescription}
              action={
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  {labels.clearFilters}
                </Button>
              }
            />
          ) : (
            (emptyState ?? <EmptyState icon={<InboxIcon />} title={labels.emptyTitle} description={labels.emptyDescription} />)
          )}
        </td>
      </tr>
    )
  } else {
    body = (
      <>
        {padTop > 0 ? (
          <tr aria-hidden>
            <td colSpan={colCount} style={{ height: padTop, padding: 0 }} />
          </tr>
        ) : null}
        {rendered.map((row, i) => renderRow(row, i))}
        {padBottom > 0 ? (
          <tr aria-hidden>
            <td colSpan={colCount} style={{ height: padBottom, padding: 0 }} />
          </tr>
        ) : null}
      </>
    )
  }

  /* ----- toolbar menus */
  const hideableColumns = table.getAllLeafColumns().filter((c) => c.getCanHide())
  const menus = (
    <>
      {views || onSaveView ? (
        <ViewsMenu
          views={views ?? []}
          labels={labels}
          onApply={applyView}
          onSave={
            onSaveView
              ? (name) =>
                  onSaveView({ id: `${Date.now()}`, name, layout, filters: state.filters, sort: state.sort, q: state.q })
              : undefined
          }
          onDelete={onDeleteView}
        />
      ) : null}
      {hideable && hideableColumns.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Columns3Icon /> {labels.columns}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{labels.columns}</DropdownMenuLabel>
            {hideableColumns.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.id}
                checked={c.getIsVisible()}
                onCheckedChange={(v) => c.toggleVisibility(v === true)}
                onSelect={(e) => e.preventDefault()}
              >
                {glowColumn.get(c.id)?.header ?? c.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {densities && densities.length > 1 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" aria-label={labels.density}>
              <Rows3Icon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{labels.density}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={density} onValueChange={(v) => setDensity(v as Density)}>
              {densities.map((d) => (
                <DropdownMenuRadioItem key={d} value={d}>
                  {labels.densities[d]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {exportable && (!server || onExport) ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <DownloadIcon /> {labels.export}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => exportCSV(false)}>{labels.exportAll}</DropdownMenuItem>
            <DropdownMenuItem disabled={selectedCount === 0} onSelect={() => exportCSV(true)}>
              {labels.exportSelected}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {toolbar}
    </>
  )

  const showSearch = props.search ?? (server || searchable)
  const pageCount = server ? (rowCount !== undefined ? Math.max(1, Math.ceil(rowCount / state.pageSize)) : undefined) : table.getPageCount()

  const tableEl = (
    <table
      ref={gridRef}
      role={isGrid ? "grid" : undefined}
      aria-label={props["aria-label"]}
      aria-busy={isPending || undefined}
      onKeyDown={onGridKeyDown}
      className="w-full table-fixed border-separate border-spacing-0 text-sm"
      style={{ minWidth: table.getTotalSize() }}
    >
      <colgroup>
        {leafColumns.map((c) => (
          <col key={c.id} style={{ width: c.getSize() }} />
        ))}
        {/* Takes up the space left over, so the columns keep their widths and pinned offsets stay right. */}
        <col />
      </colgroup>
      <thead ref={theadRef} className="relative z-10 [&_th]:border-border [&_th]:border-b">
        {headerGroups.map((group) => (
          <tr key={group.id}>
            {group.headers.map(renderHeader)}
            <th aria-hidden className="bg-muted p-0" />
          </tr>
        ))}
      </thead>
      <tbody className={cn("transition-opacity", isPending && !firstLoad && "opacity-60")}>{body}</tbody>
    </table>
  )

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      {fields.length || showSearch ? (
        <FilterBar
          fields={fields}
          filters={state.filters}
          onFiltersChange={(filters) => update({ filters, page: 1, cursor: undefined })}
          q={showSearch ? state.q : undefined}
          onQueryChange={showSearch ? (q) => update({ q, page: 1, cursor: undefined }) : undefined}
          searchPlaceholder={props.searchPlaceholder}
          datePresets={datePresets}
          locale={locale}
          labels={props.labels}
          actions={menus}
        />
      ) : (
        <div className="flex justify-end gap-2">{menus}</div>
      )}

      {server && selectable && allPageSelected && !allMatching && rowCount && rowCount > visibleRows.length ? (
        <div className="bg-muted text-muted-foreground flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm">
          {labels.selected(visibleRows.length)}.
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setAllMatching(true)}>
            {labels.selectAllMatching(rowCount)}
          </Button>
        </div>
      ) : allMatching ? (
        <div className="bg-muted text-muted-foreground flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm">
          {labels.allMatchingSelected(total)}
          <Button variant="link" size="sm" className="h-auto p-0" onClick={clearSelection}>
            {labels.clearSelection}
          </Button>
        </div>
      ) : null}

      <div className="border-border relative rounded-lg border">
        {isPending ? (
          <div aria-hidden className="bg-primary/20 absolute inset-x-0 top-0 z-30 h-0.5 overflow-hidden rounded-t-lg">
            <div className="bg-primary h-full w-full animate-pulse" />
          </div>
        ) : null}
        <div
          ref={scrollRef}
          className="overflow-auto rounded-lg [--data-table-sticky-top:3.5rem]"
          style={height ? { height } : undefined}
        >
          {height ? (
            <style>{`[data-table-box="${tableId}"] thead { position: sticky; top: 0; }`}</style>
          ) : null}
          <div data-table-box={tableId}>
            {reorderable ? (
              <DndContext
                id={tableId}
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToHorizontalAxis]}
                onDragEnd={onDragEnd}
              >
                <SortableContext items={centerIds} strategy={horizontalListSortingStrategy}>
                  {tableEl}
                </SortableContext>
              </DndContext>
            ) : (
              tableEl
            )}
          </div>
          <div ref={sentinelRef} aria-hidden />
        </div>
      </div>

      {/* footer: paging */}
      {!error && pagination === "pages" && pageCount !== undefined ? (
        <div className="text-muted-foreground flex flex-wrap items-center justify-end gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span id={`${tableId}-size`}>{labels.rowsPerPage}</span>
            <Select value={String(state.pageSize)} onValueChange={(v) => update({ pageSize: Number(v), page: 1 })}>
              <SelectTrigger size="sm" aria-labelledby={`${tableId}-size`} className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizes.map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span aria-live="polite">{labels.pageOf(state.page, pageCount)}</span>
          <div className="flex gap-1">
            <Button variant="outline" size="icon-sm" aria-label={labels.previousPage} disabled={state.page <= 1} onClick={() => update({ page: state.page - 1 })}>
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.nextPage}
              disabled={state.page >= pageCount}
              onClick={() => update({ page: state.page + 1 })}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      ) : null}
      {!error && pagination === "cursor" && nextCursor ? (
        <div className="flex justify-center">
          <Button variant="outline" size="sm" disabled={isPending} onClick={() => (onLoadMore ? onLoadMore() : update({ cursor: nextCursor }))}>
            {labels.loadMore}
          </Button>
        </div>
      ) : null}

      {/* bulk-action bar (decision 21) */}
      <div aria-live="polite" className="sr-only">
        {selectedCount ? labels.selected(selectedCount) : ""}
      </div>
      {selectable && selectedCount > 0 ? (
        <div
          role="region"
          aria-label={labels.selected(selectedCount)}
          className="bg-popover text-popover-foreground border-border sticky bottom-4 z-30 mx-auto flex w-fit items-center gap-3 rounded-lg border px-3 py-2 shadow-lg"
        >
          <span className="text-sm font-medium tabular-nums">{labels.selected(selectedCount)}</span>
          {bulkActions?.(selection, clearSelection)}
          <Button variant="ghost" size="icon-sm" aria-label={labels.clearSelection} onClick={clearSelection}>
            <XIcon />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------- views menu */

function ViewsMenu({
  views,
  labels,
  onApply,
  onSave,
  onDelete,
}: {
  views: DataTableView[]
  labels: DataTableLabels
  onApply: (v: DataTableView) => void
  onSave?: (name: string) => void
  onDelete?: (v: DataTableView) => void
}) {
  const [naming, setNaming] = React.useState(false)
  const [name, setName] = React.useState("")
  return (
    <DropdownMenu
      onOpenChange={(o) => {
        if (!o) setNaming(false)
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          {labels.views}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {views.map((v) => (
          <DropdownMenuItem key={v.id} onSelect={() => onApply(v)} className="justify-between">
            <span className="truncate">{v.name}</span>
            {onDelete ? (
              <span
                role="button"
                tabIndex={-1}
                aria-label={`${labels.deleteView}: ${v.name}`}
                className="text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  onDelete(v)
                }}
              >
                <XIcon className="size-3.5" />
              </span>
            ) : null}
          </DropdownMenuItem>
        ))}
        {onSave ? (
          <>
            {views.length ? <DropdownMenuSeparator /> : null}
            {naming ? (
              <form
                className="flex gap-1 p-1"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (name.trim()) onSave(name.trim())
                  setName("")
                  setNaming(false)
                }}
              >
                <Input
                  autoFocus
                  aria-label={labels.viewName}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8"
                />
                <Button type="submit" size="sm">
                  {labels.apply}
                </Button>
              </form>
            ) : (
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setNaming(true)
                }}
              >
                {labels.saveView}
              </DropdownMenuItem>
            )}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Views kept in `localStorage`, for an app with no backend for them. */
export function useLocalStorageViews(key: string) {
  const [views, setViews] = React.useState<DataTableView[]>([])
  React.useEffect(() => {
    try {
      setViews(JSON.parse(localStorage.getItem(key) ?? "[]"))
    } catch {
      setViews([])
    }
  }, [key])
  const write = (next: DataTableView[]) => {
    setViews(next)
    localStorage.setItem(key, JSON.stringify(next))
  }
  return {
    views,
    onSaveView: (view: DataTableView) => write([...views.filter((v) => v.name !== view.name), view]),
    onDeleteView: (view: DataTableView) => write(views.filter((v) => v.id !== view.id)),
  }
}
