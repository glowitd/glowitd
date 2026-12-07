"use client"

import * as React from "react"
import Link from "next/link"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  EllipsisIcon,
  InboxIcon,
  Loader2Icon,
  SearchXIcon,
  XIcon,
} from "lucide-react"

import { filterFieldsFor } from "../lib/data-table-config"
import { useDataTableEngine, useRowWindow, type EngineRow } from "../lib/data-table-engine"
import {
  DATA_TABLE_ROW_HEIGHTS,
  columnWidth,
  clampWidth,
  completeLayout,
  moveColumn,
  orderedIds,
  pinColumn,
  pinnedSide,
  resizeColumn,
  resolveColumns,
  setColumnHidden,
  stepColumn,
  widthBounds,
  type DataTableDensity,
  type DataTableLayout,
} from "../lib/data-table-layout"
import {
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
import { ColumnsMenu, DensityMenu, HeaderCell, ReorderContext } from "./data-table-header"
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
  /**
   * Server mode: how many rows match the state, across every page. Optional
   * with `pagination="cursor"` and `"infinite"`; without it, "Select all N
   * matching" is not offered.
   */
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
  /**
   * How the reader moves through the rows. Default `"pages"`.
   *
   * - `"pages"`: page controls and "Rows per page", from `state.page` and
   *   `state.pageSize`.
   * - `"cursor"`: server mode. `rows` is every row loaded so far, and a "Load
   *   more" button in the footer calls `onLoadMore` while `hasMore` is true.
   * - `"infinite"`: the same, but the table calls `onLoadMore` as the reader
   *   scrolls near the last row, and shows a loading row meanwhile.
   * - `false`: every row at once.
   *
   * With `"cursor"` and `"infinite"`, `state` holds no cursor: keep it
   * yourself. A sort, filter or search change calls `onStateChange`, and you
   * start again by replacing `rows` with the first batch. In client mode,
   * where `rows` is already every row, both act as `false`.
   */
  pagination?: "pages" | "cursor" | "infinite" | false
  /** `"cursor"` and `"infinite"`: there are more rows to load. Default `false`. */
  hasMore?: boolean
  /**
   * `"cursor"` and `"infinite"`: load the next batch and append it to `rows`.
   * Return a promise, and the table calls it again only once it settles; if
   * it rejects, the footer shows an error with "Try again". Without a
   * promise, the table waits for `rows` to change.
   */
  onLoadMore?: () => void | Promise<unknown>
  /** The choices in "Rows per page". Default `[10, 25, 50, 100]`. */
  pageSizes?: number[]

  /**
   * A "Columns" menu in the toolbar, and "Hide column" in each header's menu.
   * A column's own `hideable` overrides this. The last column showing cannot
   * be hidden. Default `true`.
   */
  hideable?: boolean
  /**
   * Drag a header to move its column, or use "Move left" and "Move right" in
   * the header's menu. Pinned columns do not move. A column's own
   * `reorderable` overrides this. Default `false`.
   */
  reorderable?: boolean
  /**
   * A handle at each header's end edge: drag it, or focus it and press the
   * arrow keys. Widths stay between the column's `minWidth` and `maxWidth`.
   * A column's own `resizable` overrides this. Default `false`.
   */
  resizable?: boolean
  /**
   * "Pin to start" and "Pin to end" in each header's menu. A pinned column
   * stays in place while the table scrolls sideways. The selection and
   * actions columns are always pinned. A column's own `pinnable` overrides
   * this. Default `false`.
   */
  pinnable?: boolean
  /**
   * The row heights the reader can choose from in the toolbar's "Density"
   * menu: `compact` (32 px), `default` (40 px) and `comfortable` (52 px).
   * The menu shows with two or more. Default: none, and rows are `default`.
   */
  densities?: DataTableDensity[]

  /**
   * The layout, controlled: column order, hidden columns, widths, pinned
   * columns and density. Pair it with `onLayoutChange`.
   */
  layout?: DataTableLayout
  /** The starting layout when uncontrolled, and what "Reset columns" returns to. Missing keys come from `DEFAULT_DATA_TABLE_LAYOUT`. */
  defaultLayout?: Partial<DataTableLayout>
  /** Called with the whole next layout when the reader moves, hides, resizes or pins a column, or changes the density. */
  onLayoutChange?: (layout: DataTableLayout) => void

  /**
   * Render only the rows in view, plus a few either side, so a long list
   * stays fast. Spacer rows keep the scroll height, and `aria-rowcount` and
   * `aria-rowindex` tell screen readers the real size. Default: on once more
   * than 100 rows would render. The cost: the browser's find-in-page cannot
   * see rows that are not rendered.
   */
  virtualize?: boolean

  /**
   * Scroll inside a box this tall (a number is px), for a table in a card or
   * a dialog: the header sticks to the top of the box. Without it, the table
   * scrolls with the page and its header stays under `AppShell`'s top bar.
   * A shorter table leaves the box shorter.
   */
  height?: number | string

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
const SKELETON_ROWS = 10
/** Past this many rows in the DOM, the table virtualises unless `virtualize={false}`. */
const VIRTUALIZE_AFTER = 100
/** With `pagination="infinite"`, the next batch loads once the end is this many rows away. */
const LOAD_AHEAD_ROWS = 10

/** Controls inside a row that keep their own clicks rather than following the row's link. */
const ROW_CONTROLS =
  "a, button, input, select, textarea, label, summary, [role=button], [role=checkbox], [role=menuitem], [role=switch], [contenteditable=true], [data-row-control]"

/** Elements inside a cell that keep their own clicks above the row's stretched link. */
const RAISE_CONTROLS =
  "[&_a]:relative [&_a]:z-10 [&_button]:relative [&_button]:z-10 [&_input]:relative [&_input]:z-10"

/**
 * Each density's row height, as classes: `DATA_TABLE_ROW_HEIGHTS` in
 * Tailwind's 4 px steps. Compact cells drop their vertical padding, so a
 * 24 px avatar still fits in 32 px.
 */
const ROW_HEIGHT_CLASS: Record<DataTableDensity, string> = {
  compact: "h-8 py-0",
  default: "h-10 py-1",
  comfortable: "h-13 py-1",
}

/*
 * Stacking inside the table. A pinned cell covers the cells scrolling under
 * it, including the controls they raise to z-10 above the row link; the
 * header covers both as it sticks.
 */
const Z_PINNED_CELL = 11
const Z_HEADER = 12
const Z_PINNED_HEADER = 13

/** Where a column sits: its width, and for a pinned column its edge and offset. */
type Placement = {
  width: number
  side?: "start" | "end"
  /** Px from its edge. */
  offset?: number
  /** The pinned column nearest the scrolling ones: it draws a line while columns scroll under it. */
  edge?: boolean
}

/** The inline style that pins a cell, and keeps a header at the top of a box with `height`. */
function placementStyle(placement: Placement, header: boolean, stickyTop: boolean): React.CSSProperties {
  const style: React.CSSProperties = {}
  if (placement.side) {
    style.position = "sticky"
    if (placement.side === "start") style.insetInlineStart = placement.offset
    else style.insetInlineEnd = placement.offset
    style.zIndex = header ? Z_PINNED_HEADER : Z_PINNED_CELL
  }
  if (header && stickyTop) {
    style.position = "sticky"
    style.top = 0
    style.zIndex ??= Z_HEADER
  }
  return style
}

/**
 * Classes for a pinned cell: an opaque background that follows the row's
 * hover and selected tints, and a line at its inner edge while columns
 * scroll under it.
 */
function pinnedClass(placement: Placement, header: boolean): string | undefined {
  if (!placement.side) return undefined
  return cn(
    !header &&
      "bg-background in-data-[slot=card]:bg-card group-hover/row:bg-linear-to-r group-hover/row:from-muted/50 group-hover/row:to-muted/50 group-data-[state=selected]/row:bg-muted",
    placement.edge &&
      "after:bg-border after:pointer-events-none after:absolute after:inset-y-0 after:w-px after:opacity-0 after:transition-opacity",
    placement.edge &&
      (placement.side === "start"
        ? "after:end-0 group-data-[overflow-start]/scroll:after:opacity-100"
        : "after:start-0 group-data-[overflow-end]/scroll:after:opacity-100")
  )
}

/** Reads `--app-shell-top-bar-height` through `scroll-margin-top`, so the browser resolves `rem` and `calc()`. */
const STICKY_TOP = "scroll-mt-(--app-shell-top-bar-height)"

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

/**
 * A row's "⋯" button. Every row shares one `DropdownMenu`, so a table of a
 * thousand rows mounts one menu rather than a thousand. The button of the
 * row the menu last opened for is that menu's trigger; the others open it.
 */
function RowActionsButton({
  active,
  open,
  label,
  compact,
  onOpen,
}: {
  active: boolean
  open: boolean
  label: string
  compact: boolean
  onOpen: () => void
}) {
  const button = (
    <IconButton
      label={label}
      // 24 px in a 32 px compact row; 32 px otherwise.
      size={compact ? "icon-xs" : "icon-sm"}
      className="relative z-10"
      aria-haspopup="menu"
      aria-expanded={active && open}
      onClick={active ? undefined : onOpen}
    >
      <EllipsisIcon />
    </IconButton>
  )
  return active ? <DropdownMenuTrigger asChild>{button}</DropdownMenuTrigger> : button
}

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
 *
 * The reader can hide columns from the toolbar's "Columns" menu by default.
 * `reorderable`, `resizable`, `pinnable` and `densities` let them move,
 * resize and pin columns and change the row height; a column's own setting
 * overrides the table's. All of it is one `DataTableLayout`, which you can
 * control to keep it between visits:
 *
 * ```tsx
 * const [layout, setLayout] = useState<DataTableLayout>({ ...DEFAULT_DATA_TABLE_LAYOUT, pinned: { start: ["name"], end: [] } })
 *
 * <DataTable
 *   mode="client"
 *   aria-label="Deployments"
 *   columns={columns}
 *   rows={rows}
 *   rowId="id"
 *   reorderable
 *   resizable
 *   pinnable
 *   densities={["compact", "default", "comfortable"]}
 *   layout={layout}
 *   onLayoutChange={setLayout}
 * />
 * ```
 *
 * The table scrolls with the page, and its header stays under `AppShell`'s
 * top bar. Give it `height` to scroll inside its own box instead, as in a
 * `Card`. Past 100 rows in the DOM it renders only the rows in view; see
 * `virtualize`.
 *
 * `pagination="cursor"` adds a "Load more" button, and `"infinite"` loads as
 * the reader nears the end. The state holds no cursor: you keep every loaded
 * row in `rows` and the next cursor beside them, `onLoadMore` appends a
 * batch, and `hasMore` says whether there is another. A sort, filter or
 * search change calls `onStateChange`; start again by replacing `rows` with
 * the first batch. Here `fetchDeployments(state, cursor)` stands for the
 * app's own Server Action, returning `{ rows, nextCursor, total }`:
 *
 * ```tsx
 * const [state, setState] = useState<DataTableState>(DEFAULT_DATA_TABLE_STATE)
 * const [feed, setFeed] = useState<{ rows: Deployment[]; cursor: string | null; total?: number }>({ rows: [], cursor: null })
 * const [isPending, startTransition] = useTransition()
 *
 * // The first batch, whenever the sort, filters or search change.
 * useEffect(() => {
 *   startTransition(async () => {
 *     const first = await fetchDeployments(state, null)
 *     startTransition(() => setFeed({ rows: first.rows, cursor: first.nextCursor, total: first.total }))
 *   })
 * }, [state])
 *
 * <DataTable
 *   mode="server"
 *   aria-label="Deployments"
 *   columns={columns}
 *   rowId="id"
 *   state={state}
 *   onStateChange={setState}
 *   isPending={isPending}
 *   pagination="infinite"
 *   rows={feed.rows}
 *   rowCount={feed.total}
 *   hasMore={feed.cursor !== null}
 *   onLoadMore={async () => {
 *     const next = await fetchDeployments(state, feed.cursor)
 *     setFeed((current) => ({ ...current, rows: [...current.rows, ...next.rows], cursor: next.nextCursor }))
 *   }}
 * />
 * ```
 *
 * Return a promise from `onLoadMore`: the table does not call it again until
 * it settles. With `rowCount`, "Select all N matching" is offered; without
 * it, only the loaded rows can be selected.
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
    hasMore = false,
    onLoadMore,
    virtualize,
    hideable = true,
    reorderable = false,
    resizable = false,
    pinnable = false,
    densities = [],
    height,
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

  /* ----- layout: controlled, or the table's own */
  const [initialLayout] = React.useState(() => completeLayout(props.defaultLayout))
  const [ownLayout, setOwnLayout] = React.useState(initialLayout)
  const layout = props.layout ? completeLayout(props.layout) : ownLayout
  const { onLayoutChange } = props
  const setLayout = (next: DataTableLayout) => {
    if (!props.layout) setOwnLayout(next)
    onLayoutChange?.(next)
  }
  /** A width while its handle is dragged, so the layout changes once, on release. */
  const [dragWidth, setDragWidth] = React.useState<{ id: string; width: number } | null>(null)
  /** What the polite live region last said about the layout, such as a column's new position. */
  const [announcement, setAnnouncement] = React.useState("")
  /** The scroll box's width, which decides whether pinned columns fit. 0 until measured. */
  const [boxWidth, setBoxWidth] = React.useState(0)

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
  /** `cursor` and `infinite`: `rows` is every row loaded so far, and the app loads more. */
  const loadsMore = server && (pagination === "cursor" || pagination === "infinite")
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
  // The column a row is named by, in checkbox and menu labels, whether or not it shows.
  const namedBy = columns.find((column) => column.primary) ?? columns[0]
  const rowName = (row: Row) =>
    (namedBy && formatCellValue(namedBy, getCellValue(namedBy, row), context)) || getRowId(row)
  const hasActions = Boolean(rowActions)
  const widthOf = (column: DataTableColumn<Row>) =>
    dragWidth?.id === column.id ? clampWidth(column, dragWidth.width) : columnWidth(column, layout)
  const pinnedLayout = resolveColumns(columns, layout)
  const pinnedWidth = [...pinnedLayout.start, ...pinnedLayout.end].reduce(
    (sum, column) => sum + widthOf(column),
    (selectable ? SELECT_WIDTH : 0) + (rowActions ? ACTIONS_WIDTH : 0)
  )
  // On a narrow screen, the columns the reader pinned would leave no room for
  // the rest to scroll past. Until the box is twice as wide as the pinned
  // columns, they scroll with the others; the layout still holds them pinned.
  const pinsFit = boxWidth === 0 || pinnedWidth <= boxWidth / 2
  const resolved = pinsFit
    ? pinnedLayout
    : { start: [], center: [...pinnedLayout.start, ...pinnedLayout.center, ...pinnedLayout.end], end: [] }
  const visibleColumns = [...resolved.start, ...resolved.center, ...resolved.end]
  // The row link goes in the primary column, or the first one showing once it is hidden.
  const primary = namedBy && visibleColumns.includes(namedBy) ? namedBy : visibleColumns[0]

  const canHide = (column: DataTableColumn<Row>) => column.hideable ?? hideable
  const canReorder = (column: DataTableColumn<Row>) => column.reorderable ?? reorderable
  const canResize = (column: DataTableColumn<Row>) => column.resizable ?? resizable
  const canPin = (column: DataTableColumn<Row>) => column.pinnable ?? pinnable

  // Pinned columns stack from their edge inwards, after the selection or actions column.
  const placements = new Map<string, Placement>()
  let startOffset = selectable ? SELECT_WIDTH : 0
  resolved.start.forEach((column, index) => {
    const width = widthOf(column)
    placements.set(column.id, { width, side: "start", offset: startOffset, edge: index === resolved.start.length - 1 })
    startOffset += width
  })
  for (const column of resolved.center) placements.set(column.id, { width: widthOf(column) })
  let endOffset = hasActions ? ACTIONS_WIDTH : 0
  for (let index = resolved.end.length - 1; index >= 0; index--) {
    const column = resolved.end[index]!
    const width = widthOf(column)
    placements.set(column.id, { width, side: "end", offset: endOffset, edge: index === 0 })
    endOffset += width
  }
  const selectPlacement: Placement = { width: SELECT_WIDTH, side: "start", offset: 0, edge: !resolved.start.length }
  const actionsPlacement: Placement = { width: ACTIONS_WIDTH, side: "end", offset: 0, edge: !resolved.end.length }
  const widths = [
    ...(selectable ? [SELECT_WIDTH] : []),
    ...visibleColumns.map((column) => placements.get(column.id)!.width),
    ...(hasActions ? [ACTIONS_WIDTH] : []),
  ]
  const minWidth = widths.reduce((sum, width) => sum + width, 0)
  const rowHeight = ROW_HEIGHT_CLASS[layout.density]
  const stickyTop = height !== undefined

  const announceMove = (next: DataTableLayout, column: DataTableColumn<Row>) => {
    const center = resolveColumns(columns, next).center
    const position = center.indexOf(column) + 1
    if (position) setAnnouncement(fill(labels.columnMoved, { column: column.header, position, count: center.length }))
  }
  const move = (id: string, target: string) => {
    const column = columns.find((c) => c.id === id)
    const next = moveColumn(columns, layout, id, target)
    if (!column || next === layout) return
    setLayout(next)
    announceMove(next, column)
  }
  const step = (column: DataTableColumn<Row>, direction: -1 | 1) => {
    const next = stepColumn(columns, layout, column.id, direction)
    if (next === layout) return
    setLayout(next)
    announceMove(next, column)
  }
  const resize = (column: DataTableColumn<Row>, width: number, done: boolean) => {
    if (!done) {
      setDragWidth({ id: column.id, width })
      return
    }
    setDragWidth(null)
    if (clampWidth(column, width) !== columnWidth(column, layout)) setLayout(resizeColumn(layout, column, width))
  }
  const visibleCount = visibleColumns.length
  const sameLayout = (a: DataTableLayout, b: DataTableLayout) =>
    JSON.stringify([orderedIds(columns, a), a.hidden, a.widths, a.pinned]) ===
    JSON.stringify([orderedIds(columns, b), b.hidden, b.widths, b.pinned])
  const resetColumns = () =>
    setLayout({ ...initialLayout, density: layout.density })

  /* ----- the toolbar: search and filters */
  const filterFields = React.useMemo(
    () => (filterable ? filterFieldsFor({ columns, extraFilterFields }) : []),
    [filterable, columns, extraFilterFields]
  )
  // The columns and density menus, at the end of the toolbar.
  const byId = new Map(columns.map((column) => [column.id, column]))
  const hideableColumns = orderedIds(columns, layout)
    .map((columnId) => byId.get(columnId)!)
    .filter(canHide)
  const layoutMenus =
    hideableColumns.length || densities.length > 1 ? (
      <>
        {hideableColumns.length ? (
          <ColumnsMenu
            labels={labels}
            columns={hideableColumns.map((column) => {
              const visible = !layout.hidden.includes(column.id)
              return { id: column.id, header: column.header, visible, disabled: visible && visibleCount <= 1 }
            })}
            onToggle={(columnId, visible) => setLayout(setColumnHidden(layout, columnId, !visible))}
            onReset={sameLayout(layout, initialLayout) ? undefined : resetColumns}
          />
        ) : null}
        {densities.length > 1 ? (
          <DensityMenu
            densities={densities}
            value={layout.density}
            onChange={(density) => setLayout({ ...layout, density })}
            labels={labels}
          />
        ) : null}
      </>
    ) : null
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
        actions={layoutMenus}
      />
    ) : layoutMenus ? (
      <div className="flex flex-wrap items-center justify-end gap-2">{layoutMenus}</div>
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

  /* ----- the scroll box: a tab stop only when it scrolls, and which edges hide columns */
  const rootRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  const theadRef = React.useRef<HTMLTableSectionElement>(null)
  const getScrollBox = React.useCallback(() => scrollRef.current, [])

  /* ----- virtualisation: only the rows in view, between two spacer rows */
  const virtual = body === "rows" && (virtualize ?? pageRows.length > VIRTUALIZE_AFTER)
  const rowPx = DATA_TABLE_ROW_HEIGHTS[layout.density]
  // Where the first row starts: from the top of the document when the page
  // scrolls, from the top of the box when it does not. Read after every
  // render, because a banner or the toolbar above the rows can change it.
  const [rowsTop, setRowsTop] = React.useState(0)
  const measureRowsTop = React.useCallback(() => {
    const table = tableRef.current
    const head = theadRef.current
    if (!table || !head) return
    const next = stickyTop
      ? head.offsetHeight
      : table.getBoundingClientRect().top + window.scrollY + head.offsetHeight
    setRowsTop((current) => (Math.abs(current - next) < 0.5 ? current : next))
  }, [stickyTop])
  React.useLayoutEffect(() => {
    if (virtual) measureRowsTop()
  })
  // Content above the table can move it without rendering it again.
  React.useEffect(() => {
    if (!virtual || stickyTop) return
    const observer = new ResizeObserver(measureRowsTop)
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [virtual, stickyTop, measureRowsTop])
  const rowWindow = useRowWindow({
    enabled: virtual,
    count: pageRows.length,
    rowHeight: rowPx,
    getScrollElement: stickyTop ? getScrollBox : null,
    rowsTop,
    initialHeight: typeof height === "number" ? height : 1000,
  })
  const shownRows = rowWindow.indexes
    ? rowWindow.indexes.map((index) => ({ row: pageRows[index]!, index }))
    : pageRows.map((row, index) => ({ row, index }))
  // The real size, for screen readers, when not every row is in the DOM: the
  // header row plus every row, or -1 while more can load and the total is unknown.
  const ariaRowCount =
    body !== "rows" || !(virtual || loadsMore)
      ? undefined
      : loadsMore && rowCount !== undefined
        ? rowCount + 1
        : loadsMore && hasMore
          ? -1
          : pageRows.length + 1

  /* ----- cursor and infinite: loading the next batch */
  const infinite = loadsMore && pagination === "infinite"
  const [loadStatus, setLoadStatus] = React.useState<"idle" | "loading" | "error">("idle")
  /** True from `onLoadMore` until its batch arrives, so two calls in one frame cannot both start a load. */
  const inFlight = React.useRef(false)
  // Which rows these are, cheaply: a new batch, or a new first batch after a
  // sort or filter, changes it, while a new array of the same rows does not.
  const rowsKey = `${rows.length}:${rows[0] ? getRowId(rows[0]) : ""}:${rows.length ? getRowId(rows[rows.length - 1]!) : ""}`
  /** With no promise from `onLoadMore`, a load ends when `rows` stops being these. */
  const awaitingRows = React.useRef<string | null>(null)
  const finishLoad = React.useCallback((status: "idle" | "error") => {
    inFlight.current = false
    awaitingRows.current = null
    setLoadStatus(status)
  }, [])
  React.useEffect(() => {
    if (awaitingRows.current !== null && awaitingRows.current !== rowsKey) finishLoad("idle")
  }, [rowsKey, finishLoad])
  const loadMore = () => {
    if (!loadsMore || !onLoadMore || !hasMore || inFlight.current || pending) return
    inFlight.current = true
    setLoadStatus("loading")
    let result: unknown
    try {
      result = onLoadMore()
    } catch {
      finishLoad("error")
      return
    }
    if (typeof result === "object" && result !== null && "then" in result) {
      Promise.resolve(result).then(
        () => finishLoad("idle"),
        () => finishLoad("error")
      )
    } else {
      awaitingRows.current = rowsKey
    }
  }
  const loadMoreRef = React.useRef(loadMore)
  React.useLayoutEffect(() => {
    loadMoreRef.current = loadMore
  })
  // `infinite`: load once the end of the rows is near. The observer is made
  // again after every batch, and reports at once if the end is still in
  // view, so a short batch fills the screen. It loads once per set of rows,
  // so a batch that adds nothing cannot start a loop of requests.
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const autoLoadedAt = React.useRef<string | null>(null)
  const loadAhead = LOAD_AHEAD_ROWS * rowPx
  React.useEffect(() => {
    if (!infinite || !hasMore || loadStatus !== "idle" || pending || body !== "rows") return
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || autoLoadedAt.current === rowsKey) return
        autoLoadedAt.current = rowsKey
        loadMoreRef.current()
      },
      { root: stickyTop ? scrollRef.current : null, rootMargin: `0px 0px ${loadAhead}px 0px` }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [infinite, hasMore, loadStatus, pending, body, rowsKey, stickyTop, loadAhead])
  // A sort, filter or search change starts the list again: a box goes back
  // to its top, and an earlier batch's error no longer applies.
  const queryKey = JSON.stringify([state.sort, state.filters, state.q])
  React.useEffect(() => {
    if (!loadsMore) return
    if (stickyTop && scrollRef.current) scrollRef.current.scrollTop = 0
    if (!inFlight.current) setLoadStatus((status) => (status === "error" ? "idle" : status))
  }, [queryKey, loadsMore, stickyTop])
  const [scrolls, setScrolls] = React.useState(false)
  const [overflow, setOverflow] = React.useState({ start: false, end: false })
  const measureOverflow = React.useCallback(() => {
    const box = scrollRef.current
    if (!box) return
    // scrollLeft runs negative in a right-to-left box, so take its size.
    const scrolled = Math.abs(box.scrollLeft)
    const start = scrolled > 0
    const end = scrolled + box.clientWidth < box.scrollWidth - 1
    setOverflow((current) => (current.start === start && current.end === end ? current : { start, end }))
  }, [])
  React.useEffect(() => {
    const box = scrollRef.current
    if (!box) return
    const measure = () => {
      setScrolls(box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)
      setBoxWidth(box.clientWidth)
      measureOverflow()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    if (box.firstElementChild) observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [measureOverflow])

  // A control that takes focus under a pinned column is scrolled out from
  // under it. The browser's own scroll-into-view does not always honour
  // `scroll-padding`, so this measures once per focus and corrects it.
  const revealFocused = (event: React.FocusEvent<HTMLDivElement>) => {
    const box = scrollRef.current
    const target = event.target as HTMLElement
    if (!box || target === box) return
    // A pinned cell is always in view.
    const cell = target.closest<HTMLElement>("th, td")
    if (!cell || cell.style.insetInlineStart || cell.style.insetInlineEnd) return
    const rtl = getComputedStyle(box).direction === "rtl"
    const bounds = box.getBoundingClientRect()
    const rect = target.getBoundingClientRect()
    const left = bounds.left + (rtl ? endOffset : startOffset)
    const right = bounds.right - (rtl ? startOffset : endOffset)
    // In both directions, a larger scrollLeft shows content further right.
    if (rect.left < left) box.scrollLeft -= left - rect.left
    else if (rect.right > right) box.scrollLeft += rect.right - right
  }

  // Page-scroll mode. The box scrolls sideways, which makes it a scroll
  // container on both axes, so `position: sticky` on the header would stick
  // to the box, which never scrolls up or down. Instead the header is moved
  // down by script as the page scrolls, to sit under AppShell's top bar.
  // One passive listener, at most one update per frame, and one layout read
  // (the box's position) before one write (the header's transform).
  React.useEffect(() => {
    if (stickyTop) return
    const box = scrollRef.current
    const head = theadRef.current
    if (!box || !head) return
    let top = 0
    let headHeight = 0
    let frame = 0
    let shift = 0
    const readSizes = () => {
      // `scroll-margin-top` holds `--app-shell-top-bar-height`, resolved to px.
      top = parseFloat(getComputedStyle(box).scrollMarginTop) || 0
      headHeight = head.offsetHeight
    }
    const apply = () => {
      frame = 0
      const rect = box.getBoundingClientRect()
      const next = Math.max(0, Math.min(top - rect.top, rect.height - headHeight))
      if (next === shift) return
      shift = next
      head.style.transform = next ? `translateY(${next}px)` : ""
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const remeasure = () => {
      readSizes()
      schedule()
    }
    readSizes()
    apply()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", remeasure, { passive: true })
    const observer = new ResizeObserver(remeasure)
    observer.observe(box)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", remeasure)
      observer.disconnect()
      head.style.transform = ""
    }
  }, [stickyTop])

  /* ----- the shared right-click menu, and the shared "⋯" menu */
  const [menuRow, setMenuRow] = React.useState<Row | null>(null)
  const menuActions = menuRow && rowActions ? rowActions(menuRow) : []
  // One `DropdownMenu` for every row. The "⋯" button of the row it last
  // opened for is its trigger, so Radix anchors the menu there and returns
  // focus to it; every other row's button is a plain button that opens it.
  const [actionsRow, setActionsRow] = React.useState<{ id: string; row: Row } | null>(null)
  const [actionsOpen, setActionsOpen] = React.useState(false)
  const dropdownActions = actionsRow && rowActions ? rowActions(actionsRow.row) : []

  /* ----- rows as links: a click anywhere on the row follows its link */
  // Most of the row is covered by the primary cell's stretched link, which
  // the browser handles itself. Pinned cells sit above that link, and a
  // pinned primary cell holds it to its own width, so a click there reaches
  // the row instead, and is passed on to the link.
  const followRow = (event: React.MouseEvent<HTMLTableRowElement>) => {
    const row = event.currentTarget
    const target = event.target as Element
    // A menu rendered in a portal bubbles through React, not the DOM.
    if (event.defaultPrevented || !row.contains(target)) return
    const control = target.closest(ROW_CONTROLS)
    if (control && row.contains(control)) return
    // Selecting text in a cell is not a click on the row.
    const selection = window.getSelection()
    if (selection && !selection.isCollapsed && row.contains(selection.anchorNode)) return
    const link = row.querySelector<HTMLElement>("[data-row-link]")
    if (!link) return
    const newTab = event.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey
    if (link instanceof HTMLAnchorElement && newTab) {
      window.open(link.href, "_blank", "noopener")
      return
    }
    if (event.button === 0) link.click()
  }
  // A middle-click on a pinned cell opens the link rather than starting the browser's autoscroll.
  const stopAutoscroll = (event: React.MouseEvent<HTMLTableRowElement>) => {
    if (event.button !== 1) return
    const control = (event.target as Element).closest(ROW_CONTROLS)
    if (!control || !event.currentTarget.contains(control)) event.preventDefault()
  }

  /* ----- rendering */
  const sortIndex = new Map(state.sort.map((entry, index) => [entry.column, index]))

  const thSurface = "bg-background in-data-[slot=card]:bg-card"
  const fixedHeaderClass = (placement: Placement) =>
    cn("border-border relative h-10 border-b px-3", thSurface, pinnedClass(placement, true))
  const reorderIds = pinnedLayout.center.filter(canReorder).map((column) => column.id)

  const header = (
    // In page-scroll mode the script moves this down as the page scrolls; it
    // stays above the rows, pinned cells included, as it passes over them.
    <thead ref={theadRef} className="relative" style={stickyTop ? undefined : { zIndex: Z_PINNED_HEADER }}>
      <tr className="border-border" aria-rowindex={ariaRowCount !== undefined ? 1 : undefined}>
        {selectable ? (
          <th
            scope="col"
            style={placementStyle(selectPlacement, true, stickyTop)}
            className={cn(fixedHeaderClass(selectPlacement), "text-left")}
          >
            <Checkbox
              aria-label={loadsMore ? labels.selectAllLoaded : labels.selectAll}
              className="align-middle"
              disabled={body !== "rows"}
              checked={allPageSelected ? true : somePageSelected ? "indeterminate" : false}
              onClick={togglePage}
            />
          </th>
        ) : null}
        {visibleColumns.map((column) => {
          const placement = placements.get(column.id)!
          const engineColumn = table.getColumn(column.id)
          const canSort = engineColumn?.getCanSort() ?? false
          const direction = state.sort.find((entry) => entry.column === column.id)?.direction
          const index = sortIndex.get(column.id)
          const side = pinnedSide(layout, column.id)
          const centerIndex = pinnedLayout.center.indexOf(column)
          const [min, max] = widthBounds(column)
          return (
            <HeaderCell
              key={column.id}
              id={column.id}
              header={column.header}
              numeric={NUMERIC_COLUMN_TYPES.has(columnType(column))}
              width={placement.width}
              style={placementStyle(placement, true, stickyTop)}
              className={pinnedClass(placement, true)}
              labels={labels}
              fill={fill}
              // One header carries aria-sort: the column the rows are sorted by first.
              ariaSort={index === 0 ? (direction === "asc" ? "ascending" : "descending") : undefined}
              sort={
                canSort
                  ? {
                      direction,
                      index,
                      multi: state.sort.length > 1,
                      onToggle: (event) => engineColumn?.getToggleSortingHandler()?.(event),
                    }
                  : undefined
              }
              reorderable={reorderIds.includes(column.id)}
              move={
                canReorder(column) && !side
                  ? {
                      left: centerIndex > 0,
                      right: centerIndex < pinnedLayout.center.length - 1,
                      onMove: (direction) => step(column, direction),
                    }
                  : undefined
              }
              pin={
                canPin(column) ? { side, onPin: (next) => setLayout(pinColumn(layout, column.id, next)) } : undefined
              }
              hide={
                canHide(column)
                  ? {
                      canHide: visibleCount > 1,
                      onHide: () => {
                        setLayout(setColumnHidden(layout, column.id, true))
                        // The header and its menu button go with the column, so
                        // focus moves to the "Columns" menu, where it can come back.
                        requestAnimationFrame(() =>
                          rootRef.current
                            ?.querySelector<HTMLElement>('[data-slot="data-table-columns"]')
                            ?.focus()
                        )
                      },
                    }
                  : undefined
              }
              resize={
                canResize(column)
                  ? { min, max, onResize: (width, done) => resize(column, width, done) }
                  : undefined
              }
            />
          )
        })}
        {hasActions ? (
          <th
            scope="col"
            style={placementStyle(actionsPlacement, true, stickyTop)}
            className={fixedHeaderClass(actionsPlacement)}
          >
            <span className="sr-only">{labels.actionsColumn}</span>
          </th>
        ) : null}
        <td
          aria-hidden
          style={stickyTop ? { position: "sticky", top: 0, zIndex: Z_HEADER } : undefined}
          className={cn("border-border border-b p-0", thSurface)}
        />
      </tr>
    </thead>
  )

  const renderRow = (row: EngineRow<Row>, index: number) => {
    const original = row.original
    const name = rowName(original)
    const checked = allMatching ? !allMatching.except.includes(row.id) : row.getIsSelected()
    const actions = rowActions ? rowActions(original) : []
    const href = rowHref?.(original)
    const linked = href !== undefined || Boolean(onRowClick)
    return (
      <tr
        key={row.id}
        data-row-id={row.id}
        data-state={checked ? "selected" : undefined}
        aria-rowindex={ariaRowCount !== undefined ? index + 2 : undefined}
        // A row with no actions keeps the browser's own right-click menu.
        onContextMenu={actions.length ? () => setMenuRow(original) : (event) => event.stopPropagation()}
        onClick={linked ? followRow : undefined}
        onAuxClick={href !== undefined ? followRow : undefined}
        onMouseDown={href !== undefined ? stopAutoscroll : undefined}
        className={cn(
          "group/row border-border hover:bg-muted/50 data-[state=selected]:bg-muted relative transition-colors [&>*]:border-b [&:last-child>*]:border-b-0",
          linked && "cursor-pointer"
        )}
      >
        {selectable ? (
          <td
            style={placementStyle(selectPlacement, false, stickyTop)}
            className={cn("border-border px-3 align-middle", pinnedClass(selectPlacement, false))}
          >
            <Checkbox
              aria-label={fill(labels.selectRow, { name })}
              className="relative z-10 align-middle"
              checked={checked}
              onClick={(event) => toggleRow(row, event)}
            />
          </td>
        ) : null}
        {visibleColumns.map((column) => {
          const placement = placements.get(column.id)!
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
                data-row-link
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
                data-row-link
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
              style={placementStyle(placement, false, stickyTop)}
              className={cn(
                "border-border overflow-hidden px-3 align-middle whitespace-nowrap",
                rowHeight,
                numeric && "text-right tabular-nums",
                !isPrimary && RAISE_CONTROLS,
                pinnedClass(placement, false)
              )}
            >
              {cell}
            </td>
          )
        })}
        {hasActions ? (
          <td
            style={placementStyle(actionsPlacement, false, stickyTop)}
            className={cn("border-border px-2 text-right align-middle", pinnedClass(actionsPlacement, false))}
          >
            {actions.length ? (
              <RowActionsButton
                active={actionsRow?.id === row.id}
                open={actionsOpen}
                label={fill(labels.rowActions, { name })}
                compact={layout.density === "compact"}
                onOpen={() => {
                  setActionsRow({ id: row.id, row: original })
                  setActionsOpen(true)
                }}
              />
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
              <td key={cell} className={cn("border-border px-3", rowHeight)}>
                <Skeleton className="h-4 w-3/4" />
              </td>
            ))}
            <td className="border-border p-0" />
          </tr>
        ))}
      </tbody>
    )
  } else if (body === "rows") {
    const colSpan = widths.length + 1
    // Stand-ins for the rows not rendered, so the scroll height is the real
    // one. A right-click on one keeps the browser's menu.
    const spacer = (px: number, key: string) =>
      px > 0 ? (
        <tr key={key} aria-hidden onContextMenu={(event) => event.stopPropagation()}>
          <td colSpan={colSpan} className="p-0" style={{ height: px }} />
        </tr>
      ) : null
    const rowsEl = (
      // While a change loads, the rows on screen describe the previous state:
      // they fade, and `inert` keeps a click from acting on a row about to go.
      <tbody inert={pending} className={cn("transition-opacity", pending && "opacity-60")}>
        {spacer(rowWindow.before, "before")}
        {shownRows.map(({ row, index }) => renderRow(row, index))}
        {spacer(rowWindow.after, "after")}
        {infinite && loadStatus === "loading" ? (
          // Announced by the status region below, so hidden here.
          <tr aria-hidden onContextMenu={(event) => event.stopPropagation()}>
            <td colSpan={colSpan} className={cn("text-muted-foreground px-3", rowHeight)}>
              <span className="sticky start-3 inline-flex items-center gap-2">
                <Loader2Icon className="size-4 animate-spin" />
                {labels.loadingMore}
              </span>
            </td>
          </tr>
        ) : null}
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

  const tableElement = (
    <table
      ref={tableRef}
      aria-rowcount={ariaRowCount}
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
  )

  /* ----- footer */
  const showFooter =
    paginated && body !== "error" && body !== "skeleton" && (total > 0 || state.page > 1)
  const showLoadFooter = loadsMore && body === "rows"
  const from = pageRows.length ? (page - 1) * state.pageSize + 1 : 0
  const to = pageRows.length ? from + pageRows.length - 1 : 0
  const canPrevious = page > 1
  const canNext =
    pageCount !== undefined ? page < pageCount : pageRows.length >= state.pageSize
  const sizeLabelId = `${id}-page-size`

  const root = (
    <div ref={rootRef} data-slot="data-table" className={cn("flex min-w-0 flex-col gap-3", className)}>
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
              <span>{fill(loadsMore ? labels.loadedSelected : labels.pageSelected, { count: pageRows.length })}</span>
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
          onScroll={measureOverflow}
          onFocus={revealFocused}
          data-overflow-start={overflow.start || undefined}
          data-overflow-end={overflow.end || undefined}
          style={{
            // A control scrolled into view, by Tab or otherwise, stops clear
            // of the pinned columns and the sticky header rather than under them.
            scrollPaddingInlineStart: startOffset,
            scrollPaddingInlineEnd: endOffset,
            ...(stickyTop ? { maxHeight: height, scrollPaddingTop: DATA_TABLE_ROW_HEIGHTS.default } : null),
          }}
          className={cn(
            "group/scroll focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px] focus-visible:ring-inset",
            stickyTop ? "overflow-auto" : cn("overflow-x-auto", STICKY_TOP)
          )}
          {...(scrolls
            ? { role: "region", tabIndex: 0, "aria-label": label, "aria-labelledby": labelledBy }
            : {})}
        >
          {reorderIds.length ? (
            <ReorderContext id={id} items={reorderIds} onMove={move}>
              {tableElement}
            </ReorderContext>
          ) : (
            tableElement
          )}
          {/* `infinite`: the end of the rows, which loads the next batch as it nears the view. */}
          {infinite && hasMore && body === "rows" ? <div ref={sentinelRef} aria-hidden className="h-px" /> : null}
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

      {showLoadFooter ? (
        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
          <span className="tabular-nums">
            {rowCount !== undefined
              ? fill(labels.rowsLoadedOf, { count: rows.length, total: rowCount })
              : fill(labels.rowsLoaded, { count: rows.length })}
          </span>
          {loadStatus === "error" ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-destructive">{labels.loadMoreError}</span>
              <Button size="sm" variant="outline" onClick={loadMore}>
                {labels.retry}
              </Button>
            </div>
          ) : pagination === "cursor" && hasMore ? (
            // `aria-disabled` rather than `disabled` while loading, so focus stays on the button.
            <Button
              size="sm"
              variant="outline"
              aria-disabled={loadStatus === "loading" || pending || undefined}
              onClick={loadMore}
            >
              {loadStatus === "loading" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
              {labels.loadMore}
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Announces the selection count as it changes, and the first load. */}
      <div role="status" className="sr-only">
        {selectedCount ? fill(labels.selected, { count: selectedCount }) : firstLoad ? labels.loading : ""}
      </div>
      {/* Announces where a moved column landed. */}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      {/* Announces a batch loading, and a batch that failed. */}
      {loadsMore ? (
        <div role="status" className="sr-only">
          {loadStatus === "loading" ? labels.loadingMore : loadStatus === "error" ? labels.loadMoreError : ""}
        </div>
      ) : null}

      {hasActions ? (
        <DropdownMenuContent align="end">
          <ActionItems actions={dropdownActions} parts={DROPDOWN_PARTS} />
        </DropdownMenuContent>
      ) : null}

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
  return hasActions ? (
    <DropdownMenu open={actionsOpen} onOpenChange={setActionsOpen}>
      {root}
    </DropdownMenu>
  ) : (
    root
  )
}

export { DataTable }
