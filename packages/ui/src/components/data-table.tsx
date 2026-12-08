"use client"

import * as React from "react"
import Link from "next/link"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  CircleAlertIcon,
  EllipsisIcon,
  InboxIcon,
  Loader2Icon,
  SearchXIcon,
  XIcon,
} from "lucide-react"

import { toast } from "sonner"

import { filterFieldsFor } from "../lib/data-table-config"
import { csvFilename, downloadCsv, toDataTableCsv, type DataTableExportOptions } from "../lib/data-table-csv"
import { refreshPresets, sameView, type DataTableView, type DataTableViewState } from "../lib/data-table-view"
import { todayISO } from "../lib/dates"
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
  columnAggregate,
  columnEditor,
  columnType,
  fillLabel,
  formatAggregate,
  formatCellValue,
  groupKey,
  fromDraft,
  getCellValue,
  isEmptyValue,
  mergeDataTableLabels,
  sameCellValue,
  toDraft,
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
import { CellEditor } from "./data-table-editor"
import { ColumnsMenu, DensityMenu, GroupingMenu, HeaderCell, ReorderContext } from "./data-table-header"
import { ExportMenu, ViewsMenu, errorText } from "./data-table-views"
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

  /**
   * Turns on editing for the columns that allow it (see a column's
   * `editable` and `editor`), and with it the grid keyboard model: the table
   * becomes `role="grid"`, takes one Tab stop, and the arrow keys move
   * between cells, the header row included.
   *
   * The table calls it with the row, the column's `id` and the new value, and
   * shows the new value at once. Save it, then update `rows`; until `rows`
   * changes, the table keeps showing the value. Throw (or reject) to refuse
   * the edit: the cell goes back to its value in `rows`, is marked
   * `aria-invalid`, and shows the error's `message`, which is also announced.
   * The table never saves anything itself.
   */
  onCellEdit?: (row: Row, column: string, value: unknown) => void | Promise<unknown>

  /**
   * Client mode only. The reader can group the rows by a column, from its
   * header menu or the toolbar's "Group by" menu, and by more than one,
   * nested in the order chosen. A group row shows the value, how many rows
   * it holds and each column's `aggregate`, and expands to show its rows. A
   * column's own `groupable` overrides this. Default `false`.
   *
   * Server mode has no grouping: the browser holds one page, so groups and
   * their aggregates would describe that page, not every matching row. A
   * server-mode table ignores `groupable`, and says so in the console in
   * development.
   */
  groupable?: boolean
  /** The column ids the rows group by, outermost first, controlled. Pair it with `onGroupingChange`. */
  grouping?: string[]
  /** The starting grouping when uncontrolled. Default `[]`. */
  defaultGrouping?: string[]
  /** Called with the whole next grouping when the reader groups or ungroups. */
  onGroupingChange?: (grouping: string[]) => void

  /**
   * Client and server mode: a row's children, already in the data, such as
   * the jobs of a deployment. A row with children gets an expand button, and
   * its children show indented under it once it is expanded. Sorting applies
   * at every level; filters and search apply to top-level rows, and a row
   * that matches keeps all its children.
   */
  getSubRows?: (row: Row) => Row[] | undefined
  /**
   * Loads a row's children the first time the reader expands it, as for a
   * server-mode table whose children live on the server. While the promise
   * is pending a loading row shows under the row; if it rejects, an error
   * row with "Try again". The table keeps the children it loaded, so a row
   * expanded again shows them at once, until the filters or search change.
   * Children can have children of their own.
   */
  onExpand?: (row: Row) => Promise<Row[]>
  /**
   * A detail panel under a row once it is expanded, in place of children:
   * anything from a few fields to a chart. It spans every column and is as
   * tall as its content. With it, `getSubRows` and `onExpand` are ignored.
   * Called during render, so it must not call hooks: render a component of
   * your own from it.
   */
  renderExpanded?: (row: Row) => React.ReactNode
  /**
   * Which rows get an expand button. Default: with `getSubRows`, the rows
   * that have children; with `onExpand` or `renderExpanded`, every row (a
   * row whose `onExpand` returns no children loses its button).
   */
  rowCanExpand?: (row: Row) => boolean
  /**
   * The ids of the expanded rows and groups, controlled. Pair it with
   * `onExpandedChange`. A row's id is its `rowId`; a group's is
   * `<column>:<value>`, such as `status:failed`, and a group inside another
   * joins them with `>`: `status:failed>region:eu`.
   */
  expanded?: string[]
  /** The starting expanded ids when uncontrolled. Default `[]`: everything collapsed. */
  defaultExpanded?: string[]
  /** Called with the whole next list of expanded ids when the reader expands or collapses a row or group. */
  onExpandedChange?: (expanded: string[]) => void

  /**
   * Saved views, listed in the toolbar's "Views" menu. Choosing one applies
   * its layout, sort, filters, search and grouping, and goes back to page 1.
   * The menu shows once `views` or `onSaveView` is passed. Store views
   * wherever you like, or spread `useLocalStorageViews(key)` for the browser.
   */
  views?: DataTableView[]
  /**
   * Saves the current view under the name the reader typed in the "Save
   * view" dialog. Turns on "Save view…". Store it, give it an `id`, and pass
   * it back in `views`. May be async: the dialog stays open until it settles,
   * and shows the message if it throws.
   */
  onSaveView?: (name: string, view: DataTableViewState) => unknown
  /** Deletes a saved view by its `id`. Turns on the "Delete view" submenu. A throw shows as a toast. */
  onDeleteView?: (id: string) => unknown
  /**
   * Called with the whole view whenever the layout, sort, filters, search or
   * grouping changes, but not on the first render: to keep the reader's last
   * view between visits, or mark a saved view as changed.
   */
  onViewChange?: (view: DataTableViewState) => void

  /**
   * An "Export" button in the toolbar that downloads a CSV file. Default `false`.
   *
   * - Client mode: the table builds the file from the columns showing, in
   *   display order, and every row that matches the filters and search, in
   *   sort order. Grouped rows are written one per line, without the group
   *   rows; a row's children follow it. Values are written as the cells show
   *   them. A column with `exportable: false` is left out, and a hidden one with
   *   `exportable: true` is written after the columns showing.
   * - Server mode: the browser holds one page, so "Export" calls `onExport`,
   *   and the export turns on only with it.
   *
   * With `selectable`, the button opens a menu with "Export all rows" and
   * "Export N selected". The selected rows are written in the browser, in
   * both modes, except after "Select all N matching" in server mode, which
   * goes to `onExport` with the selection.
   */
  exportable?: boolean
  /**
   * Server mode: builds and delivers the export, for every row that matches
   * `state`, or for `options.selection` when it is set. Build the file with
   * `toDataTableCsv` where the rows are, then download it with `downloadCsv`,
   * or send the browser to a route handler that streams it. May be async:
   * the button shows a spinner until it settles, and a throw shows as a toast.
   */
  onExport?: (state: DataTableState, options: DataTableExportOptions<Row>) => void | Promise<unknown>
  /**
   * The downloaded file's name. Default: the table's `aria-label` in lower
   * case with dashes, and today's date in `timeZone`, such as
   * `deployments-2026-12-05.csv`; `export-2026-12-05.csv` without a label.
   */
  exportFilename?: string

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

/** The grid's keys for the selection and actions columns, beside the columns' own ids. */
const SELECT_COLUMN = "@select"
const ACTIONS_COLUMN = "@actions"

/** What can take focus inside a cell: in grid mode each of these leaves the Tab order. */
const CELL_FOCUSABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex], [contenteditable="true"]'
/** Every control inside a grid cell, so grid mode can take each out of the Tab order. */
const GRID_CONTROLS = `[data-grid-cell] :is(${CELL_FOCUSABLES})`
/** Controls that use the arrow keys themselves: on one of these, the arrows do not move between cells. */
const KEEPS_ARROWS =
  'input, textarea, select, [role=separator], [role=slider], [role=spinbutton], [role=combobox], [contenteditable="true"]'
/** The keys that move between cells, also from a plain control inside one. */
const MOVE_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"])

/** What happened to a cell's last edit, until `rows` holds the saved value. */
type CellEdit = { status: "saving" | "saved"; value: unknown } | { status: "error"; message: string }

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
  if (header && !stickyTop) Object.assign(style, PAGE_SCROLL_HEADER, { zIndex: style.zIndex ?? Z_HEADER })
  return style
}

/**
 * In page-scroll mode each header cell, not the `thead`, is moved down the
 * page, by `HEAD_SHIFT` on the `thead`. WebKit ignores `position` on a table
 * section, so a moved `thead` there paints under the rows; each cell is
 * positioned and stacked above them instead. `translate`, not `transform`,
 * so it adds to the move of a header being dragged sideways.
 */
const HEAD_SHIFT = "--data-table-head-shift"
const PAGE_SCROLL_HEADER: React.CSSProperties = { translate: `0 var(${HEAD_SHIFT}, 0px)` }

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

/* ------------------------------------------------- grouping and expansion */

const warned = new Set<string>()
/** A development warning, once per kind however often the table renders. */
function warnOnce(kind: string, message: string) {
  if (warned.has(kind)) return
  warned.add(kind)
  console.warn(message)
}

/** The rows a row stands for: itself unless it is a group, then every row under it. */
function recordsOf<Row extends object>(row: EngineRow<Row>, into: EngineRow<Row>[] = []): EngineRow<Row>[] {
  if (!row.getIsGrouped()) into.push(row)
  for (const sub of row.subRows) recordsOf(sub, into)
  return into
}

/** How many rows a group holds, counting the rows in its nested groups but not their children. */
function groupSize<Row extends object>(row: EngineRow<Row>): number {
  return row.subRows.reduce((count, sub) => count + (sub.getIsGrouped() ? groupSize(sub) : 1), 0)
}

/**
 * One line of the table's body, in display order: a row (a record or a
 * group), or a line that belongs to the row above it: its detail panel
 * (`renderExpanded`), or the loading or error line while `onExpand` loads
 * its children. Grid navigation, virtualisation and `data-row-index` all
 * count lines.
 */
type Line<Row extends object> = {
  kind: "row" | "detail" | "loading" | "error"
  /** The row's id, or for the other kinds the row's id and the kind. */
  id: string
  row: EngineRow<Row>
}

/** A detail panel's height before it is measured, in px. */
const DETAIL_ESTIMATE = 160
/** How far each level of a tree is indented, in px. */
const TREE_INDENT = 20
/** The grid's key for the one cell of a line that spans the table: a detail panel, or a loading or error line. */
const WIDE_COLUMN = "@wide"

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
 *
 * `onCellEdit` turns on editing for the columns marked `editable` (or given an
 * `editor`), and the table becomes an ARIA grid with one Tab stop: the arrow
 * keys move between cells, Enter or F2 edits, Escape cancels and Tab saves and
 * moves on. The table shows the new value at once and never saves it: save it,
 * update `rows`, and throw to refuse. Here `updateDeployment` stands for the
 * app's own Server Action, which returns `{ error }` because Next.js hides a
 * thrown error's message in production:
 *
 * ```tsx
 * const columns: DataTableColumn<Deployment>[] = [
 *   { id: "name", header: "Name", editable: true },
 *   { id: "size", header: "Size (MB)", type: "number", editable: true },
 * ]
 *
 * <DataTable
 *   mode="client"
 *   aria-label="Deployments"
 *   columns={columns}
 *   rows={rows}
 *   rowId="id"
 *   onCellEdit={async (row, column, value) => {
 *     const { error } = await updateDeployment(row.id, column, value)
 *     if (error) throw new Error(error)
 *     setRows((current) => current.map((r) => (r.id === row.id ? { ...r, [column]: value } : r)))
 *   }}
 * />
 * ```
 *
 * In client mode, `groupable` lets the reader group the rows by a column, and
 * a column's `aggregate` shows on each group row. Expanding rows works in
 * both modes: `getSubRows` for children in the data, `onExpand` to load them
 * (here `findSteps` stands for the app's own Server Action), or
 * `renderExpanded` for a detail panel:
 *
 * ```tsx
 * const columns: DataTableColumn<Deployment>[] = [
 *   { id: "name", header: "Name" },
 *   { id: "status", header: "Status", type: "status", options: statusOptions },
 *   { id: "size", header: "Size (MB)", type: "number", aggregate: "average" },
 * ]
 *
 * <DataTable mode="client" aria-label="Deployments" columns={columns} rows={rows} rowId="id" groupable defaultGrouping={["status"]} />
 *
 * <DataTable mode="server" aria-label="Deployments" columns={columns} rows={rows} rowCount={total} rowId="id" onExpand={(row) => findSteps(row.id)} {...url} />
 * ```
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
    onCellEdit,
    getSubRows,
    onExpand,
    renderExpanded,
    rowCanExpand,
    views,
    onSaveView,
    onDeleteView,
    exportable = false,
    onExport,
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

  /* ----- grouping: client mode only */
  const canGroup = (column: DataTableColumn<Row>) => !server && (column.groupable ?? props.groupable ?? false)
  const [ownGrouping, setOwnGrouping] = React.useState<string[]>(() => props.defaultGrouping ?? [])
  const groupingInput = props.grouping ?? ownGrouping
  const grouping = React.useMemo(
    () => (server ? [] : groupingInput.filter((columnId) => columns.some((column) => column.id === columnId))),
    [server, groupingInput, columns]
  )
  const grouped = grouping.length > 0
  const setGrouping = (next: string[]) => {
    if (!props.grouping) setOwnGrouping(next)
    props.onGroupingChange?.(next)
    // A grouping counts groups per page, so the page the reader was on may no longer exist.
    if (state.page !== 1) update({ page: 1 })
  }
  const outerGroup = grouping[0]
  if (process.env.NODE_ENV !== "production" && server && (props.groupable || props.grouping?.length)) {
    warnOnce(
      "groupable",
      "DataTable: grouping works in client mode only, so this server-mode table ignores `groupable` and `grouping`."
    )
  }
  // How many groups the rows fall into at the outer level: what a page counts while grouped.
  const groupCount = React.useMemo(() => {
    const column = columns.find((c) => c.id === outerGroup)
    if (!column) return 0
    return new Set(matching.map((row) => groupKey(column, row, timeZone))).size
  }, [columns, outerGroup, matching, timeZone])

  /* ----- expansion: controlled, or the table's own */
  const detail = Boolean(renderExpanded)
  if (process.env.NODE_ENV !== "production" && detail && (getSubRows || onExpand)) {
    warnOnce(
      "renderExpanded",
      "DataTable: with `renderExpanded`, an expanded row shows its detail panel, so `getSubRows` and `onExpand` are ignored."
    )
  }
  const [ownExpanded, setOwnExpanded] = React.useState<string[]>(() => props.defaultExpanded ?? [])
  const expanded = props.expanded ?? ownExpanded
  const { onExpandedChange } = props
  const setExpanded = (next: string[]) => {
    if (!props.expanded) setOwnExpanded(next)
    onExpandedChange?.(next)
  }
  /** `onExpand`: the children each row loaded, by row id. */
  const [loadedChildren, setLoadedChildren] = React.useState<Record<string, Row[]>>({})
  /** `onExpand`: the rows whose children are loading, or failed to. */
  const [childStatus, setChildStatus] = React.useState<Record<string, "loading" | "error">>({})
  /** What the polite live region last said about loading a row's children. */
  const [childAnnouncement, setChildAnnouncement] = React.useState("")
  const lazyChildren = Boolean(onExpand) && !detail
  const subRowsOf = React.useMemo(() => {
    if (detail || (!getSubRows && !onExpand)) return undefined
    return (row: Row) => {
      const own = getSubRows?.(row)
      return own?.length ? own : loadedChildren[getRowId(row)]
    }
  }, [detail, getSubRows, onExpand, loadedChildren, getRowId])
  // A new array once children load, so the engine builds its rows again
  // (it rebuilds them only when the data changes).
  const engineData = React.useMemo(
    () => (lazyChildren && Object.keys(loadedChildren).length ? matching.slice() : matching),
    [matching, lazyChildren, loadedChildren]
  )
  const canExpandRow = React.useCallback(
    (row: Row, hasChildren: boolean) => {
      // A row whose children loaded and turned out to be none has nothing to show.
      if (lazyChildren && !hasChildren && loadedChildren[getRowId(row)]?.length === 0) return false
      if (rowCanExpand) return rowCanExpand(row)
      return detail || lazyChildren || hasChildren
    },
    [lazyChildren, loadedChildren, getRowId, rowCanExpand, detail]
  )

  const total = server ? (rowCount ?? rows.length) : grouped ? groupCount : matching.length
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
    // Children loaded under the old query may not match the new one.
    if (Object.keys(loadedChildren).length) setLoadedChildren({})
    if (Object.keys(childStatus).length) setChildStatus({})
  }

  const table = useDataTableEngine<Row>({
    columns,
    data: engineData,
    getSubRows: subRowsOf,
    getRowCanExpand: canExpandRow,
    grouping,
    groupable: !server && columns.some(canGroup),
    expanded,
    onExpandedChange: setExpanded,
    timeZone,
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
  /** Every row the table holds, children and loaded children included, but no group rows. */
  const coreRows = table.getCoreRowModel().flatRows

  // Server mode: every row seen, so a selection across pages can hand the app its rows.
  const seen = React.useRef(new Map<string, Row>())
  React.useEffect(() => {
    if (!server) return
    for (const row of coreRows) seen.current.set(row.id, row.original)
  }, [server, coreRows])

  const lookup = React.useMemo(() => {
    const map = new Map<string, Row>()
    for (const row of coreRows) map.set(row.id, row.original)
    return map
  }, [coreRows])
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

  const isChecked = (row: EngineRow<Row>) =>
    allMatching ? !allMatching.except.includes(row.id) : rowSelection[row.id] === true
  // The rows "select all" ticks: every row on the page, those inside groups
  // and under parents included, collapsed or not. Never a group row.
  const pageRecords = React.useMemo(
    () => pageRows.filter((row) => row.depth === 0).flatMap((row) => recordsOf(row)),
    [pageRows]
  )
  // `onExpand`: an expanded row loads its children the first time it shows,
  // whether the reader opened it or it started open through `expanded`.
  React.useEffect(() => {
    if (!lazyChildren) return
    for (const row of pageRows) {
      if (
        row.getIsExpanded() &&
        !row.getIsGrouped() &&
        row.getCanExpand() &&
        row.subRows.length === 0 &&
        !(row.id in loadedChildren) &&
        childStatus[row.id] === undefined
      ) {
        void loadChildren(row)
      }
    }
  })

  /** The top-level rows or groups on the page: what the footer counts. */
  const topCount = React.useMemo(() => pageRows.filter((row) => row.depth === 0).length, [pageRows])
  // Every line of the body, in display order: each row, and under an
  // expanded one its detail panel or the line saying its children are loading.
  const lines = React.useMemo(() => {
    const out: Line<Row>[] = []
    for (const row of pageRows) {
      out.push({ kind: "row", id: row.id, row })
      if (!row.getIsExpanded() || row.getIsGrouped()) continue
      if (detail) {
        out.push({ kind: "detail", id: `${row.id}\n@detail`, row })
        continue
      }
      const status = childStatus[row.id]
      if (status && row.subRows.length === 0) out.push({ kind: status, id: `${row.id}\n@${status}`, row })
    }
    return out
    // `expanded` decides what `getIsExpanded` says.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageRows, detail, childStatus, expanded])
  /** The record or group on a line, or `undefined` for a line that is not a row. */
  const rowAt = (index: number) => {
    const line = lines[index]
    return line?.kind === "row" ? line.row : undefined
  }
  /** The record on a line: not a group, and not a line that is not a row. */
  const recordAt = (index: number) => {
    const row = rowAt(index)
    return row && !row.getIsGrouped() ? row : undefined
  }
  /** A line with one cell across the table: a detail panel, or a loading or error line. */
  const isWide = (index: number) => index >= 0 && lines[index] !== undefined && lines[index]!.kind !== "row"

  const pageSelectedCount = pageRecords.filter(isChecked).length
  const allPageSelected = pageRecords.length > 0 && pageSelectedCount === pageRecords.length
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected
  /** Every matching row the table can select, children included: what "Select all N matching" offers. */
  const recordTotal = server ? total : coreRows.length

  /** Ticks or unticks these rows, leaving the rest of the selection as it is. */
  const setRecords = (records: EngineRow<Row>[], checked: boolean) => {
    setAllMatching(null)
    setRowSelection((current) => {
      const next = { ...current }
      for (const row of records) {
        if (checked) next[row.id] = true
        else delete next[row.id]
      }
      return next
    })
  }

  const toggleRow = (row: EngineRow<Row>, event: React.MouseEvent) => {
    if (row.getIsGrouped()) {
      // A group's checkbox stands for every row in it.
      const records = recordsOf(row)
      setRecords(records, !records.every(isChecked))
      return
    }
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
    if (allMatching) clearSelection()
    else setRecords(pageRecords, !allPageSelected)
  }
  const selectAllMatching = () => {
    if (server) {
      setRowSelection({})
      setAllMatching({ except: [] })
    } else {
      setRowSelection(Object.fromEntries(coreRows.map((row) => [row.id, true as const])))
    }
  }

  /* ----- expanding a row or group */
  const loadChildren = async (row: EngineRow<Row>) => {
    if (!onExpand) return
    const name = rowNameOf(row)
    setChildStatus((current) => ({ ...current, [row.id]: "loading" }))
    setChildAnnouncement(labels.loadingChildren)
    try {
      const children = await onExpand(row.original)
      setLoadedChildren((current) => ({ ...current, [row.id]: children }))
      setChildStatus((current) => {
        const next = { ...current }
        delete next[row.id]
        return next
      })
      setChildAnnouncement("")
    } catch {
      setChildStatus((current) => ({ ...current, [row.id]: "error" }))
      setChildAnnouncement(fill(labels.childrenError, { name }))
    }
  }
  /** Expands a collapsed row or group, or collapses an expanded one. A row with `onExpand` loads its children the first time. */
  const toggleExpanded = (row: EngineRow<Row>, open = !row.getIsExpanded()) => {
    if (open === row.getIsExpanded() || (open && !row.getCanExpand())) return
    row.toggleExpanded(open)
  }

  /* ----- columns and layout */
  // The column a row is named by, in checkbox and menu labels, whether or not it shows.
  const namedBy = columns.find((column) => column.primary) ?? columns[0]
  const rowName = (row: Row) =>
    (namedBy && formatCellValue(namedBy, getCellValue(namedBy, row), context)) || getRowId(row)
  /** A group's column and value, as its expand button and checkbox name it: "Status: Failed". */
  const groupNameOf = (row: EngineRow<Row>) => {
    const column = columns.find((c) => c.id === row.groupingColumnId)
    if (!column) return row.id
    const value = formatCellValue(column, getCellValue(column, row.original), context)
    return fill(labels.groupName, { column: column.header, value: value || labels.notSet })
  }
  const rowNameOf = (row: EngineRow<Row>) => (row.getIsGrouped() ? groupNameOf(row) : rowName(row.original))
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
  // Grouped, or with rows that expand: the first column showing carries the
  // expand buttons, a group's name and each level's indent.
  const tree = grouped || detail || Boolean(getSubRows) || Boolean(onExpand)
  const treeColumn = tree ? visibleColumns[0] : undefined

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
  const groupableColumns = orderedIds(columns, layout)
    .map((columnId) => byId.get(columnId)!)
    .filter(canGroup)
  /* ----- views */
  const viewState = React.useMemo<DataTableViewState>(
    () => ({ layout, sort: state.sort, filters: state.filters, q: state.q, grouping }),
    [layout, state.sort, state.filters, state.q, grouping]
  )
  // `onViewChange` fires after a change, not on the first render.
  const viewJson = JSON.stringify(viewState)
  const reportedView = React.useRef(viewJson)
  const { onViewChange } = props
  React.useEffect(() => {
    if (reportedView.current === viewJson) return
    reportedView.current = viewJson
    onViewChange?.(viewState)
  }, [viewJson, viewState, onViewChange])
  const activeView = views?.find((view) => sameView(view, viewState, columns))
  const applyView = (viewId: string) => {
    const view = views?.find((other) => other.id === viewId)
    if (!view) return
    const known = new Set(columns.map((column) => column.id))
    setLayout(completeLayout(view.layout))
    if (!server) {
      const nextGrouping = (view.grouping ?? []).filter((columnId) => known.has(columnId))
      if (!props.grouping) setOwnGrouping(nextGrouping)
      props.onGroupingChange?.(nextGrouping)
    }
    update({
      sort: view.sort.filter((entry) => known.has(entry.column)),
      // A preset such as "Last 30 days" means the last 30 days from today, not from the day the view was saved.
      filters: refreshPresets(view.filters, filterFieldsFor({ columns, extraFilterFields }), timeZone),
      q: view.q ?? "",
      page: 1,
    })
    setAnnouncement(fill(labels.viewApplied, { name: view.name }))
  }
  const saveView = onSaveView
    ? async (name: string) => {
        await onSaveView(name, viewState)
        setAnnouncement(fill(labels.viewSaved, { name }))
      }
    : undefined
  const deleteView = onDeleteView
    ? async (viewId: string) => {
        const name = views?.find((view) => view.id === viewId)?.name ?? viewId
        try {
          await onDeleteView(viewId)
          setAnnouncement(fill(labels.viewDeleted, { name }))
        } catch (thrown) {
          const message = fill(labels.deleteViewFailed, {
            name,
            message: errorText(thrown, labels.saveViewFailedFallback),
          })
          toast.error(message)
        }
      }
    : undefined
  const viewsMenu =
    views !== undefined || saveView ? (
      <ViewsMenu
        views={views ?? []}
        activeId={activeView?.id}
        onApply={applyView}
        onSave={saveView}
        onDelete={deleteView}
        labels={labels}
        fill={fill}
      />
    ) : null

  /* ----- export */
  const canExport = exportable && (!server || Boolean(onExport))
  if (process.env.NODE_ENV !== "production" && exportable && server && !onExport) {
    warnOnce(
      "exportable",
      "DataTable: a server-mode table holds one page, so `exportable` needs `onExport` to export the matching rows."
    )
  }
  const [exporting, setExporting] = React.useState(false)
  /** The rows an export writes, in display order: no group rows, and each row's children after it. */
  const exportRecords = () => {
    const out: EngineRow<Row>[] = []
    const walk = (rowsToWalk: EngineRow<Row>[]) => {
      for (const row of rowsToWalk) {
        if (!row.getIsGrouped()) out.push(row)
        walk(row.subRows as EngineRow<Row>[])
      }
    }
    walk(table.getSortedRowModel().rows as EngineRow<Row>[])
    return out
  }
  const runExport = async (selected: boolean) => {
    if (exporting) return
    // The columns showing, in display order, as the layout has them (not as a narrow screen
    // unpins them), then any hidden column marked `exportable: true`.
    const showing = [...pinnedLayout.start, ...pinnedLayout.center, ...pinnedLayout.end]
    const hiddenButExported = orderedIds(columns, layout)
      .map((columnId) => byId.get(columnId)!)
      .filter((column) => column.exportable === true && !showing.includes(column))
    const columnIds = [...showing, ...hiddenButExported]
      .filter((column) => column.exportable !== false)
      .map((column) => column.id)
    const filename = props.exportFilename ?? csvFilename(props["aria-label"], todayISO({ timeZone }))
    if (server && (!selected || allMatching)) {
      if (!onExport) return
      setExporting(true)
      try {
        await onExport(state, {
          columns: columnIds,
          filename,
          selection: selected && selection.all ? selection : undefined,
        })
      } catch (thrown) {
        const message = fill(labels.exportFailed, { message: errorText(thrown, labels.exportFailedFallback) })
        toast.error(message)
      } finally {
        setExporting(false)
      }
      return
    }
    const records = selected
      ? server
        ? selection.all
          ? []
          : selection.rows
        : exportRecords()
            .filter(isChecked)
            .map((row) => row.original)
      : exportRecords().map((row) => row.original)
    downloadCsv(toDataTableCsv(records, columns, { columnIds, locale, timeZone, labels }), filename)
    setAnnouncement(fill(labels.exportDone, { count: records.length }))
  }
  const exportMenu = canExport ? (
    <ExportMenu
      selectable={selectable}
      selectedCount={selectedCount}
      pending={exporting}
      onExport={runExport}
      labels={labels}
      fill={fill}
    />
  ) : null

  const layoutMenus =
    viewsMenu || exportMenu || groupableColumns.length || hideableColumns.length || densities.length > 1 ? (
      <>
        {viewsMenu}
        {groupableColumns.length ? (
          <GroupingMenu
            columns={groupableColumns.map((column) => ({ id: column.id, header: column.header }))}
            grouping={grouping}
            onChange={setGrouping}
            labels={labels}
            fill={fill}
          />
        ) : null}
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
        {exportMenu}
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
      : lines.length === 0
        ? "empty"
        : "rows"

  /* ----- editing and the grid: state */
  // Editing turns on with `onCellEdit` and a column that allows it, and the
  // grid keyboard model comes with it. A read-only table stays a plain table,
  // which is easier to read with a screen reader.
  const editorFor = (column: DataTableColumn<Row>) => (onCellEdit ? columnEditor(column) : undefined)
  const grid = Boolean(onCellEdit) && columns.some((column) => columnEditor(column) !== undefined)
  /** The grid's columns, in display order: the selection column, the columns showing, the actions column. */
  const gridColumns = [
    ...(selectable ? [SELECT_COLUMN] : []),
    ...visibleColumns.map((column) => column.id),
    ...(hasActions ? [ACTIONS_COLUMN] : []),
  ]
  const indexById = React.useMemo(() => new Map(lines.map((line, index) => [line.id, index])), [lines])

  /**
   * The grid's one Tab stop. `row` is a row's id, or `null` for the header
   * row; the indexes are where it was, for when its row or column goes.
   */
  type GridCell = { row: string | null; rowIndex: number; col: string; colIndex: number }
  const [active, setActive] = React.useState<GridCell | null>(null)
  /** `colIndex`: for the wide cell, the column to go back to on leaving it. */
  const cellAt = (rowIndex: number, col: string, colIndex = gridColumns.indexOf(col)): GridCell => ({
    row: rowIndex < 0 ? null : (lines[rowIndex]?.id ?? null),
    rowIndex,
    col,
    colIndex,
  })
  /** Where the Tab stop is now: a row index (`-1` for the header) and a column key. */
  const current: { rowIndex: number; col: string } | null = (() => {
    if (!grid) return null
    if (!active) {
      // The first cell of the first row, past the selection column; the header when there are no rows.
      return { rowIndex: lines.length ? 0 : -1, col: gridColumns[selectable && gridColumns.length > 1 ? 1 : 0]! }
    }
    // A row filtered away, or a column hidden, leaves the Tab stop nearest where it was.
    const rowIndex =
      active.row === null ? -1 : (indexById.get(active.row) ?? Math.min(active.rowIndex, lines.length - 1))
    if (isWide(rowIndex)) return { rowIndex, col: WIDE_COLUMN }
    const col = gridColumns.includes(active.col)
      ? active.col
      : gridColumns[Math.max(0, Math.min(active.colIndex, gridColumns.length - 1))]!
    return { rowIndex, col }
  })()

  /** A cell, or a row's first control (`col: null`), to focus once it has rendered. */
  const [focusRequest, setFocusRequest] = React.useState<{ rowIndex: number; col: string | null } | null>(null)
  const focusCell = (rowIndex: number, col: string | null, colIndex?: number) => {
    // A wide line has one cell; any other line has none of that name.
    if (col !== null && isWide(rowIndex)) {
      colIndex ??= col === WIDE_COLUMN ? active?.colIndex : gridColumns.indexOf(col)
      col = WIDE_COLUMN
    } else if (col === WIDE_COLUMN) {
      col = gridColumns[Math.max(0, Math.min(colIndex ?? active?.colIndex ?? 0, gridColumns.length - 1))] ?? null
    }
    if (grid && col !== null) setActive(cellAt(rowIndex, col, colIndex))
    setFocusRequest({ rowIndex, col })
  }
  /** The row holding focus. It stays rendered while virtualised, so scrolling it away cannot drop focus. */
  const [focusRow, setFocusRow] = React.useState<number | null>(null)
  /** The grid cell holding focus, as `rowIndex:col`, for the error tooltip. */
  const [focusedCell, setFocusedCell] = React.useState<string | null>(null)
  /** What last took focus inside the table, so focus can come back when it is unmounted. */
  const lastFocus = React.useRef<{ el: HTMLElement; rowIndex: number | null; col: string | null } | null>(null)
  /** `cursor` and `infinite`: how many rows there were when the last batch started loading. */
  const loadFrom = React.useRef<number | null>(null)

  /* ----- editing: the cell being edited, and the edits saving or refused */
  const [editing, setEditing] = React.useState<{ id: number; row: string; col: string; draft: unknown } | null>(null)
  /** The edit still open, by `id`: cleared the moment it ends, so a click and the focus it moves cannot end it twice. */
  const openEdit = React.useRef<number | null>(null)
  const editCount = React.useRef(0)
  const [edits, setEdits] = React.useState<Record<string, CellEdit>>({})
  /** Each cell's latest save, so an earlier one that settles late cannot overwrite it. */
  const editRuns = React.useRef(new Map<string, number>())
  /** The last refused edit, announced at once. */
  const [editAnnouncement, setEditAnnouncement] = React.useState("")
  /** The refused cell whose error tooltip the pointer opened. */
  const [hoveredError, setHoveredError] = React.useState<string | null>(null)
  const cellKey = (rowKey: string, col: string) => `${rowKey}\n${col}`
  // Once `rows` changes it holds what was saved, so saved values stop standing in for it.
  const [editedRows, setEditedRows] = React.useState(rows)
  if (editedRows !== rows) {
    setEditedRows(rows)
    if (Object.values(edits).some((edit) => edit.status === "saved")) {
      setEdits((current) => Object.fromEntries(Object.entries(current).filter(([, edit]) => edit.status !== "saved")))
    }
  }
  /** A cell's value as shown: an edit saving or saved, otherwise the row's. */
  const cellValue = (row: EngineRow<Row>, column: DataTableColumn<Row>) => {
    const edit = edits[cellKey(row.id, column.id)]
    return edit && edit.status !== "error" ? edit.value : getCellValue(column, row.original)
  }

  /* ----- the scroll box: a tab stop only when it scrolls, and which edges hide columns */
  const rootRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  const theadRef = React.useRef<HTMLTableSectionElement>(null)
  const getScrollBox = React.useCallback(() => scrollRef.current, [])

  /* ----- virtualisation: only the rows in view, between two spacer rows */
  const virtual = body === "rows" && (virtualize ?? lines.length > VIRTUALIZE_AFTER)
  const rowPx = DATA_TABLE_ROW_HEIGHTS[layout.density]
  // Where the first row starts: from the top of the document when the page
  // scrolls, from the top of the box when it does not. Read after every
  // render, because a banner or the toolbar above the rows can change it.
  const [rowsTop, setRowsTop] = React.useState(0)
  /** How much of the top of the view the header covers, and in page-scroll mode `AppShell`'s top bar too. */
  const [coveredTop, setCoveredTop] = React.useState(DATA_TABLE_ROW_HEIGHTS.default)
  const measureRowsTop = React.useCallback(() => {
    const table = tableRef.current
    const head = theadRef.current
    const box = scrollRef.current
    if (!table || !head || !box) return
    const next = stickyTop
      ? head.offsetHeight
      : table.getBoundingClientRect().top + window.scrollY + head.offsetHeight
    setRowsTop((current) => (Math.abs(current - next) < 0.5 ? current : next))
    // `scroll-margin-top` holds `--app-shell-top-bar-height` in page-scroll mode.
    const covered = head.offsetHeight + (stickyTop ? 0 : parseFloat(getComputedStyle(box).scrollMarginTop) || 0)
    setCoveredTop((current) => (Math.abs(current - covered) < 0.5 ? current : covered))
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
  // Detail panels are as tall as their content, so they alone are measured.
  const lineSize = React.useCallback(
    (index: number) => (lines[index]?.kind === "detail" ? DETAIL_ESTIMATE : undefined),
    [lines]
  )
  const lineKey = React.useCallback((index: number) => lines[index]?.id ?? String(index), [lines])
  const rowWindow = useRowWindow({
    enabled: virtual,
    count: lines.length,
    rowHeight: rowPx,
    measuredSize: lineSize,
    getKey: lineKey,
    getScrollElement: stickyTop ? getScrollBox : null,
    rowsTop,
    initialHeight: typeof height === "number" ? height : 1000,
    // The row holding focus, the grid's Tab stop and a row about to take
    // focus stay rendered wherever the reader scrolls.
    keep: [focusRow, current?.rowIndex, focusRequest?.rowIndex].filter(
      (index): index is number => typeof index === "number" && index >= 0
    ),
    scrollPaddingStart: coveredTop,
    // Clear of the floating bulk-action bar.
    scrollPaddingEnd: selectable ? 64 : 0,
  })
  const shownRows = rowWindow.indexes
    ? rowWindow.indexes.map((index, at) => ({ line: lines[index]!, index, gap: rowWindow.gaps[at]! }))
    : lines.map((line, index) => ({ line, index, gap: 0 }))
  // The real size, for screen readers, when not every row is in the DOM: the
  // header row plus every row, or -1 while more can load and the total is unknown.
  const ariaRowCount =
    body !== "rows" || !(virtual || loadsMore)
      ? undefined
      : loadsMore && rowCount !== undefined
        ? rowCount + 1
        : loadsMore && hasMore
          ? -1
          : lines.length + 1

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
    loadFrom.current = rows.length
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
  // (the box's position) before one write (the header cells' shift).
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
      if (next) head.style.setProperty(HEAD_SHIFT, `${next}px`)
      else head.style.removeProperty(HEAD_SHIFT)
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
      head.style.removeProperty(HEAD_SHIFT)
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

  /* ----- editing: saving, starting and ending an edit */
  const openActions = (row: EngineRow<Row>) => {
    setActionsRow({ id: row.id, row: row.original })
    setActionsOpen(true)
  }

  /** Shows `value` at once and hands it to `onCellEdit`; if that throws, the cell reverts and shows why. */
  const saveCell = async (row: EngineRow<Row>, column: DataTableColumn<Row>, value: unknown) => {
    if (!onCellEdit) return
    const key = cellKey(row.id, column.id)
    const run = (editRuns.current.get(key) ?? 0) + 1
    editRuns.current.set(key, run)
    setEdits((current) => ({ ...current, [key]: { status: "saving", value } }))
    try {
      await onCellEdit(row.original, column.id, value)
      if (editRuns.current.get(key) === run) {
        setEdits((current) => ({ ...current, [key]: { status: "saved", value } }))
      }
    } catch (error) {
      if (editRuns.current.get(key) !== run) return
      const message =
        (error instanceof Error ? error.message : typeof error === "string" ? error : "") || labels.editFailedFallback
      setEdits((current) => ({ ...current, [key]: { status: "error", message } }))
      setEditAnnouncement(fill(labels.editFailed, { column: column.header, name: rowName(row.original), message }))
    }
  }

  /** Enter, F2 or a double-click: edit the cell. A `checkbox` cell toggles and saves at once instead. */
  const startEdit = (rowIndex: number, column: DataTableColumn<Row>) => {
    const row = recordAt(rowIndex)
    const editor = editorFor(column)
    if (!row || !editor) return
    const value = cellValue(row, column)
    if (editor === "checkbox") {
      void saveCell(row, column, !value)
      return
    }
    setActive(cellAt(rowIndex, column.id))
    const editId = ++editCount.current
    openEdit.current = editId
    setEditing({
      id: editId,
      row: row.id,
      col: column.id,
      draft: typeof editor === "function" ? value : toDraft(editor, column, value, timeZone),
    })
  }

  /** The next editable cell after this one, row by row; this one at the end. */
  const nextEditable = (rowIndex: number, col: string, step: 1 | -1) => {
    const ids = visibleColumns.filter((column) => editorFor(column)).map((column) => column.id)
    let r = rowIndex
    let c = ids.indexOf(col) + step
    while (r >= 0 && r < lines.length) {
      // Group rows, detail panels and loading lines have nothing to edit.
      if (c >= 0 && c < ids.length && recordAt(r)) return { rowIndex: r, col: ids[c]! }
      if (c >= 0 && c < ids.length && !recordAt(r)) {
        r += step
        c = step > 0 ? 0 : ids.length - 1
        continue
      }
      r += step
      c = step > 0 ? 0 : ids.length - 1
    }
    return { rowIndex, col }
  }

  /**
   * Ends the edit. With `save`, hands `value` (or the draft) to `onCellEdit`
   * when it changed. Then focuses the cell, or with `move` the next or
   * previous editable cell; `focus: false` leaves focus where a click put it.
   */
  const endEdit = (options: { save: boolean; value?: { current: unknown }; move?: 1 | -1; focus?: boolean }) => {
    if (!editing || openEdit.current !== editing.id) return
    openEdit.current = null
    const rowIndex = indexById.get(editing.row)
    const column = columns.find((c) => c.id === editing.col)
    setEditing(null)
    if (rowIndex === undefined || !column) return
    const row = recordAt(rowIndex)
    if (!row) return
    const editor = editorFor(column)
    if (options.save && editor && editor !== "checkbox") {
      const original = cellValue(row, column)
      const raw = options.value ? options.value.current : editing.draft
      const next = typeof editor === "function" ? raw : fromDraft(editor, column, raw, original, timeZone)
      if (!sameCellValue(next, original)) void saveCell(row, column, next)
    }
    if (options.focus === false) return
    const target = options.move ? nextEditable(rowIndex, column.id, options.move) : { rowIndex, col: column.id }
    focusCell(target.rowIndex, target.col)
  }
  const endEditRef = React.useRef(endEdit)
  React.useLayoutEffect(() => {
    endEditRef.current = endEdit
  })
  // A press anywhere outside the cell and its popover ends the edit, saving the draft.
  const isEditing = editing !== null
  React.useEffect(() => {
    if (!isEditing) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element
      const cell = tableRef.current?.querySelector("[data-editing]")
      if (cell?.contains(target)) return
      if (target.closest("[data-radix-popper-content-wrapper], [role=listbox], [role=dialog]")) return
      endEditRef.current({ save: true, focus: false })
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [isEditing])

  /* ----- the grid keyboard model */
  /** F2 on a cell with controls: focus its first one. Tab then moves among them and Escape returns. */
  const enterCell = (cell: HTMLElement) => {
    cell.querySelector<HTMLElement>(CELL_FOCUSABLES)?.focus()
  }
  /** A click as the keyboard gives it, keeping Shift for a range of rows or a second sort column. */
  const press = (element: Element | null, shiftKey = false) => {
    element?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey }))
  }

  /** Enter, Space or F2 on a cell that is not being edited. */
  const activateCell = (event: React.KeyboardEvent, cell: HTMLElement, rowIndex: number, col: string) => {
    const { key, shiftKey } = event
    const checkbox = cell.querySelector("[role=checkbox]")
    if (rowIndex < 0) {
      // A header: Enter and Space sort (Shift adds the column to the sort), or tick every row.
      if (key === "F2") enterCell(cell)
      else if (col === SELECT_COLUMN) press(checkbox)
      else press(cell.querySelector("[data-grid-sort]"), shiftKey)
      return
    }
    if (col === WIDE_COLUMN) {
      // A detail panel's controls are reached with F2 or Enter; a failed load's "Try again" is pressed.
      const retry = cell.querySelector<HTMLElement>("[data-grid-retry]")
      if (retry && key !== "F2") retry.click()
      else enterCell(cell)
      return
    }
    const row = rowAt(rowIndex)
    if (!row) return
    if (row.getIsGrouped()) {
      // A group row: Enter and Space on its first cell open or close it; its checkbox ticks its rows.
      if (key === "F2") enterCell(cell)
      else if (col === SELECT_COLUMN) press(checkbox)
      else if (key === "Enter" || col === treeColumn?.id) toggleExpanded(row)
      return
    }
    if (col === SELECT_COLUMN) {
      if (key === "F2") enterCell(cell)
      else press(checkbox, shiftKey)
      return
    }
    if (col === ACTIONS_COLUMN) {
      if (key === "F2") enterCell(cell)
      else if (cell.querySelector("button")) openActions(row)
      return
    }
    const column = visibleColumns.find((c) => c.id === col)
    const editor = column ? editorFor(column) : undefined
    if (column && editor && (key !== " " || editor === "checkbox")) {
      startEdit(rowIndex, column)
      return
    }
    if (key === "F2") {
      enterCell(cell)
      return
    }
    if (key !== "Enter") return
    // The cell's own link or button, as from a `cell` render; otherwise the row's link.
    const control =
      cell.querySelector<HTMLElement>("a[href], button") ??
      cell.closest("tr")?.querySelector<HTMLElement>("[data-row-link]")
    if (!control) return
    if (control instanceof HTMLAnchorElement && (event.ctrlKey || event.metaKey || shiftKey)) {
      window.open(control.href, "_blank", "noopener")
    } else {
      control.click()
    }
  }

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    if (!current) return
    const target = event.target as HTMLElement
    const inTable = event.currentTarget.contains(target)
    const { key } = event

    // Tab saves and moves on, from the editor or from its open popover, even
    // where the popover keeps Tab inside itself (and so has marked it used).
    if (editing && key === "Tab") {
      event.preventDefault()
      endEdit({ save: true, move: event.shiftKey ? -1 : 1 })
      return
    }
    // A key a popover, menu or calendar has already used (Radix marks Escape so) is not the grid's.
    if (event.defaultPrevented) return

    if (editing) {
      // Every other key in the popover is the popover's: its first Escape closes it.
      if (!inTable) return
      if (key === "Escape") {
        event.preventDefault()
        endEdit({ save: false })
      } else if (key === "Enter" && target.hasAttribute("data-grid-editor") && !event.nativeEvent.isComposing) {
        event.preventDefault()
        endEdit({ save: true })
      }
      return
    }

    if (!inTable) return
    const cell = target.closest<HTMLElement>("[data-grid-cell]")
    if (!cell || !event.currentTarget.contains(cell)) return
    const header = cell.tagName === "TH"
    const rowIndex = header ? -1 : Number(cell.closest("tr")?.dataset.rowIndex)
    const col = cell.dataset.col
    if (col === undefined || Number.isNaN(rowIndex)) return
    // On a wide line, the column the reader came from, so ↑ and ↓ carry on down it.
    const colIndex = col === WIDE_COLUMN ? (active?.colIndex ?? 0) : gridColumns.indexOf(col)

    if (target !== cell) {
      // Focus is on a control inside the cell, from F2 or a click.
      if (key === "Escape") {
        event.preventDefault()
        focusCell(rowIndex, col)
        return
      }
      if (key === "Tab") {
        const controls = Array.from(cell.querySelectorAll<HTMLElement>(CELL_FOCUSABLES))
        const at = controls.findIndex((control) => control === target || control.contains(target))
        const next = controls[(at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]
        if (next) {
          event.preventDefault()
          next.focus()
        }
        return
      }
      // A button or link has no use for the arrows, so they still move between cells from one.
      if (!MOVE_KEYS.has(key) || target.closest(KEEPS_ARROWS)) return
    }

    const lastRow = lines.length - 1
    const lastCol = gridColumns.length - 1
    const go = (r: number, c: number) => {
      event.preventDefault()
      const column = Math.max(0, Math.min(c, lastCol))
      focusCell(Math.max(-1, Math.min(r, lastRow)), gridColumns[column]!, column)
    }
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const toEnd = event.ctrlKey || event.metaKey
    const wide = col === WIDE_COLUMN
    // The treegrid keys, on the first cell of a row that expands or sits in a
    // tree: → opens a closed row, ← closes an open one or moves to its parent.
    const treeRow = !header && !wide && col === treeColumn?.id ? rowAt(rowIndex) : undefined
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    if (treeRow && !event.altKey && !toEnd && (key === forward || key === back)) {
      if (key === forward && treeRow.getCanExpand() && !treeRow.getIsExpanded()) {
        event.preventDefault()
        toggleExpanded(treeRow, true)
        return
      }
      if (key === back && treeRow.getIsExpanded()) {
        event.preventDefault()
        toggleExpanded(treeRow, false)
        return
      }
      const parent = key === back && treeRow.parentId !== undefined ? indexById.get(treeRow.parentId) : undefined
      if (parent !== undefined) {
        event.preventDefault()
        focusCell(parent, col)
        return
      }
    }
    // A wide line has one cell: only ↑, ↓ and the keys that leave the row move from it.
    if (wide && !toEnd && (key === "ArrowLeft" || key === "ArrowRight" || key === "Home" || key === "End")) {
      event.preventDefault()
      return
    }
    switch (key) {
      case "ArrowDown":
        if (event.altKey) {
          // Alt+↓ opens the header's column menu, or the row's actions menu.
          event.preventDefault()
          if (header) {
            cell
              .querySelector("[data-grid-menu]")
              ?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }))
          } else {
            const record = recordAt(rowIndex)
            if (hasActions && record && rowActions?.(record.original).length) openActions(record)
          }
          return
        }
        return go(rowIndex + 1, colIndex)
      case "ArrowUp":
        return go(rowIndex - 1, colIndex)
      case "ArrowLeft":
        return go(rowIndex, colIndex + (rtl ? 1 : -1))
      case "ArrowRight":
        return go(rowIndex, colIndex + (rtl ? -1 : 1))
      case "Home":
        return toEnd ? go(-1, 0) : go(rowIndex, 0)
      case "End":
        return toEnd ? go(lastRow, lastCol) : go(rowIndex, lastCol)
      case "Enter":
      case " ":
      case "F2":
        // Space would scroll the page.
        event.preventDefault()
        activateCell(event, cell, rowIndex, col)
        return
    }
  }

  /* ----- focus: tracking it, and never letting it drop to the page */
  const onRootFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    // A menu or popover in a portal reaches here through React, not the DOM.
    if (!event.currentTarget.contains(target)) return
    const tr = target.closest<HTMLElement>("tbody > tr[data-row-index]")
    const rowIndex = tr ? Number(tr.dataset.rowIndex) : null
    const cell = grid ? target.closest<HTMLElement>("[data-grid-cell]") : null
    const col = cell?.dataset.col ?? null
    lastFocus.current = { el: target, rowIndex, col }
    setFocusRow(rowIndex)
    // Focus that leaves the cell being edited ends the edit, saving the draft.
    if (editing && !target.closest("[data-editing]")) endEdit({ save: true, focus: false })
    if (!cell || col === null) {
      setFocusedCell(null)
      return
    }
    const cellRow = cell.tagName === "TH" ? -1 : (rowIndex ?? -1)
    setFocusedCell(target === cell ? `${cellRow}:${col}` : null)
    if (!current || current.rowIndex !== cellRow || current.col !== col) setActive(cellAt(cellRow, col))
  }
  const onRootBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    // Focus went elsewhere on the page. (With no `relatedTarget` it went
    // nowhere, as when its element is removed: then it is put back below.)
    if (next && !event.currentTarget.contains(next)) {
      lastFocus.current = null
      setFocusedCell(null)
    }
  }

  // Focus a requested cell or row once it has rendered, scrolling it clear
  // of the sticky header (and in a virtualised table, into the window first).
  React.useLayoutEffect(() => {
    if (!focusRequest) return
    setFocusRequest(null)
    const table = tableRef.current
    if (!table) return
    const { rowIndex, col } = focusRequest
    const row =
      rowIndex < 0
        ? table.tHead?.rows[0]
        : table.querySelector<HTMLTableRowElement>(`tbody > tr[data-row-index="${rowIndex}"]`)
    const target =
      col !== null
        ? row?.querySelector<HTMLElement>(`[data-col="${CSS.escape(col)}"]`)
        : row?.querySelector<HTMLElement>(CELL_FOCUSABLES)
    if (!target) return
    if (rowIndex >= 0) rowWindow.scrollToIndex(rowIndex)
    target.focus()
  }, [focusRequest, rowWindow])

  // When the element holding focus goes (its row filtered away or deleted,
  // "Load more" gone after the last batch, the rows made inert while a change
  // loads), focus moves to the nearest cell or control rather than the page.
  React.useLayoutEffect(() => {
    const last = lastFocus.current
    if (!last) return
    const inert = last.el.closest("[inert]") !== null
    if (last.el.isConnected && !inert) return
    const focused = document.activeElement
    if (focused && focused !== document.body) return
    lastFocus.current = null
    const lastIndex = lines.length - 1
    const loadMoreButton = last.el.dataset.slot === "data-table-load-more"
    // Only the rows, the header's cells and "Load more": the toolbar and the footer keep their own focus.
    if (!loadMoreButton && last.rowIndex === null && last.col === null) return
    if (loadMoreButton) {
      // The first row of the batch that loaded, where reading goes on.
      if (lastIndex >= 0) focusCell(Math.min(loadFrom.current ?? lastIndex, lastIndex), current?.col ?? null)
      return
    }
    if (grid && current) {
      // Rows made inert cannot take focus: the column's header can.
      focusCell(inert || lastIndex < 0 ? -1 : Math.min(last.rowIndex ?? -1, lastIndex), last.col ?? current.col)
      return
    }
    if (last.rowIndex !== null && lastIndex >= 0 && !inert) focusCell(Math.min(last.rowIndex, lastIndex), null)
  })

  // Grid mode: every control inside a cell leaves the Tab order, links and
  // buttons in `cell` renders included, so the grid is one Tab stop. They
  // are reached through the grid instead.
  React.useLayoutEffect(() => {
    if (!grid) return
    for (const control of tableRef.current?.querySelectorAll<HTMLElement>(GRID_CONTROLS) ?? []) {
      if (control.tabIndex !== -1) control.tabIndex = -1
    }
  })

  /** A grid cell's Tab stop and its place in the grid. Nothing outside grid mode. */
  const gridCellProps = (rowIndex: number, col: string) =>
    grid
      ? {
          "data-grid-cell": "",
          "data-col": col,
          tabIndex: current?.rowIndex === rowIndex && current.col === col ? 0 : -1,
        }
      : {}
  const gridCellClass = grid
    ? "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    : undefined

  /* ----- rendering */
  const sortIndex = new Map(state.sort.map((entry, index) => [entry.column, index]))

  const thSurface = "bg-background in-data-[slot=card]:bg-card"
  const fixedHeaderClass = (placement: Placement) =>
    cn("border-border relative h-10 border-b px-3", thSurface, pinnedClass(placement, true))
  const reorderIds = pinnedLayout.center.filter(canReorder).map((column) => column.id)

  const header = (
    // In page-scroll mode the script moves its cells down as the page scrolls;
    // they stay above the rows, pinned cells included, as they pass over them.
    <thead ref={theadRef} className="relative" style={stickyTop ? undefined : { zIndex: Z_PINNED_HEADER }}>
      <tr className="border-border" aria-rowindex={ariaRowCount !== undefined ? 1 : undefined}>
        {selectable ? (
          <th
            scope="col"
            {...gridCellProps(-1, SELECT_COLUMN)}
            style={placementStyle(selectPlacement, true, stickyTop)}
            className={cn(fixedHeaderClass(selectPlacement), "text-left", gridCellClass)}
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
              className={cn(pinnedClass(placement, true), gridCellClass)}
              grid={grid}
              cellProps={gridCellProps(-1, column.id)}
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
              group={
                canGroup(column)
                  ? {
                      grouped: grouping.includes(column.id),
                      onToggle: () =>
                        setGrouping(
                          grouping.includes(column.id)
                            ? grouping.filter((id) => id !== column.id)
                            : [...grouping, column.id]
                        ),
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
            {...gridCellProps(-1, ACTIONS_COLUMN)}
            style={placementStyle(actionsPlacement, true, stickyTop)}
            className={cn(fixedHeaderClass(actionsPlacement), gridCellClass)}
          >
            <span className="sr-only">{labels.actionsColumn}</span>
          </th>
        ) : null}
        <td
          aria-hidden
          style={
            stickyTop
              ? { position: "sticky", top: 0, zIndex: Z_HEADER }
              : { position: "relative", zIndex: Z_HEADER, ...PAGE_SCROLL_HEADER }
          }
          className={cn("border-border border-b p-0", thSurface)}
        />
      </tr>
    </thead>
  )

  // In page-scroll mode, a cell scrolled to by focus stops below the top bar and the header.
  const cellScrollMargin = stickyTop ? undefined : "scroll-mt-[calc(var(--app-shell-top-bar-height,0px)_+_2.5rem)]"

  /**
   * The start of a tree column's cell: the indent for the row's level, then
   * its expand button, or a gap the button's width so every level lines up.
   */
  const treeLead = (row: EngineRow<Row>, name: string) => {
    const canExpand = row.getCanExpand()
    const open = row.getIsExpanded()
    return (
      <>
        {row.depth ? <span aria-hidden className="shrink-0" style={{ width: row.depth * TREE_INDENT }} /> : null}
        {canExpand ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={fill(labels.expandRow, { name })}
                aria-expanded={open}
                data-row-control
                data-tree-toggle
                onClick={() => toggleExpanded(row)}
                className="text-muted-foreground relative z-10 -ms-1 shrink-0"
              >
                <ChevronRightIcon aria-hidden className={cn("size-4 transition-transform rtl:rotate-180", open && "rotate-90 rtl:rotate-90")} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{fill(labels.expandRow, { name })}</TooltipContent>
          </Tooltip>
        ) : (
          <span aria-hidden className="-ms-1 size-6 shrink-0" />
        )}
      </>
    )
  }

  /** A row's level and open state, which only a treegrid's rows carry. */
  const treeRowProps = (row: EngineRow<Row>, level = row.depth + 1) =>
    grid && tree
      ? { "aria-level": level, "aria-expanded": row.getCanExpand() ? row.getIsExpanded() : undefined }
      : {}

  /** A group row: its checkbox, its name and count in the first column, and each column's aggregate. */
  const renderGroupRow = (row: EngineRow<Row>, index: number) => {
    const name = groupNameOf(row)
    const records = recordsOf(row)
    const selectedHere = records.filter(isChecked).length
    const allHere = records.length > 0 && selectedHere === records.length
    const column = columns.find((c) => c.id === row.groupingColumnId)
    const size = groupSize(row)
    // A column the rows group by at this level or above holds one value here, not an aggregate.
    const aggregateFor = (c: DataTableColumn<Row>) => {
      const level = grouping.indexOf(c.id)
      return level >= 0 && level <= row.depth ? undefined : columnAggregate(c)
    }
    return (
      <tr
        key={row.id}
        data-row-id={row.id}
        data-row-index={index}
        data-group=""
        data-state={allHere ? "selected" : undefined}
        aria-rowindex={ariaRowCount !== undefined ? index + 2 : undefined}
        {...treeRowProps(row)}
        // A group has no actions: the browser keeps its own right-click menu.
        onContextMenu={(event) => event.stopPropagation()}
        onClick={(event) => {
          // A click on the row, not on a control in it, opens or closes the group.
          const target = event.target as Element
          if (target.closest(ROW_CONTROLS) || !event.currentTarget.contains(target)) return
          toggleExpanded(row)
        }}
        className="group/row border-border bg-muted/50 data-[state=selected]:bg-muted relative cursor-pointer transition-colors [&>*]:border-b"
      >
        {selectable ? (
          <td
            {...gridCellProps(index, SELECT_COLUMN)}
            style={placementStyle(selectPlacement, false, stickyTop)}
            className={cn(
              "border-border bg-linear-to-r from-muted/50 to-muted/50 px-3 align-middle",
              pinnedClass(selectPlacement, false),
              gridCellClass,
              cellScrollMargin
            )}
          >
            <Checkbox
              aria-label={fill(labels.selectRow, { name })}
              className="relative z-10 align-middle"
              checked={allHere ? true : selectedHere > 0 ? "indeterminate" : false}
              onClick={(event) => toggleRow(row, event)}
            />
          </td>
        ) : null}
        {visibleColumns.map((visible, at) => {
          const placement = placements.get(visible.id)!
          const numeric = NUMERIC_COLUMN_TYPES.has(columnType(visible))
          const cellClass = cn(
            "border-border px-3 align-middle whitespace-nowrap",
            rowHeight,
            pinnedClass(placement, false),
            // A pinned cell is opaque: it lays the group row's tint over the page's surface.
            placement.side && "bg-linear-to-r from-muted/50 to-muted/50",
            gridCellClass,
            cellScrollMargin
          )
          if (visible === treeColumn) {
            // The name may run on over the empty cells after it, up to the
            // next aggregate, while it stays clear of a pinned column.
            let room = placement.width
            if (!placement.side) {
              for (const next of visibleColumns.slice(at + 1)) {
                const nextPlacement = placements.get(next.id)!
                if (nextPlacement.side || aggregateFor(next)) break
                room += nextPlacement.width
              }
            }
            const value = column ? getCellValue(column, row.original) : undefined
            return (
              <td
                key={visible.id}
                {...gridCellProps(index, visible.id)}
                aria-readonly={grid || undefined}
                style={placementStyle(placement, false, stickyTop)}
                className={cn(cellClass, placement.side ? "overflow-hidden" : "relative z-[1] overflow-visible")}
              >
                <span className="flex min-w-0 items-center gap-1" style={{ maxWidth: room - 24 }}>
                  {treeLead(row, name)}
                  <span className="text-muted-foreground shrink-0">{column?.header}:</span>
                  <span className="min-w-0 truncate font-medium">
                    {column ? <CellContent column={column} row={row.original} value={value} context={context} /> : row.id}
                  </span>
                  <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                    {size === 1 ? labels.groupCountOne : fill(labels.groupCount, { count: size })}
                  </span>
                </span>
              </td>
            )
          }
          const aggregate = aggregateFor(visible)
          const text = aggregate ? formatAggregate(visible, aggregate, row.getValue(visible.id), context) : ""
          return (
            <td
              key={visible.id}
              {...gridCellProps(index, visible.id)}
              aria-readonly={grid || undefined}
              style={placementStyle(placement, false, stickyTop)}
              className={cn(cellClass, "overflow-hidden", numeric && "text-right tabular-nums")}
            >
              {text ? (
                <span className="block truncate">
                  <span className="text-muted-foreground me-1.5 text-xs">{labels.aggregates[aggregate!]}</span>
                  <span className="font-medium">{text}</span>
                </span>
              ) : null}
            </td>
          )
        })}
        {hasActions ? (
          <td
            {...gridCellProps(index, ACTIONS_COLUMN)}
            aria-readonly={grid || undefined}
            style={placementStyle(actionsPlacement, false, stickyTop)}
            className={cn(
              "border-border bg-linear-to-r from-muted/50 to-muted/50 px-2 align-middle",
              pinnedClass(actionsPlacement, false),
              gridCellClass,
              cellScrollMargin
            )}
          />
        ) : null}
        <td aria-hidden className="border-border p-0" />
      </tr>
    )
  }

  /**
   * A line with one cell across the table, under the row it belongs to: the
   * row's detail panel, or the line shown while its children load or after
   * they failed to. Its content stays in view as the table scrolls sideways.
   */
  const renderWideLine = (line: Line<Row>, index: number) => {
    const { row } = line
    const colSpan = widths.length + 1
    // In line with the text of the rows under the row: past the selection column, the indent and the expand button.
    const indent = { paddingInlineStart: (selectable ? SELECT_WIDTH : 0) + (row.depth + 1) * TREE_INDENT }
    let content: React.ReactNode
    if (line.kind === "detail") {
      content = (
        <div className="sticky start-0 px-4 py-3" style={{ width: boxWidth || undefined }}>
          {renderExpanded?.(row.original)}
        </div>
      )
    } else if (line.kind === "loading") {
      content = (
        <span className="text-muted-foreground sticky start-0 inline-flex items-center gap-2" style={indent}>
          <Loader2Icon aria-hidden className="size-4 animate-spin" />
          {labels.loadingChildren}
        </span>
      )
    } else {
      content = (
        <span className="sticky start-0 inline-flex flex-wrap items-center gap-x-3 gap-y-1" style={indent}>
          <span className="text-destructive inline-flex items-center gap-1.5">
            <CircleAlertIcon aria-hidden className="size-4 shrink-0" />
            {fill(labels.childrenError, { name: rowName(row.original) })}
          </span>
          <Button size="xs" variant="outline" data-grid-retry className="relative z-10" onClick={() => void loadChildren(row)}>
            {labels.retry}
          </Button>
        </span>
      )
    }
    return (
      <tr
        key={line.id}
        ref={line.kind === "detail" ? rowWindow.measure : undefined}
        data-index={index}
        data-row-index={index}
        data-line={line.kind}
        aria-rowindex={ariaRowCount !== undefined ? index + 2 : undefined}
        {...(grid && tree ? { "aria-level": row.depth + 2 } : {})}
        onContextMenu={(event) => event.stopPropagation()}
        className="border-border [&>*]:border-b"
      >
        <td
          colSpan={colSpan}
          {...gridCellProps(index, WIDE_COLUMN)}
          aria-readonly={grid || undefined}
          className={cn(
            "border-border p-0 align-middle",
            line.kind !== "detail" && cn("px-3", rowHeight),
            gridCellClass,
            cellScrollMargin
          )}
        >
          {content}
        </td>
      </tr>
    )
  }

  const renderLine = (line: Line<Row>, index: number) =>
    line.kind !== "row"
      ? renderWideLine(line, index)
      : line.row.getIsGrouped()
        ? renderGroupRow(line.row, index)
        : renderRow(line.row, index)

  const renderRow = (row: EngineRow<Row>, index: number) => {
    const original = row.original
    const name = rowName(original)
    const checked = isChecked(row)
    const actions = rowActions ? rowActions(original) : []
    const href = rowHref?.(original)
    const linked = href !== undefined || Boolean(onRowClick)
    // In grid mode the link is not stretched over the row, so a click on an
    // editable cell can focus it; a click anywhere else still follows the
    // link, through the row's click handler.
    const stretch = grid
      ? "focus-visible:ring-ring focus-visible:ring-2"
      : "focus-visible:after:ring-ring after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset"
    return (
      <tr
        key={row.id}
        data-row-id={row.id}
        data-row-index={index}
        data-state={checked ? "selected" : undefined}
        aria-rowindex={ariaRowCount !== undefined ? index + 2 : undefined}
        {...treeRowProps(row)}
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
            {...gridCellProps(index, SELECT_COLUMN)}
            style={placementStyle(selectPlacement, false, stickyTop)}
            className={cn(
              "border-border px-3 align-middle",
              pinnedClass(selectPlacement, false),
              gridCellClass,
              cellScrollMargin
            )}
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
          const value = cellValue(row, column)
          const numeric = NUMERIC_COLUMN_TYPES.has(columnType(column))
          const editor = editorFor(column)
          const key = cellKey(row.id, column.id)
          const edit = edits[key]
          const refused = edit?.status === "error" ? edit.message : undefined
          const isEditing = editing?.row === row.id && editing.col === column.id
          const errorId = `${id}-error-${index}-${column.id}`
          const content = <CellContent column={column} row={original} value={value} context={context} />
          const isPrimary = column === primary
          let cell: React.ReactNode = <span className="block truncate">{content}</span>
          if (isEditing && editor && editor !== "checkbox") {
            cell = (
              <CellEditor
                editor={editor}
                column={column}
                row={original}
                value={value}
                draft={editing.draft}
                setDraft={(draft) => setEditing((current) => (current ? { ...current, draft } : current))}
                commit={(...next: unknown[]) =>
                  endEdit({ save: true, value: next.length ? { current: next[0] } : undefined })
                }
                cancel={() => endEdit({ save: false })}
                label={fill(labels.editCell, { column: column.header, name })}
                compact={layout.density === "compact"}
                locale={locale}
                timeZone={timeZone}
              />
            )
          } else if (editor === "checkbox" && !column.cell) {
            // A checkbox cell toggles and saves at once: a click, or Enter, Space or F2.
            cell = (
              <Checkbox
                aria-label={fill(labels.editCell, { column: column.header, name })}
                className="relative z-10 align-middle"
                checked={Boolean(value)}
                onClick={() => void saveCell(row, column, !value)}
              />
            )
          } else if (isPrimary && href !== undefined) {
            // Outside grid mode the link is stretched over the whole row by
            // `after:`, so middle-click, cmd-click and screen readers treat
            // the row as a link.
            cell = (
              <Link
                href={href}
                data-row-link
                onClick={onRowClick ? () => onRowClick(original) : undefined}
                className={cn("block truncate font-medium outline-none hover:underline", stretch)}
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
                className={cn("block max-w-full truncate text-left font-medium outline-none hover:underline", stretch)}
              >
                {content}
              </button>
            )
          }
          if (refused !== undefined && !isEditing) {
            // The value went back to the row's. The reason is the cell's
            // description, and shows in a tooltip on the icon while the cell
            // has focus or the pointer is on the icon.
            const tipOpen = hoveredError === key || focusedCell === `${index}:${column.id}`
            cell = (
              <span className={cn("flex min-w-0 items-center gap-1.5", numeric && "flex-row-reverse")}>
                <Tooltip open={tipOpen} onOpenChange={(open) => setHoveredError(open ? key : null)}>
                  <TooltipTrigger asChild>
                    <span aria-hidden className="text-destructive relative z-10 inline-flex shrink-0">
                      <CircleAlertIcon className="size-4" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{refused}</TooltipContent>
                </Tooltip>
                <span className="min-w-0 flex-1 truncate">{cell}</span>
                <span id={errorId} hidden>
                  {refused}
                </span>
              </span>
            )
          }
          if (column === treeColumn && !isEditing) {
            cell = (
              <span className="flex min-w-0 items-center gap-1">
                {treeLead(row, name)}
                <span className="min-w-0 flex-1 truncate">{cell}</span>
              </span>
            )
          }
          const editable = editor !== undefined
          return (
            <td
              key={column.id}
              {...gridCellProps(index, column.id)}
              // An editable cell keeps its own clicks: one focuses it, two edit it.
              data-row-control={editable || undefined}
              data-editing={isEditing || undefined}
              aria-readonly={grid && !editable ? true : undefined}
              aria-busy={edit?.status === "saving" || undefined}
              aria-invalid={refused !== undefined || undefined}
              aria-describedby={refused !== undefined ? errorId : undefined}
              onDoubleClick={editable && !isEditing ? () => startEdit(index, column) : undefined}
              style={placementStyle(placement, false, stickyTop)}
              className={cn(
                "border-border overflow-hidden px-3 align-middle whitespace-nowrap",
                rowHeight,
                numeric && "text-right tabular-nums",
                !isPrimary && RAISE_CONTROLS,
                pinnedClass(placement, false),
                gridCellClass,
                cellScrollMargin,
                isEditing && "px-1",
                refused !== undefined && "ring-destructive ring-2 ring-inset"
              )}
            >
              {cell}
            </td>
          )
        })}
        {hasActions ? (
          <td
            {...gridCellProps(index, ACTIONS_COLUMN)}
            style={placementStyle(actionsPlacement, false, stickyTop)}
            className={cn(
              "border-border px-2 text-right align-middle",
              pinnedClass(actionsPlacement, false),
              gridCellClass,
              cellScrollMargin
            )}
          >
            {actions.length ? (
              <RowActionsButton
                active={actionsRow?.id === row.id}
                open={actionsOpen}
                label={fill(labels.rowActions, { name })}
                compact={layout.density === "compact"}
                onOpen={() => openActions(row)}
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
        {shownRows.map(({ line, index, gap }) => (
          <React.Fragment key={line.id}>
            {spacer(gap, `before-${line.id}`)}
            {renderLine(line, index)}
          </React.Fragment>
        ))}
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
      // With editing on, a grid; once rows group or expand, a treegrid, whose rows carry their level.
      role={grid ? (tree ? "treegrid" : "grid") : undefined}
      onKeyDown={grid ? onGridKeyDown : undefined}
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
  const from = topCount ? (page - 1) * state.pageSize + 1 : 0
  const to = topCount ? from + topCount - 1 : 0
  const canPrevious = page > 1
  const canNext =
    pageCount !== undefined ? page < pageCount : topCount >= state.pageSize
  const sizeLabelId = `${id}-page-size`

  const root = (
    <div
      ref={rootRef}
      data-slot="data-table"
      onFocus={onRootFocus}
      onBlur={onRootBlur}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {toolbar}
      {selectable && body === "rows" && (allMatching || (allPageSelected && recordTotal > pageRecords.length)) ? (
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
              <span>{fill(loadsMore ? labels.loadedSelected : labels.pageSelected, { count: pageRecords.length })}</span>
              <Button variant="link" size="sm" className="h-auto p-0" onClick={selectAllMatching}>
                {fill(labels.selectAllMatching, { count: recordTotal })}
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
          // In grid mode the grid is the one Tab stop, and its cells scroll into view as they take focus.
          {...(scrolls && !grid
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
                ? fill(grouped ? labels.groupRange : labels.rowRange, { from, to, total })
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
              data-slot="data-table-load-more"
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

      {/* Announces a row's children loading, and failing to. */}
      {lazyChildren ? (
        <div role="status" className="sr-only">
          {childAnnouncement}
        </div>
      ) : null}

      {/* Announces an edit that `onCellEdit` refused, at once. */}
      {grid ? (
        <div role="alert" className="sr-only">
          {editAnnouncement}
        </div>
      ) : null}

      {hasActions ? (
        <DropdownMenuContent
          align="end"
          // In grid mode, focus goes back to the cell rather than the button inside it.
          onCloseAutoFocus={
            grid && current
              ? (event) => {
                  event.preventDefault()
                  focusCell(current.rowIndex, current.col)
                }
              : undefined
          }
        >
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
