"use client"

// The parts of `DataTable` that change its layout: the header cell with its
// sort button, column menu and resize handle, the drag-and-drop context for
// reordering, and the toolbar's columns and density menus. Internal: not
// exported from the package, and the only file that imports @dnd-kit, so no
// dnd-kit type reaches a public signature.

import * as React from "react"
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core"
import { SortableContext, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  Columns3Icon,
  EyeOffIcon,
  ListTreeIcon,
  PinIcon,
  PinOffIcon,
  RotateCcwIcon,
  Rows3Icon,
  XIcon,
} from "lucide-react"

import type { DataTableDensity } from "../lib/data-table-layout"
import type { DataTableLabels } from "../lib/data-table-model"
import { cn } from "../lib/utils"
import { Button } from "./button"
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
} from "./dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

type Fill = (template: string, values: Record<string, string | number>) => string

/* ------------------------------------------------------------- reordering */

/** Drags move along the header row only. */
const horizontalOnly: Modifier = ({ transform }) => ({ ...transform, y: 0 })

/**
 * The drag-and-drop context around the table, for reordering by dragging a
 * header. Only a pointer drags: keyboard users have "Move left" and "Move
 * right" in each header's menu, so dnd-kit's keyboard sensor and its
 * instructions are left out.
 */
export function ReorderContext({
  id,
  items,
  onMove,
  children,
}: {
  /** Stable across server and client renders, from `useId()`, so dnd-kit's own ids match on hydration. */
  id: string
  /** The ids of the headers that can be dragged, in display order. */
  items: string[]
  onMove: (id: string, target: string) => void
  children: React.ReactNode
}) {
  // A drag starts only after 6 px of movement, so a click still sorts.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(String(active.id), String(over.id))
  }
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[horizontalOnly]}
      onDragEnd={onDragEnd}
      // The table announces a move itself, by column name, in its own status region.
      accessibility={{
        announcements: {
          onDragStart: () => undefined,
          onDragOver: () => undefined,
          onDragEnd: () => undefined,
          onDragCancel: () => undefined,
        },
      }}
    >
      <SortableContext items={items} strategy={horizontalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}

/* ------------------------------------------------------------ header cell */

export type HeaderCellProps = {
  id: string
  header: string
  numeric: boolean
  width: number
  className?: string
  style?: React.CSSProperties
  labels: DataTableLabels
  fill: Fill

  /** Sorting: `undefined` when the column does not sort. */
  sort?: {
    direction?: "asc" | "desc"
    /** 0-based position in a multi-column sort, shown as a number when there is more than one. */
    index?: number
    multi: boolean
    onToggle: (event: React.MouseEvent) => void
  }
  /** `aria-sort`, on the column sorted first only. */
  ariaSort?: "ascending" | "descending"

  /** The header can be dragged to reorder. */
  reorderable: boolean
  /** "Move left" and "Move right": `undefined` hides them, `false` disables one at the edge. */
  move?: { left: boolean; right: boolean; onMove: (step: -1 | 1) => void }
  /** Pinning: `undefined` when the column cannot be pinned. */
  pin?: { side: "start" | "end" | false; onPin: (side: "start" | "end" | false) => void }
  /** Hiding: `undefined` when the column cannot be hidden; `canHide: false` when it is the last one showing. */
  hide?: { canHide: boolean; onHide: () => void }
  /** Grouping: `undefined` when the rows cannot group by the column. */
  group?: { grouped: boolean; onToggle: () => void }
  /** Resizing: `undefined` when the column cannot be resized. */
  resize?: {
    min: number
    max: number
    /** Called while dragging with `done: false`, and once with `done: true` when the width is final. */
    onResize: (width: number, done: boolean) => void
  }
  /**
   * Grid mode: the header cell is a cell of the grid. Its controls leave the
   * Tab order (the grid reaches them), and a closed column menu returns focus
   * to the cell rather than its button.
   */
  grid?: boolean
  /** Extra attributes for the `th`, such as the grid's `tabIndex`. */
  cellProps?: React.ThHTMLAttributes<HTMLTableCellElement> & Record<`data-${string}`, string | boolean | undefined>
}

/** One header cell: the sort button, the column menu and the resize handle. A `th`, so it stays a `columnheader`. */
export function HeaderCell(props: HeaderCellProps) {
  return props.reorderable ? <SortableHeaderCell {...props} /> : <HeaderCellView {...props} />
}

function SortableHeaderCell(props: HeaderCellProps) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: props.id })
  // A drag that ends over the sort button would also click it: swallow that click.
  const dragged = React.useRef(false)
  React.useEffect(() => {
    if (isDragging) dragged.current = true
    else if (dragged.current) {
      const timer = window.setTimeout(() => (dragged.current = false))
      return () => window.clearTimeout(timer)
    }
  }, [isDragging])
  return (
    <HeaderCellView
      {...props}
      thRef={setNodeRef}
      // Only the pointer listeners. dnd-kit's `attributes` would make the
      // header a `role="button"` with a tab stop; it must stay a columnheader.
      thProps={{
        ...listeners,
        onClickCapture: (event) => {
          if (!dragged.current) return
          event.preventDefault()
          event.stopPropagation()
        },
      }}
      dragStyle={{
        transform: CSS.Translate.toString(transform),
        transition,
        // Only while dragging, so the cell's own stacking from `style` stands otherwise.
        ...(isDragging ? { zIndex: 5 } : null),
        opacity: isDragging ? 0.85 : undefined,
      }}
      className={cn(props.className, "cursor-grab", isDragging && "cursor-grabbing")}
    />
  )
}

function HeaderCellView({
  header,
  numeric,
  width,
  className,
  style,
  labels,
  fill,
  sort,
  ariaSort,
  move,
  pin,
  hide,
  group,
  resize,
  grid = false,
  cellProps,
  thRef,
  thProps,
  dragStyle,
}: HeaderCellProps & {
  thRef?: (node: HTMLElement | null) => void
  thProps?: React.HTMLAttributes<HTMLTableCellElement>
  dragStyle?: React.CSSProperties
}) {
  const direction = sort?.direction
  const SortIcon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ArrowUpDownIcon
  const hasMenu = Boolean(move || pin || hide || group)
  return (
    <th
      ref={thRef}
      scope="col"
      aria-sort={ariaSort}
      {...cellProps}
      {...thProps}
      style={{ ...style, ...dragStyle }}
      className={cn(
        "group/th border-border bg-background in-data-[slot=card]:bg-card text-muted-foreground relative h-10 border-b px-3 align-middle text-xs font-medium whitespace-nowrap",
        numeric ? "text-right" : "text-left",
        className
      )}
    >
      <div className={cn("flex min-w-0 items-center gap-1", numeric && "flex-row-reverse")}>
        {sort ? (
          <button
            type="button"
            data-grid-sort
            tabIndex={grid ? -1 : undefined}
            onClick={sort.onToggle}
            className={cn(
              "hover:text-foreground focus-visible:ring-ring/50 group/sort -mx-1 inline-flex min-w-0 items-center gap-1 rounded-sm px-1 py-0.5 outline-none focus-visible:ring-[3px]",
              numeric && "flex-row-reverse",
              direction && "text-foreground"
            )}
          >
            <span className="truncate">{header}</span>
            <SortIcon
              aria-hidden
              className={cn(
                "size-3.5 shrink-0",
                !direction && "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"
              )}
            />
            {sort.index !== undefined && sort.multi ? (
              <span aria-hidden className="text-[0.625rem] tabular-nums">
                {sort.index + 1}
              </span>
            ) : null}
          </button>
        ) : (
          <span className="block min-w-0 truncate">{header}</span>
        )}
        {hasMenu ? (
          <ColumnMenu
            header={header}
            labels={labels}
            fill={fill}
            move={move}
            pin={pin}
            hide={hide}
            group={group}
            grid={grid}
          />
        ) : null}
      </div>
      {resize ? (
        <ResizeHandle header={header} width={width} labels={labels} fill={fill} grid={grid} {...resize} />
      ) : null}
    </th>
  )
}

/** A header's menu: group, move, pin and hide. Shown on hover or focus, and always on a touch screen. */
function ColumnMenu({
  header,
  labels,
  fill,
  move,
  pin,
  hide,
  group,
  grid,
}: Pick<HeaderCellProps, "header" | "labels" | "fill" | "move" | "pin" | "hide" | "group" | "grid">) {
  const groups: React.ReactNode[] = []
  if (group) {
    groups.push(
      <DropdownMenuItem key="group" onSelect={group.onToggle}>
        <ListTreeIcon aria-hidden />{" "}
        {fill(group.grouped ? labels.ungroupColumn : labels.groupByColumn, { column: header })}
      </DropdownMenuItem>
    )
  }
  if (move) {
    groups.push(
      <React.Fragment key="move">
        <DropdownMenuItem disabled={!move.left} onSelect={() => move.onMove(-1)}>
          <ArrowLeftIcon aria-hidden className="rtl:rotate-180" /> {labels.moveLeft}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!move.right} onSelect={() => move.onMove(1)}>
          <ArrowRightIcon aria-hidden className="rtl:rotate-180" /> {labels.moveRight}
        </DropdownMenuItem>
      </React.Fragment>
    )
  }
  if (pin) {
    groups.push(
      pin.side ? (
        <DropdownMenuItem key="pin" onSelect={() => pin.onPin(false)}>
          <PinOffIcon aria-hidden /> {labels.unpin}
        </DropdownMenuItem>
      ) : (
        <React.Fragment key="pin">
          <DropdownMenuItem onSelect={() => pin.onPin("start")}>
            <PinIcon aria-hidden /> {labels.pinStart}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => pin.onPin("end")}>
            <PinIcon aria-hidden /> {labels.pinEnd}
          </DropdownMenuItem>
        </React.Fragment>
      )
    )
  }
  if (hide) {
    groups.push(
      <DropdownMenuItem key="hide" disabled={!hide.canHide} onSelect={hide.onHide}>
        <EyeOffIcon aria-hidden /> {labels.hideColumn}
      </DropdownMenuItem>
    )
  }
  const name = fill(labels.columnMenu, { column: header })
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon-xs"
              aria-label={name}
              data-grid-menu
              tabIndex={grid ? -1 : undefined}
              // A press here opens the menu; it must not start a drag.
              onPointerDown={(event) => event.stopPropagation()}
              className="text-muted-foreground shrink-0 opacity-0 group-hover/th:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
            >
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{name}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="start"
        // "Move left" and "Move right" move this header in the DOM, which
        // drops focus. Return it after the move has rendered: to the button,
        // or in grid mode to its header cell.
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          requestAnimationFrame(() => {
            const trigger = triggerRef.current
            ;(grid ? trigger?.closest<HTMLElement>("th") : trigger)?.focus()
          })
        }}
      >
        {groups.map((group, index) => (
          <React.Fragment key={index}>
            {index > 0 ? <DropdownMenuSeparator /> : null}
            {group}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const KEY_STEP = 10
const KEY_STEP_LARGE = 50

/**
 * The resize handle at a header's end edge: drag it, or focus it and press
 * the arrow keys (10 px, 50 px with Shift), Home for the narrowest and End
 * for the widest. A focusable `separator` with a value, as the window
 * splitter pattern describes.
 */
function ResizeHandle({
  header,
  width,
  min,
  max,
  onResize,
  labels,
  fill,
  grid,
}: {
  grid?: boolean
  header: string
  width: number
  min: number
  max: number
  onResize: (width: number, done: boolean) => void
  labels: DataTableLabels
  fill: Fill
}) {
  const [dragging, setDragging] = React.useState(false)
  const drag = React.useRef<{ x: number; width: number; rtl: boolean; frame: number; last: number } | null>(null)

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    // Not a reorder drag, and not a sort click.
    event.stopPropagation()
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    drag.current = { x: event.clientX, width, rtl, frame: 0, last: width }
    setDragging(true)
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    const delta = (event.clientX - state.x) * (state.rtl ? -1 : 1)
    state.last = state.width + delta
    // One update per frame, however fast the pointer moves.
    if (!state.frame) {
      state.frame = requestAnimationFrame(() => {
        state.frame = 0
        onResize(state.last, false)
      })
    }
  }
  const onPointerEnd = () => {
    const state = drag.current
    if (!state) return
    cancelAnimationFrame(state.frame)
    drag.current = null
    setDragging(false)
    onResize(state.last, true)
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP
    // The separator moves the way the arrow points, so in a right-to-left
    // table the left arrow widens the column.
    const grow = rtl ? "ArrowLeft" : "ArrowRight"
    const shrink = rtl ? "ArrowRight" : "ArrowLeft"
    let next: number | undefined
    if (event.key === grow) next = width + step
    else if (event.key === shrink) next = width - step
    else if (event.key === "Home") next = min
    else if (event.key === "End") next = max
    if (next === undefined) return
    event.preventDefault()
    onResize(next, true)
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={fill(labels.resizeColumn, { column: header })}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={grid ? -1 : 0}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={onKeyDown}
      // Inside the header's end edge, so a pinned column beside it never covers it.
      className="group/resize absolute inset-y-0 end-0 z-[1] flex w-3 cursor-col-resize touch-none justify-end rounded-sm outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      <span
        aria-hidden
        className="bg-border group-hover/resize:bg-ring group-focus-visible/resize:bg-ring group-data-dragging/resize:bg-ring my-2 w-px opacity-0 group-hover/th:opacity-100 group-hover/resize:w-0.5 group-focus-visible/resize:w-0.5 group-focus-visible/resize:opacity-100 group-data-dragging/resize:w-0.5 group-data-dragging/resize:opacity-100"
      />
    </div>
  )
}

/* ---------------------------------------------------------------- toolbar */

/** The toolbar's columns menu: a check box per column that can be hidden, then "Reset columns". */
export function ColumnsMenu({
  columns,
  labels,
  onToggle,
  onReset,
}: {
  /** In display order. `disabled` for the last column showing. */
  columns: { id: string; header: string; visible: boolean; disabled: boolean }[]
  labels: DataTableLabels
  onToggle: (id: string, visible: boolean) => void
  /** `undefined` while the layout is already as the table started. */
  onReset?: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-slot="data-table-columns">
          <Columns3Icon aria-hidden /> {labels.columns}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{labels.columns}</DropdownMenuLabel>
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.visible}
            disabled={column.disabled}
            onCheckedChange={(checked) => onToggle(column.id, checked === true)}
            // Keep the menu open, so several columns can be toggled in a row.
            onSelect={(event) => event.preventDefault()}
          >
            {column.header}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!onReset} onSelect={onReset}>
          <RotateCcwIcon aria-hidden /> {labels.resetColumns}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The toolbar's grouping menu: a check box per column the rows can group by.
 * Ticking one adds it inside the groups already chosen, so the order they
 * are ticked in is the nesting, shown as a number beside each.
 */
export function GroupingMenu({
  columns,
  grouping,
  onChange,
  labels,
  fill,
}: {
  /** The columns the rows can group by, in display order. */
  columns: { id: string; header: string }[]
  /** The column ids the rows group by, outermost first. */
  grouping: string[]
  onChange: (grouping: string[]) => void
  labels: DataTableLabels
  fill: Fill
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-slot="data-table-grouping">
          <ListTreeIcon aria-hidden />{" "}
          {grouping.length ? fill(labels.groupByCount, { count: grouping.length }) : labels.groupBy}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{labels.groupBy}</DropdownMenuLabel>
        {columns.map((column) => {
          const level = grouping.indexOf(column.id)
          return (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={level >= 0}
              onCheckedChange={(checked) =>
                onChange(checked ? [...grouping, column.id] : grouping.filter((id) => id !== column.id))
              }
              // Keep the menu open, so several levels can be chosen in a row.
              onSelect={(event) => event.preventDefault()}
            >
              <span className="flex-1">{column.header}</span>
              {level >= 0 && grouping.length > 1 ? (
                <span aria-hidden className="text-muted-foreground text-xs tabular-nums">
                  {level + 1}
                </span>
              ) : null}
            </DropdownMenuCheckboxItem>
          )
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!grouping.length} onSelect={() => onChange([])}>
          <XIcon aria-hidden /> {labels.ungroupAll}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const DENSITY_LABEL: Record<DataTableDensity, keyof DataTableLabels> = {
  compact: "densityCompact",
  default: "densityDefault",
  comfortable: "densityComfortable",
}

/** The toolbar's density menu: one choice per density the table offers. */
export function DensityMenu({
  densities,
  value,
  onChange,
  labels,
}: {
  densities: DataTableDensity[]
  value: DataTableDensity
  onChange: (density: DataTableDensity) => void
  labels: DataTableLabels
}) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" aria-label={labels.density}>
              <Rows3Icon />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{labels.density}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{labels.density}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(next as DataTableDensity)}>
          {densities.map((density) => (
            <DropdownMenuRadioItem key={density} value={density}>
              {labels[DENSITY_LABEL[density]] as string}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
