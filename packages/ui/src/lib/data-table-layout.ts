// `DataTable`'s layout: column order, visibility, widths, pinning and row
// density. No "use client": the types and defaults are plain data, so a saved
// view can be read on the server, and the helpers are pure.

import { DATA_TABLE_COLUMN_WIDTHS, columnType, type DataTableColumn } from "./data-table-model"

/** How tall each row is. Each density is a fixed height, so a virtualised table can measure rows without rendering them. */
export type DataTableDensity = "compact" | "default" | "comfortable"

/**
 * The row height of each density, in px: what a list beside the table, or a
 * skeleton of it, needs to line up with its rows.
 *
 * ```tsx
 * <div style={{ height: DATA_TABLE_ROW_HEIGHTS[layout.density] * 10 }} />
 * ```
 */
export const DATA_TABLE_ROW_HEIGHTS: Record<DataTableDensity, number> = {
  compact: 32,
  default: 40,
  comfortable: 52,
}

/**
 * How a table's columns are laid out: everything the reader can change from
 * the column menus, and nothing that decides which rows show. Save it with
 * the filters to make a view.
 *
 * Every key names columns by `id`. An id that is no longer a column is
 * ignored, so a saved layout survives a column being removed.
 */
export type DataTableLayout = {
  /**
   * Column ids in display order. A column missing from the list goes after
   * the listed ones, in `columns` order. Empty: the order of `columns`.
   */
  order: string[]
  /** Ids of the hidden columns. */
  hidden: string[]
  /** Widths set by resizing, in px, by column id. A column not listed takes its `width` or its type's default. */
  widths: Record<string, number>
  /**
   * Columns held at each edge while the table scrolls sideways, in order from
   * that edge inwards. The selection column is always pinned at the start
   * and the actions column at the end; they are not listed.
   */
  pinned: { start: string[]; end: string[] }
  /** The row height. */
  density: DataTableDensity
}

/**
 * The layout a table starts from: every column in `columns` order, none
 * hidden, resized or pinned, at the default density. Spread it to start a
 * controlled layout:
 *
 * ```ts
 * const [layout, setLayout] = useState<DataTableLayout>({ ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["size"] })
 * ```
 */
export const DEFAULT_DATA_TABLE_LAYOUT: DataTableLayout = {
  order: [],
  hidden: [],
  widths: {},
  pinned: { start: [], end: [] },
  density: "default",
}

/* ---------------------------------------------------------------- widths */

export const MIN_COLUMN_WIDTH = 60
export const MAX_COLUMN_WIDTH = 800

/** The narrowest and widest a column can be. */
export function widthBounds<Row>(column: DataTableColumn<Row>): [number, number] {
  const min = column.minWidth ?? MIN_COLUMN_WIDTH
  return [min, Math.max(min, column.maxWidth ?? MAX_COLUMN_WIDTH)]
}

/** A width held between the column's `minWidth` and `maxWidth`, rounded to a whole px. */
export function clampWidth<Row>(column: DataTableColumn<Row>, width: number): number {
  const [min, max] = widthBounds(column)
  return Math.round(Math.min(max, Math.max(min, width)))
}

/** The column's width: the layout's, else its own `width`, else its type's default. */
export function columnWidth<Row>(column: DataTableColumn<Row>, layout?: DataTableLayout): number {
  const width = layout?.widths[column.id] ?? column.width ?? DATA_TABLE_COLUMN_WIDTHS[columnType(column)]
  return clampWidth(column, width)
}

/* ------------------------------------------------------------ resolving */

/** A layout with every key present, from a partial one. */
export function completeLayout(layout?: Partial<DataTableLayout>): DataTableLayout {
  return {
    ...DEFAULT_DATA_TABLE_LAYOUT,
    ...layout,
    pinned: { ...DEFAULT_DATA_TABLE_LAYOUT.pinned, ...layout?.pinned },
  }
}

/** Every column id, in display order before pinning: the layout's order, then any it leaves out. */
export function orderedIds<Row>(columns: DataTableColumn<Row>[], layout: DataTableLayout): string[] {
  const known = new Set(columns.map((column) => column.id))
  const listed = layout.order.filter((id, index) => known.has(id) && layout.order.indexOf(id) === index)
  const seen = new Set(listed)
  return [...listed, ...columns.map((column) => column.id).filter((id) => !seen.has(id))]
}

/** The visible columns, split by where they sit: pinned to the start, in the middle, pinned to the end. */
export type ResolvedColumns<Row> = {
  start: DataTableColumn<Row>[]
  center: DataTableColumn<Row>[]
  end: DataTableColumn<Row>[]
}

/** The visible columns in the order they render, split into the pinned and scrolling groups. */
export function resolveColumns<Row>(
  columns: DataTableColumn<Row>[],
  layout: DataTableLayout
): ResolvedColumns<Row> {
  const byId = new Map(columns.map((column) => [column.id, column]))
  const hidden = new Set(layout.hidden)
  const visible = (id: string) => byId.has(id) && !hidden.has(id)
  const startIds = layout.pinned.start.filter(visible)
  const endIds = layout.pinned.end.filter((id) => visible(id) && !startIds.includes(id))
  const pinned = new Set([...startIds, ...endIds])
  const pick = (ids: string[]) => ids.map((id) => byId.get(id)!)
  return {
    start: pick(startIds),
    center: pick(orderedIds(columns, layout).filter((id) => visible(id) && !pinned.has(id))),
    // Listed from the end edge inwards, rendered left to right.
    end: pick([...endIds].reverse()),
  }
}

/* ------------------------------------------------------------- changes */

/** Move a column to where `target` is in the order, as dropping it there does. */
export function moveColumn<Row>(
  columns: DataTableColumn<Row>[],
  layout: DataTableLayout,
  id: string,
  target: string
): DataTableLayout {
  const order = orderedIds(columns, layout)
  const from = order.indexOf(id)
  const to = order.indexOf(target)
  if (from === -1 || to === -1 || from === to) return layout
  const next = [...order]
  next.splice(from, 1)
  next.splice(to, 0, id)
  return { ...layout, order: next }
}

/**
 * Move a column one place left (`-1`) or right (`1`) among the visible
 * columns that scroll, skipping hidden ones. At the edge it stays put.
 */
export function stepColumn<Row>(
  columns: DataTableColumn<Row>[],
  layout: DataTableLayout,
  id: string,
  step: -1 | 1
): DataTableLayout {
  const { center } = resolveColumns(columns, layout)
  const index = center.findIndex((column) => column.id === id)
  const target = center[index + step]
  return index === -1 || !target ? layout : moveColumn(columns, layout, id, target.id)
}

/** Pin a column to an edge, as the innermost pinned column there, or unpin it with `false`. */
export function pinColumn(layout: DataTableLayout, id: string, side: "start" | "end" | false): DataTableLayout {
  const start = layout.pinned.start.filter((other) => other !== id)
  const end = layout.pinned.end.filter((other) => other !== id)
  if (side === "start") start.push(id)
  if (side === "end") end.push(id)
  return { ...layout, pinned: { start, end } }
}

/** Show or hide a column. */
export function setColumnHidden(layout: DataTableLayout, id: string, hidden: boolean): DataTableLayout {
  const rest = layout.hidden.filter((other) => other !== id)
  return { ...layout, hidden: hidden ? [...rest, id] : rest }
}

/** Set a column's width, held between its `minWidth` and `maxWidth`. */
export function resizeColumn<Row>(layout: DataTableLayout, column: DataTableColumn<Row>, width: number): DataTableLayout {
  return { ...layout, widths: { ...layout.widths, [column.id]: clampWidth(column, width) } }
}

/** Which edge a column is pinned to, if any. */
export function pinnedSide(layout: DataTableLayout, id: string): "start" | "end" | false {
  if (layout.pinned.start.includes(id)) return "start"
  if (layout.pinned.end.includes(id)) return "end"
  return false
}
