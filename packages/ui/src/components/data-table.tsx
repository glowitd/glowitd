"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  EllipsisIcon,
  InboxIcon,
  SearchXIcon,
  XIcon,
} from "lucide-react"

import { filterFieldsFor } from "../lib/data-table-config"
import { useDataTableEngine, type EngineRow } from "../lib/data-table-engine"
import {
  DATA_TABLE_COLUMN_WIDTHS,
  DEFAULT_DATA_TABLE_STATE,
  NUMERIC_COLUMN_TYPES,
  applyClientQuery,
  columnType,
  fillLabel,
  formatCellValue,
  getCellValue,
  isEmptyValue,
  mergeDataTableLabels,
  type DataTableColumn,
  type DataTableFilterField,
  type DataTableLabelsInput,
  type DataTableRowAction,
  type DataTableSelection,
  type DataTableState,
  type DataTableUser,
  type FormatContext,
} from "../lib/data-table-model"
import { cn } from "../lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { Checkbox } from "./checkbox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { EmptyState } from "./empty-state"
import { ErrorState } from "./error-state"
import { FilterBar } from "./filter-bar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { Skeleton } from "./skeleton"
import { StatusDot } from "./status-dot"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/* ------------------------------------------------------------------ props */

export type DataTableProps<Row extends object> = {
  /**
   * Who does the work.
   *
   * - `"client"`: `rows` is every row. The table sorts, searches, filters and
   *   pages them in memory.
   * - `"server"`: `rows` is the current page. The table reports its state
   *   through `onStateChange`, and the app fetches the matching page and
   *   passes it back with `rowCount`.
   */
  mode: "client" | "server"
  columns: DataTableColumn<Row>[]
  rows: Row[]
  /**
   * A stable, unique id per row: a key of the row, or a function. Selection
   * keys on it, so it must not be the row's position.
   */
  rowId: keyof Row | ((row: Row) => string)

  /** The state, controlled. Pair it with `onStateChange`. */
  state?: DataTableState
  /** The starting state when uncontrolled. Missing keys come from `DEFAULT_DATA_TABLE_STATE`. */
  defaultState?: Partial<DataTableState>
  /** Called with the whole next state on every sort, filter, search, page and page-size change. */
  onStateChange?: (state: DataTableState) => void
  /** Server mode: how many rows match the state, across every page. */
  rowCount?: number

  /** A change is loading: the rows stay, faded, under a thin progress bar. */
  isPending?: boolean
  /** The first load: skeleton rows while `rows` is empty. With rows, it acts as `isPending`. */
  loading?: boolean
  /**
   * Replaces the rows with an `ErrorState`. `true` shows the title only; text
   * or an element becomes its description.
   */
  error?: React.ReactNode
  /** Shows a "Try again" button in the error state. */
  onRetry?: () => void
  /** Replaces the default "Nothing here yet" state when there is no data at all. */
  emptyState?: React.ReactNode

  /**
   * Shows a `FilterBar` above the table, with a field for each column whose
   * `filter` is not `false`, then `extraFilterFields`. Client mode applies the
   * filters; server mode reports them in `state.filters`. Default `false`.
   */
  filterable?: boolean
  /**
   * Filters that match no column, such as "Owner is me". The table offers
   * them but cannot apply them, even in client mode: filter `rows` yourself.
   */
  extraFilterFields?: DataTableFilterField[]
  /**
   * Shows a search box above the table. Client mode matches its text against
   * the columns marked `searchable`; server mode reports it as `state.q`.
   * Default: `true` when any column is `searchable`.
   */
  search?: boolean
  /** Header clicks sort. A column's own `sortable` overrides this. Default `true`. */
  sortable?: boolean
  /** A checkbox column, "select all" for the page, shift-click ranges and the bulk-action bar. Default `false`. */
  selectable?: boolean
  /** `"pages"` shows the page controls; `false` shows every row. Default `"pages"`. */
  pagination?: "pages" | false
  /** The choices in "Rows per page". Default `[10, 25, 50, 100]`. */
  pageSizes?: number[]

  /**
   * The bulk-action bar's buttons, shown while any row is selected. Act on the
   * selection, then call `clearSelection` when the action is done.
   */
  bulkActions?: (
    selection: DataTableSelection<Row>,
    helpers: { clearSelection: () => void }
  ) => React.ReactNode
  /** A row's actions, in its "⋯" menu and its right-click menu. Return `[]` for none. */
  rowActions?: (row: Row) => DataTableRowAction[]
  /** Makes each row a link to this URL, through its primary column's cell. */
  rowHref?: (row: Row) => string
  /** Makes each row a button, through its primary column's cell, for rows that open a sheet rather than a page. */
  onRowClick?: (row: Row) => void

  /** A BCP 47 locale for numbers, dates and counts. Default `"en-US"`. */
  locale?: string
  /** The IANA time zone `date` and `datetime` cells are shown in. Default `"UTC"`, so the server and the browser agree. */
  timeZone?: string
  /** Replaces any of the built-in strings, `operators` one by one. See `DATA_TABLE_LABELS`. */
  labels?: DataTableLabelsInput

  /** Names the table for screen readers. Give it this or `aria-labelledby`. */
  "aria-label"?: string
  "aria-labelledby"?: string
  className?: string
}

/* -------------------------------------------------------------- constants */

const SELECT_WIDTH = 44
const ACTIONS_WIDTH = 52
const MIN_WIDTH = 60
const MAX_WIDTH = 800
const SKELETON_ROWS = 10

/** Elements inside a cell that keep their own clicks above the row's stretched link. */
const RAISE_CONTROLS =
  "[&_a]:relative [&_a]:z-10 [&_button]:relative [&_button]:z-10 [&_input]:relative [&_input]:z-10"

/* ---------------------------------------------------------------- helpers */

function columnWidth<Row>(column: DataTableColumn<Row>): number {
  const width = column.width ?? DATA_TABLE_COLUMN_WIDTHS[columnType(column)]
  return Math.min(column.maxWidth ?? MAX_WIDTH, Math.max(column.minWidth ?? MIN_WIDTH, width))
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function sameQuery(a: DataTableState, b: DataTableState): boolean {
  return a.q === b.q && JSON.stringify(a.filters) === JSON.stringify(b.filters)
}

/** The rendering a column type gives a value, unless the column has a `cell`. */
function CellContent<Row>({
  column,
  row,
  value,
  context,
}: {
  column: DataTableColumn<Row>
  row: Row
  value: unknown
  context: FormatContext
}) {
  if (column.cell) return <>{column.cell({ row, value })}</>
  if (isEmptyValue(value)) {
    return (
      <>
        <span aria-hidden className="text-muted-foreground">
          —
        </span>
        <span className="sr-only">{context.labels.notSet}</span>
      </>
    )
  }
  const type = columnType(column)
  if (type === "status") {
    const option = column.options?.find((o) => o.value === value)
    const label = option?.label ?? String(value)
    const variant = option?.variant ?? "muted"
    return column.statusDisplay === "dot" ? (
      <span className="inline-flex items-center gap-2">
        <StatusDot variant={variant} />
        {label}
      </span>
    ) : (
      <Badge variant={variant}>{label}</Badge>
    )
  }
  if (type === "user" && typeof value === "object") {
    const user = value as DataTableUser
    return (
      <span className="inline-flex max-w-full min-w-0 items-center gap-2 align-middle">
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback aria-hidden>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="truncate">{user.name}</span>
      </span>
    )
  }
  return <>{formatCellValue(column, value, context)}</>
}

/** An icon button whose name shows in a tooltip on hover and focus. */
const IconButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button> & { label: string }
>(function IconButton({ label, children, ...props }, ref) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button ref={ref} variant="ghost" size="icon-sm" aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
})

type MenuParts = {
  Item: typeof DropdownMenuItem | typeof ContextMenuItem
  Separator: typeof DropdownMenuSeparator | typeof ContextMenuSeparator
}

/** A row's actions as menu items, for the "⋯" menu and the right-click menu alike. */
function ActionItems({ actions, parts }: { actions: DataTableRowAction[]; parts: MenuParts }) {
  const { Item, Separator } = parts
  return (
    <>
      {actions.map((action, index) => {
        if (action === "separator") return <Separator key={`separator-${index}`} />
        const variant = action.destructive ? "destructive" : "default"
        const content = (
          <>
            {action.icon}
            {action.label}
          </>
        )
        return action.href && !action.disabled ? (
          <Item key={`${action.label}-${index}`} asChild variant={variant}>
            <Link href={action.href} onClick={action.onSelect}>
              {content}
            </Link>
          </Item>
        ) : (
          <Item
            key={`${action.label}-${index}`}
            variant={variant}
            disabled={action.disabled}
            onSelect={action.onSelect}
          >
            {content}
          </Item>
        )
      })}
    </>
  )
}

const DROPDOWN_PARTS: MenuParts = { Item: DropdownMenuItem, Separator: DropdownMenuSeparator }
const CONTEXT_PARTS: MenuParts = { Item: ContextMenuItem, Separator: ContextMenuSeparator }

/* ------------------------------------------------------------- the table */

/**
 * The list-page table: typed columns, sorting, selection with a bulk-action
 * bar, pages, row links, row actions, and loading, empty and error states.
 * Glow never fetches. In `mode="client"` you pass every row and the table does
 * the work; in `mode="server"` it reports its state and you pass back the page.
 *
 * Columns, `rowHref`, `rowActions` and `bulkActions` are functions, so the
 * table lives in a `"use client"` file of your own. A Server Component page
 * can fetch the rows and pass them to it.
 *
 * In a `"use client"` file, with `Button`, `DataTable`, `DataTableColumn` and
 * `toast` imported from the package root, and `redeploy` and `remove` standing
 * for the app's own Server Actions:
 *
 * ```tsx
 * type Deployment = { id: string; name: string; status: string; size: number; created: string }
 *
 * const columns: DataTableColumn<Deployment>[] = [
 *   { id: "name", header: "Name" },
 *   {
 *     id: "status",
 *     header: "Status",
 *     type: "status",
 *     options: [
 *       { value: "ready", label: "Ready", variant: "success" },
 *       { value: "failed", label: "Failed", variant: "destructive" },
 *     ],
 *   },
 *   { id: "size", header: "Size (MB)", type: "number" },
 *   { id: "created", header: "Created", type: "datetime" },
 * ]
 *
 * export function DeploymentsTable({ rows }: { rows: Deployment[] }) {
 *   return (
 *     <DataTable
 *       mode="client"
 *       aria-label="Deployments"
 *       columns={columns}
 *       rows={rows}
 *       rowId="id"
 *       selectable
 *       rowHref={(row) => `/deployments/${row.id}`}
 *       rowActions={(row) => [
 *         { label: "Redeploy", onSelect: () => redeploy([row.id]) },
 *         "separator",
 *         { label: "Delete", destructive: true, onSelect: () => remove([row.id]) },
 *       ]}
 *       bulkActions={(selection, { clearSelection }) => (
 *         <Button
 *           size="sm"
 *           variant="outline"
 *           onClick={async () => {
 *             // In client mode a selection is always ids; server mode can also be "all matching".
 *             if (!selection.all) await redeploy(selection.ids)
 *             clearSelection()
 *             toast.success("Redeploying")
 *           }}
 *         >
 *           Redeploy
 *         </Button>
 *       )}
 *     />
 *   )
 * }
 * ```
 *
 * Every row needs a stable `rowId`. Columns have fixed widths: set `width`
 * on a column, or take its type's default.
 *
 * `filterable` adds a `FilterBar` above the table, with a field per column,
 * and a search box shows when a column is `searchable`. In server mode, keep
 * the state in the URL: make the columns with `defineDataTable` in a module
 * with no `"use client"`, read the URL in the page with
 * `parseDataTableSearchParams`, and spread `useDataTableUrlState(config)` onto
 * the table.
 */
function DataTable<Row extends object>(props: DataTableProps<Row>) {
  const {
    mode,
    columns,
    rows,
    rowId,
    rowCount,
    isPending = false,
    loading = false,
    error,
    onRetry,
    emptyState,
    filterable = false,
    extraFilterFields,
    search = props.columns.some((column) => column.searchable),
    sortable = true,
    selectable = false,
    pagination = "pages",
    pageSizes = [10, 25, 50, 100],
    bulkActions,
    rowActions,
    rowHref,
    onRowClick,
    locale = "en-US",
    timeZone = "UTC",
    className,
  } = props
  const server = mode === "server"
  const labels = React.useMemo(() => mergeDataTableLabels(props.labels), [props.labels])
  const context = React.useMemo<FormatContext>(
    () => ({ locale, timeZone, labels }),
    [locale, timeZone, labels]
  )
  const fill = React.useCallback(
    (template: string, values: Record<string, string | number>) =>
      fillLabel(template, values, locale),
    [locale]
  )
  const id = React.useId()

  /* ----- state: controlled, or the table's own */
  const [ownState, setOwnState] = React.useState<DataTableState>(() => ({
    ...DEFAULT_DATA_TABLE_STATE,
    ...props.defaultState,
  }))
  const controlled = props.state !== undefined
  const state = props.state ?? ownState
  const { onStateChange } = props
  const update = (patch: Partial<DataTableState>) => {
    const next = { ...state, ...patch }
    if (!controlled) setOwnState(next)
    onStateChange?.(next)
  }

  /* ----- rows */
  const getRowId = React.useCallback(
    (row: Row) =>
      typeof rowId === "function"
        ? rowId(row)
        : String((row as Record<PropertyKey, unknown>)[rowId as PropertyKey]),
    [rowId]
  )
  const { filters, q } = state
  const matching = React.useMemo(
    () => (server ? rows : applyClientQuery(rows, columns, { filters, q }, context)),
    [server, rows, columns, filters, q, context]
  )
  const total = server ? (rowCount ?? rows.length) : matching.length
  const paginated = pagination === "pages"
  const pageCount = paginated
    ? server && rowCount === undefined
      ? undefined
      : Math.max(1, Math.ceil(total / state.pageSize))
    : 1
  // Client mode shows the last page when the state asks for one past it, as
  // after a search narrows the rows. Server mode trusts the app's page.
  const page = !server && pageCount !== undefined ? Math.min(state.page, pageCount) : state.page

  /* ----- selection */
  const [rowSelection, setRowSelection] = React.useState<Record<string, true>>({})
  /** Server mode, after "Select all N matching": the ids unticked since. */
  const [allMatching, setAllMatching] = React.useState<{ except: string[] } | null>(null)
  const clearSelection = React.useCallback(() => {
    setRowSelection({})
    setAllMatching(null)
  }, [])

  // A new filter or search clears the selection: ids picked before it no
  // longer describe the rows on screen.
  const [queryState, setQueryState] = React.useState(state)
  if (!sameQuery(queryState, state)) {
    setQueryState(state)
    if (Object.keys(rowSelection).length || allMatching) clearSelection()
  }

  // Server mode: every row seen, so a selection across pages can hand the app its rows.
  const seen = React.useRef(new Map<string, Row>())
  React.useEffect(() => {
    if (!server) return
    for (const row of rows) seen.current.set(getRowId(row), row)
  }, [server, rows, getRowId])

  const table = useDataTableEngine<Row>({
    columns,
    data: matching,
    getRowId,
    sortable,
    sort: state.sort,
    onSortChange: (sort) => update({ sort, page: 1 }),
    page,
    pageSize: state.pageSize,
    manual: server,
    paginate: paginated,
    selectable,
    rowSelection,
    onRowSelectionChange: (next) => {
      setAllMatching(null)
      setRowSelection(next)
    },
  })
  const pageRows = table.getRowModel().rows

  const lookup = React.useMemo(() => {
    const map = new Map<string, Row>()
    for (const row of server ? rows : matching) map.set(getRowId(row), row)
    return map
  }, [server, rows, matching, getRowId])
  const selectedIds = Object.keys(rowSelection).filter((key) => !server ? lookup.has(key) : true)
  const selectedCount = allMatching ? Math.max(0, total - allMatching.except.length) : selectedIds.length
  const selection: DataTableSelection<Row> = allMatching
    ? { all: true, except: allMatching.except, filters: state.filters, q: state.q, count: selectedCount }
    : {
        all: false,
        ids: selectedIds,
        rows: selectedIds
          .map((key) => lookup.get(key) ?? seen.current.get(key))
          .filter((row): row is Row => row !== undefined),
      }

  const pageSelectedCount = pageRows.filter((row) =>
    allMatching ? !allMatching.except.includes(row.id) : row.getIsSelected()
  ).length
  const allPageSelected = pageRows.length > 0 && pageSelectedCount === pageRows.length
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected

  const toggleRow = (row: EngineRow<Row>, event: React.MouseEvent) => {
    if (allMatching) {
      const except = allMatching.except.includes(row.id)
        ? allMatching.except.filter((key) => key !== row.id)
        : [...allMatching.except, row.id]
      if (except.length >= total) clearSelection()
      else setAllMatching({ except })
      return
    }
    // TanStack's handler reads `event.target.checked`, which Glow's Checkbox
    // (a Radix button) has not got, and `shiftKey` for range selection.
    row.getToggleSelectedHandler()({
      target: { checked: !row.getIsSelected() },
      shiftKey: event.shiftKey,
    })
  }
  const togglePage = () => {
    if (allMatching || allPageSelected) {
      if (allMatching) clearSelection()
      else table.toggleAllPageRowsSelected(false)
      return
    }
    table.toggleAllPageRowsSelected(true)
  }
  const selectAllMatching = () => {
    if (server) {
      setRowSelection({})
      setAllMatching({ except: [] })
    } else {
      setRowSelection(Object.fromEntries(matching.map((row) => [getRowId(row), true as const])))
    }
  }

  /* ----- columns and layout */
  const primary = columns.find((column) => column.primary) ?? columns[0]
  const rowName = (row: Row) =>
    (primary && formatCellValue(primary, getCellValue(primary, row), context)) || getRowId(row)
  const hasActions = Boolean(rowActions)
  const widths = [
    ...(selectable ? [SELECT_WIDTH] : []),
    ...columns.map(columnWidth),
    ...(hasActions ? [ACTIONS_WIDTH] : []),
  ]
  const minWidth = widths.reduce((sum, width) => sum + width, 0)
  // Every column, plus the filler that takes the space left over.
  const span = widths.length + 1

  /* ----- the toolbar: search and filters */
  const filterFields = React.useMemo(
    () => (filterable ? filterFieldsFor({ columns, extraFilterFields }) : []),
    [filterable, columns, extraFilterFields]
  )
  const toolbar =
    filterable || search ? (
      <FilterBar
        fields={filterFields}
        filters={state.filters}
        onFiltersChange={(next) => update({ filters: next, page: 1 })}
        q={state.q}
        onQueryChange={search ? (next) => update({ q: next, page: 1 }) : undefined}
        locale={locale}
        timeZone={timeZone}
        labels={props.labels}
      />
    ) : null

  /* ----- what the body shows */
  const firstLoad = loading && rows.length === 0
  const pending = isPending || (loading && rows.length > 0)
  const hasQuery = state.filters.length > 0 || state.q.trim() !== ""
  const body: "error" | "skeleton" | "empty" | "rows" = error
    ? "error"
    : firstLoad
      ? "skeleton"
      : pageRows.length === 0
        ? "empty"
        : "rows"

  /* ----- the scroll box gets a tab stop only when it scrolls */
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = React.useState(false)
  React.useEffect(() => {
    const box = scrollRef.current
    if (!box) return
    const measure = () => setScrolls(box.scrollWidth > box.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    if (box.firstElementChild) observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [])

  /* ----- the shared right-click menu */
  const [menuRow, setMenuRow] = React.useState<Row | null>(null)
  const menuActions = menuRow && rowActions ? rowActions(menuRow) : []

  /* ----- rendering */
  const sortIndex = new Map(state.sort.map((entry, index) => [entry.column, index]))

  const header = (
    <thead>
      <tr className="border-border">
        {selectable ? (
          <th scope="col" className="border-border h-10 border-b px-3 text-left">
            <Checkbox
              aria-label={labels.selectAll}
              className="align-middle"
              disabled={body !== "rows"}
              checked={allPageSelected ? true : somePageSelected ? "indeterminate" : false}
              onClick={togglePage}
            />
          </th>
        ) : null}
        {columns.map((column) => {
          const engineColumn = table.getColumn(column.id)
          const canSort = engineColumn?.getCanSort() ?? false
          const direction = state.sort.find((entry) => entry.column === column.id)?.direction
          const index = sortIndex.get(column.id)
          const numeric = NUMERIC_COLUMN_TYPES.has(columnType(column))
          // One header carries aria-sort: the column the rows are sorted by first.
          const ariaSort =
            index === 0 ? (direction === "asc" ? "ascending" : "descending") : undefined
          const SortIcon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ArrowUpDownIcon
          return (
            <th
              key={column.id}
              scope="col"
              aria-sort={ariaSort}
              className={cn(
                "border-border text-muted-foreground h-10 border-b px-3 align-middle text-xs font-medium whitespace-nowrap",
                numeric ? "text-right" : "text-left"
              )}
            >
              {canSort ? (
                <button
                  type="button"
                  onClick={engineColumn?.getToggleSortingHandler()}
                  className={cn(
                    "hover:text-foreground focus-visible:ring-ring/50 group/sort -mx-1 inline-flex max-w-[calc(100%+0.5rem)] items-center gap-1 rounded-sm px-1 py-0.5 outline-none focus-visible:ring-[3px]",
                    numeric && "flex-row-reverse",
                    direction && "text-foreground"
                  )}
                >
                  <span className="truncate">{column.header}</span>
                  <SortIcon
                    aria-hidden
                    className={cn(
                      "size-3.5 shrink-0",
                      !direction && "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"
                    )}
                  />
                  {index !== undefined && state.sort.length > 1 ? (
                    <span aria-hidden className="text-[0.625rem] tabular-nums">
                      {index + 1}
                    </span>
                  ) : null}
                </button>
              ) : (
                <span className="block truncate">{column.header}</span>
              )}
            </th>
          )
        })}
        {hasActions ? (
          <th scope="col" className="border-border h-10 border-b px-3">
            <span className="sr-only">{labels.actionsColumn}</span>
          </th>
        ) : null}
        <td aria-hidden className="border-border border-b p-0" />
      </tr>
    </thead>
  )

  const renderRow = (row: EngineRow<Row>) => {
    const original = row.original
    const name = rowName(original)
    const checked = allMatching ? !allMatching.except.includes(row.id) : row.getIsSelected()
    const actions = rowActions ? rowActions(original) : []
    const href = rowHref?.(original)
    return (
      <tr
        key={row.id}
        data-row-id={row.id}
        data-state={checked ? "selected" : undefined}
        // A row with no actions keeps the browser's own right-click menu.
        onContextMenu={actions.length ? () => setMenuRow(original) : (event) => event.stopPropagation()}
        className="group/row border-border hover:bg-muted/50 data-[state=selected]:bg-muted relative transition-colors [&>*]:border-b [&:last-child>*]:border-b-0"
      >
        {selectable ? (
          <td className="border-border px-3 align-middle">
            <Checkbox
              aria-label={fill(labels.selectRow, { name })}
              className="relative z-10 align-middle"
              checked={checked}
              onClick={(event) => toggleRow(row, event)}
            />
          </td>
        ) : null}
        {columns.map((column) => {
          const value = getCellValue(column, original)
          const numeric = NUMERIC_COLUMN_TYPES.has(columnType(column))
          const content = <CellContent column={column} row={original} value={value} context={context} />
          const isPrimary = column === primary
          let cell: React.ReactNode = <span className="block truncate">{content}</span>
          if (isPrimary && href !== undefined) {
            // The link is stretched over the whole row by `after:`, so
            // middle-click, cmd-click and screen readers treat the row as a link.
            cell = (
              <Link
                href={href}
                onClick={onRowClick ? () => onRowClick(original) : undefined}
                className="focus-visible:after:ring-ring block truncate font-medium outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-2 focus-visible:after:ring-inset"
              >
                {content}
              </Link>
            )
          } else if (isPrimary && onRowClick) {
            cell = (
              <button
                type="button"
                onClick={() => onRowClick(original)}
                className="focus-visible:after:ring-ring block max-w-full truncate text-left font-medium outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-2 focus-visible:after:ring-inset"
              >
                {content}
              </button>
            )
          }
          return (
            <td
              key={column.id}
              className={cn(
                "border-border h-10 overflow-hidden px-3 py-1 align-middle whitespace-nowrap",
                numeric && "text-right tabular-nums",
                !isPrimary && RAISE_CONTROLS
              )}
            >
              {cell}
            </td>
          )
        })}
        {hasActions ? (
          <td className="border-border px-2 text-right align-middle">
            {actions.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton label={fill(labels.rowActions, { name })} className="relative z-10">
                    <EllipsisIcon />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <ActionItems actions={actions} parts={DROPDOWN_PARTS} />
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </td>
        ) : null}
        <td aria-hidden className="border-border p-0" />
      </tr>
    )
  }

  let tbody: React.ReactNode = null
  if (body === "skeleton") {
    tbody = (
      <tbody aria-hidden>
        {Array.from({ length: Math.min(state.pageSize, SKELETON_ROWS) }, (_, index) => (
          <tr key={index} className="border-border [&>*]:border-b [&:last-child>*]:border-b-0">
            {widths.map((_, cell) => (
              <td key={cell} className="border-border h-10 px-3">
                <Skeleton className="h-4 w-3/4" />
              </td>
            ))}
            <td className="border-border p-0" />
          </tr>
        ))}
      </tbody>
    )
  } else if (body === "rows") {
    const rowsEl = (
      // While a change loads, the rows on screen describe the previous state:
      // they fade, and `inert` keeps a click from acting on a row about to go.
      <tbody inert={pending} className={cn("transition-opacity", pending && "opacity-60")}>
        {pageRows.map(renderRow)}
      </tbody>
    )
    tbody = hasActions ? (
      <ContextMenu
        onOpenChange={(open) => {
          if (!open) setMenuRow(null)
        }}
      >
        <ContextMenuTrigger asChild>{rowsEl}</ContextMenuTrigger>
        <ContextMenuContent>
          <ActionItems actions={menuActions} parts={CONTEXT_PARTS} />
        </ContextMenuContent>
      </ContextMenu>
    ) : (
      rowsEl
    )
  }

  let message: React.ReactNode = null
  if (body === "error") {
    message = (
      <ErrorState
        className="border-0"
        title={labels.errorTitle}
        description={typeof error === "boolean" ? undefined : error}
        action={
          onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry}>
              {labels.retry}
            </Button>
          ) : undefined
        }
      />
    )
  } else if (body === "empty") {
    message = hasQuery ? (
      <EmptyState
        className="border-0"
        icon={<SearchXIcon />}
        title={labels.noMatchesTitle}
        description={labels.noMatchesDescription}
        action={
          <Button size="sm" variant="outline" onClick={() => update({ filters: [], q: "", page: 1 })}>
            {labels.clearFilters}
          </Button>
        }
      />
    ) : (
      (emptyState ?? (
        <EmptyState
          className="border-0"
          icon={<InboxIcon />}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      ))
    )
  }

  const label = props["aria-label"]
  const labelledBy = props["aria-labelledby"]

  /* ----- footer */
  const showFooter =
    paginated && body !== "error" && body !== "skeleton" && (total > 0 || state.page > 1)
  const from = pageRows.length ? (page - 1) * state.pageSize + 1 : 0
  const to = pageRows.length ? from + pageRows.length - 1 : 0
  const canPrevious = page > 1
  const canNext =
    pageCount !== undefined ? page < pageCount : pageRows.length >= state.pageSize
  const sizeLabelId = `${id}-page-size`

  return (
    <div data-slot="data-table" className={cn("flex min-w-0 flex-col gap-3", className)}>
      {toolbar}
      {selectable && body === "rows" && (allMatching || (allPageSelected && total > pageRows.length)) ? (
        <div className="bg-muted text-muted-foreground flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-md px-3 py-2 text-center text-sm">
          {allMatching ? (
            <>
              <span>{fill(labels.allMatchingSelected, { count: selectedCount })}</span>
              <Button variant="link" size="sm" className="h-auto p-0" onClick={clearSelection}>
                {labels.clearSelection}
              </Button>
            </>
          ) : (
            <>
              <span>{fill(labels.pageSelected, { count: pageRows.length })}</span>
              <Button variant="link" size="sm" className="h-auto p-0" onClick={selectAllMatching}>
                {fill(labels.selectAllMatching, { count: total })}
              </Button>
            </>
          )}
        </div>
      ) : null}

      <div className="border-border relative overflow-hidden rounded-lg border">
        {pending ? (
          <div aria-hidden className="bg-primary/20 absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden">
            <div className="bg-primary h-full w-1/3 animate-pulse" />
          </div>
        ) : null}
        <div
          ref={scrollRef}
          className="focus-visible:ring-ring/50 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset"
          {...(scrolls
            ? { role: "region", tabIndex: 0, "aria-label": label, "aria-labelledby": labelledBy }
            : {})}
        >
          <table
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-busy={pending || firstLoad || undefined}
            className="w-full table-fixed border-separate border-spacing-0 text-sm"
            style={{ minWidth }}
          >
            <colgroup>
              {widths.map((width, index) => (
                <col key={index} style={{ width }} />
              ))}
              {/* Takes the space left over, so every column keeps its width. */}
              <col />
            </colgroup>
            {header}
            {tbody}
          </table>
        </div>
        {message ? <div className="p-2">{message}</div> : null}
      </div>

      {showFooter ? (
        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span id={sizeLabelId}>{labels.rowsPerPage}</span>
            <Select
              value={String(state.pageSize)}
              onValueChange={(value) => update({ pageSize: Number(value), page: 1 })}
            >
              <SelectTrigger size="sm" aria-labelledby={sizeLabelId} className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizes.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size.toLocaleString(locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="tabular-nums">
              {pageCount !== undefined
                ? fill(labels.rowRange, { from, to, total })
                : fill(labels.rowRangeOpen, { from, to })}
            </span>
            {pageCount !== undefined ? (
              <span className="tabular-nums">{fill(labels.pageOf, { page, pageCount })}</span>
            ) : null}
            <div className="flex items-center gap-1">
              {pageCount !== undefined ? (
                <IconButton
                  label={labels.firstPage}
                  variant="outline"
                  disabled={!canPrevious}
                  onClick={() => update({ page: 1 })}
                >
                  <ChevronsLeftIcon />
                </IconButton>
              ) : null}
              <IconButton
                label={labels.previousPage}
                variant="outline"
                disabled={!canPrevious}
                onClick={() => update({ page: page - 1 })}
              >
                <ChevronLeftIcon />
              </IconButton>
              <IconButton
                label={labels.nextPage}
                variant="outline"
                disabled={!canNext}
                onClick={() => update({ page: page + 1 })}
              >
                <ChevronRightIcon />
              </IconButton>
              {pageCount !== undefined ? (
                <IconButton
                  label={labels.lastPage}
                  variant="outline"
                  disabled={!canNext}
                  onClick={() => update({ page: pageCount })}
                >
                  <ChevronsRightIcon />
                </IconButton>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Announces the selection count as it changes, and the first load. */}
      <div role="status" className="sr-only">
        {selectedCount ? fill(labels.selected, { count: selectedCount }) : firstLoad ? labels.loading : ""}
      </div>

      {selectable && selectedCount > 0 ? (
        <div
          role="group"
          aria-label={labels.bulkActions}
          className="bg-popover text-popover-foreground border-border sticky bottom-4 z-30 mx-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border px-3 py-2 shadow-lg"
        >
          <span className="px-1 text-sm font-medium tabular-nums">
            {fill(labels.selected, { count: selectedCount })}
          </span>
          {bulkActions?.(selection, { clearSelection })}
          <IconButton label={labels.clearSelection} onClick={clearSelection}>
            <XIcon />
          </IconButton>
        </div>
      ) : null}
    </div>
  )
}

export { DataTable }
