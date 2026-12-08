// A table's shared config, and its state as URL search parameters. No
// "use client": a Server Component page calls `parseDataTableSearchParams`
// before anything renders, and the client hook reads the URL with the same
// function and the same config, so the two can never disagree.
//
// URL shape (every key optional, each prefixed with `<prefix>.` when the
// config has a prefix):
//
//   q=checkout
//   sort=size.desc,name.asc          (empty, `sort=`, when the default sort is cleared)
//   page=2&pageSize=50
//   f.status.any-of=failed&f.status.any-of=building   (repeated for a list)
//   f.size.between=10..200
//   f.created.between=last-30-days                    (a date preset's id)
//   f.created.between=2026-01-01..2026-01-31
//   f.created.after=2026-01-01
//   f.production.is=true
//   f.branch.is-empty=
//
// Repeated keys rather than a joined list, so a value never needs escaping
// beyond what URLSearchParams does.

import {
  DATE_RANGE_PRESETS,
  compareISODates,
  isDateRangePresetId,
  isISODate,
  presetId,
  resolveDateRangePreset,
  type ResolveDateRangePresetOptions,
} from "./dates"
import {
  DATA_TABLE_DEFAULT_FILTERS,
  DATA_TABLE_FILTER_OPERATORS,
  DEFAULT_DATA_TABLE_STATE,
  columnType,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableFilterField,
  type DataTableFilterOperator,
  type DataTableFilterType,
  type DataTableSort,
  type DataTableState,
} from "./data-table-model"

/* ---------------------------------------------------------------- config */

/** What `defineDataTable` takes. Every key is optional. */
export type DataTableConfigInput<Row> = {
  /** The table's columns. A list that is not a table, such as a grid of cards, can leave them out. */
  columns?: DataTableColumn<Row>[]
  /** Filters that match no column, such as "Owner is me", or every field of a list with no columns. */
  extraFilterFields?: DataTableFilterField[]
  /**
   * The sort and page size when the URL has none. A value equal to its
   * default is left out of the URL, so a fresh table has a clean one.
   * Filters and search have no default: an empty URL means none.
   */
  defaults?: Partial<Pick<DataTableState, "sort" | "pageSize">>
  /** The choices in "Rows per page". A `pageSize` in the URL outside them is dropped. Default `[10, 25, 50, 100]`. */
  pageSizes?: number[]
  /** For two lists on one page: `prefix: "builds"` reads `builds.q`, `builds.f.status.any-of` and so on. */
  prefix?: string
}

/** A table's columns, filter fields, defaults and page sizes, made once by `defineDataTable`. */
export type DataTableConfig<Row> = {
  readonly columns: DataTableColumn<Row>[]
  readonly extraFilterFields: DataTableFilterField[]
  /** The whole state an empty URL means. */
  readonly defaults: DataTableState
  readonly pageSizes: number[]
  /** `""`, or the prefix with its dot: `"builds."`. */
  readonly prefix: string
  /** Every field the URL can filter on: `filterFieldsFor` the columns and `extraFilterFields`. */
  readonly filterFields: DataTableFilterField[]
}

const DEFAULT_PAGE_SIZES = [10, 25, 50, 100]

/**
 * The one description of a table that the server and the browser share. Call
 * it in a module with no `"use client"`, at module scope, and import the
 * result into both the page, for `parseDataTableSearchParams`, and the client
 * component, for `useDataTableUrlState`. The parser needs each field's type to
 * read `is` and `between`, so the two sides must be given the same config.
 *
 * ```ts
 * // lib/deployments-table.ts: no "use client"
 * import { defineDataTable } from "@glowitd/ui"
 *
 * export type Deployment = { id: string; name: string; status: string; created: string }
 *
 * export const deploymentsTable = defineDataTable<Deployment>({
 *   columns: [
 *     { id: "name", header: "Deployment", searchable: true },
 *     {
 *       id: "status",
 *       header: "Status",
 *       type: "status",
 *       options: [
 *         { value: "ready", label: "Ready", variant: "success" },
 *         { value: "failed", label: "Failed", variant: "destructive" },
 *       ],
 *     },
 *     { id: "created", header: "Created", type: "datetime" },
 *   ],
 *   defaults: { sort: [{ column: "created", direction: "desc" }] },
 * })
 * ```
 *
 * A column's `cell` runs during render, so it must not call hooks. A default
 * `pageSize` missing from `pageSizes` is added to them.
 */
export function defineDataTable<Row>(input: DataTableConfigInput<Row> = {}): DataTableConfig<Row> {
  const columns = input.columns ?? []
  const extraFilterFields = input.extraFilterFields ?? []
  const defaults: DataTableState = {
    ...DEFAULT_DATA_TABLE_STATE,
    sort: input.defaults?.sort ?? DEFAULT_DATA_TABLE_STATE.sort,
    pageSize: input.defaults?.pageSize ?? DEFAULT_DATA_TABLE_STATE.pageSize,
  }
  const sizes = input.pageSizes ?? DEFAULT_PAGE_SIZES
  const pageSizes = sizes.includes(defaults.pageSize)
    ? [...sizes]
    : [...sizes, defaults.pageSize].sort((a, b) => a - b)
  return {
    columns,
    extraFilterFields,
    defaults,
    pageSizes,
    prefix: input.prefix ? `${input.prefix}.` : "",
    filterFields: filterFieldsFor({ columns, extraFilterFields }),
  }
}

/**
 * The fields a `FilterBar` offers for these columns: one per column whose
 * `filter` is not `false`, typed from the column's `type`, then each of
 * `extraFilterFields`. A field in `extraFilterFields` replaces a column's
 * field with the same `id`. `DataTable` builds its bar from this; call it
 * yourself to put a `FilterBar` above a list of your own.
 *
 * ```ts
 * const fields = filterFieldsFor(deploymentsTable)
 * // [{ id: "name", label: "Deployment", type: "text" }, { id: "status", type: "enum", options: […] }, …]
 * ```
 */
export function filterFieldsFor<Row>({
  columns = [],
  extraFilterFields = [],
}: {
  columns?: DataTableColumn<Row>[]
  extraFilterFields?: DataTableFilterField[]
}): DataTableFilterField[] {
  const extraIds = new Set(extraFilterFields.map((field) => field.id))
  const fromColumns: DataTableFilterField[] = []
  for (const column of columns) {
    if (column.filter === false || extraIds.has(column.id)) continue
    const settings = typeof column.filter === "object" ? column.filter : {}
    const type =
      typeof column.filter === "string"
        ? column.filter
        : (settings.type ?? DATA_TABLE_DEFAULT_FILTERS[columnType(column)])
    const kind = columnType(column)
    const numeric = kind === "number" || kind === "currency" || kind === "percent"
    fromColumns.push({
      id: column.id,
      label: column.header,
      ...(type === "enum" && column.options ? { options: column.options } : {}),
      // A number filter types and shows its value as the column formats it.
      ...(type === "number" && numeric
        ? {
            ...(kind !== "number" ? { valueType: kind } : {}),
            ...(column.currency ? { currency: column.currency } : {}),
            ...(column.format ? { format: column.format as Intl.NumberFormatOptions } : {}),
          }
        : {}),
      ...settings,
      type,
    })
  }
  return [...fromColumns, ...extraFilterFields]
}

/* ----------------------------------------------------------------- parse */

/**
 * What a page receives as `searchParams` (once awaited), or a
 * `URLSearchParams`, as `useSearchParams()` returns.
 */
export type DataTableSearchParams = URLSearchParams | Record<string, string | string[] | undefined>

/**
 * How date presets resolve. `timeZone` decides which day is today: default
 * `"UTC"`, as `DataTable`'s cells, so the server and the browser agree. Pass
 * the same options to `useDataTableUrlState`.
 */
export type ParseDataTableOptions = ResolveDateRangePresetOptions

function entriesOf(input: DataTableSearchParams): [string, string][] {
  if (input instanceof URLSearchParams) return [...input.entries()]
  const out: [string, string][] = []
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue
    for (const item of Array.isArray(value) ? value : [value]) out.push([key, item])
  }
  return out
}

/** A finite number written plainly. `""`, `"Infinity"` and `"0x10"` are not. */
function toNumber(text: string | undefined): number | undefined {
  if (text === undefined || !/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(text.trim())) return undefined
  const value = Number(text)
  return Number.isFinite(value) ? value : undefined
}

function splitRange(text: string): [string, string] | undefined {
  const at = text.indexOf("..")
  return at > 0 ? [text.slice(0, at), text.slice(at + 2)] : undefined
}

function hasOperator(type: DataTableFilterType, operator: string): operator is DataTableFilterOperator {
  return (DATA_TABLE_FILTER_OPERATORS[type] as readonly string[]).includes(operator)
}

/** One `f.<column>.<operator>` group as a filter, or `undefined` when any part of it is invalid. */
function parseFilter(
  field: DataTableFilterField,
  operator: string,
  values: string[],
  options: ParseDataTableOptions
): DataTableFilter | undefined {
  const column = field.id
  const first = values[0] ?? ""
  if (!hasOperator(field.type, operator)) return undefined

  switch (field.type) {
    case "text":
      if (operator === "is-empty") return { column, type: "text", operator: "is-empty" }
      return first === ""
        ? undefined
        : { column, type: "text", operator: operator as "contains" | "is" | "starts-with", value: first }

    case "number": {
      if (operator === "between") {
        const [low, high] = splitRange(first)?.map(toNumber) ?? []
        if (low === undefined || high === undefined) return undefined
        return { column, type: "number", operator: "between", value: low <= high ? [low, high] : [high, low] }
      }
      const value = toNumber(first)
      return value === undefined
        ? undefined
        : { column, type: "number", operator: operator as "eq" | "neq" | "lt" | "gt", value }
    }

    case "enum": {
      const allowed = field.options?.length ? new Set(field.options.map((option) => option.value)) : undefined
      const value = [...new Set(values)].filter((v) => v !== "" && (!allowed || allowed.has(v)))
      return value.length
        ? { column, type: "enum", operator: operator as "any-of" | "none-of", value }
        : undefined
    }

    case "boolean":
      return first === "true" || first === "false"
        ? { column, type: "boolean", operator: "is", value: first === "true" }
        : undefined

    case "date": {
      if (operator !== "between") {
        return isISODate(first)
          ? { column, type: "date", operator: operator as "before" | "after", value: first }
          : undefined
      }
      const presets = field.presets ?? DATE_RANGE_PRESETS
      const preset = presets.find((item) => presetId(item) === first)
      if (preset !== undefined && (typeof preset === "object" || isDateRangePresetId(preset))) {
        return {
          column,
          type: "date",
          operator: "between",
          preset: first,
          value: resolveDateRangePreset(preset, { ...options, timeZone: options.timeZone ?? "UTC" }),
        }
      }
      const [from, to] = splitRange(first) ?? []
      if (!isISODate(from) || !isISODate(to)) return undefined
      return {
        column,
        type: "date",
        operator: "between",
        value: compareISODates(from, to) <= 0 ? { from, to } : { from: to, to: from },
      }
    }
  }
}

/**
 * Reads a table's state from a page's `searchParams`. It has no
 * `"use client"`, so a Server Component page calls it, fetches with the
 * result, and passes the rows to the table. Anything it cannot read is
 * dropped rather than thrown, because a URL is input: an unknown column or
 * operator, a day that is not an `ISODate`, a `pageSize` outside
 * `pageSizes`, a sort on a column with `sortable: false`.
 *
 * ```tsx
 * // app/deployments/page.tsx
 * import { parseDataTableSearchParams, type DataTableSearchParams } from "@glowitd/ui"
 * import { deploymentsTable } from "@/lib/deployments-table"
 *
 * export default async function Page({ searchParams }: { searchParams: Promise<DataTableSearchParams> }) {
 *   const state = parseDataTableSearchParams(deploymentsTable, await searchParams)
 *   // state: { sort, filters, q, page, pageSize }
 * }
 * ```
 *
 * A date preset stays an id in the URL (`f.created.between=last-30-days`), so
 * a shared link keeps meaning "the last 30 days"; the parser resolves it to
 * days in `timeZone`, default `"UTC"`, and keeps the id as the filter's `preset`.
 */
export function parseDataTableSearchParams<Row>(
  config: DataTableConfig<Row>,
  searchParams: DataTableSearchParams,
  options: ParseDataTableOptions = {}
): DataTableState {
  const { prefix, defaults, pageSizes, columns, filterFields } = config
  const entries = entriesOf(searchParams)
  const get = (key: string) => entries.find(([name]) => name === prefix + key)?.[1]

  const state: DataTableState = { ...defaults, sort: [...defaults.sort], filters: [] }

  const q = get("q")
  if (q !== undefined) state.q = q

  const sort = get("sort")
  if (sort !== undefined) {
    const sortable = new Set(columns.filter((column) => column.sortable !== false).map((column) => column.id))
    const seen = new Set<string>()
    state.sort = []
    for (const part of sort.split(",")) {
      const dot = part.lastIndexOf(".")
      const column = part.slice(0, dot)
      const direction = part.slice(dot + 1)
      if (dot <= 0 || seen.has(column) || !sortable.has(column)) continue
      if (direction !== "asc" && direction !== "desc") continue
      seen.add(column)
      state.sort.push({ column, direction } satisfies DataTableSort)
    }
  }

  const page = toNumber(get("page"))
  if (page !== undefined && Number.isInteger(page) && page >= 1) state.page = page
  const pageSize = toNumber(get("pageSize"))
  if (pageSize !== undefined && pageSizes.includes(pageSize)) state.pageSize = pageSize

  // Group repeated `f.<column>.<operator>` keys, in the order they appear.
  const groups = new Map<string, { column: string; operator: string; values: string[] }>()
  const filterPrefix = `${prefix}f.`
  for (const [key, value] of entries) {
    if (!key.startsWith(filterPrefix)) continue
    const rest = key.slice(filterPrefix.length)
    const dot = rest.lastIndexOf(".")
    if (dot <= 0) continue
    const group = groups.get(rest) ?? { column: rest.slice(0, dot), operator: rest.slice(dot + 1), values: [] }
    group.values.push(value)
    groups.set(rest, group)
  }
  const fields = new Map(filterFields.map((field) => [field.id, field]))
  for (const { column, operator, values } of groups.values()) {
    const field = fields.get(column)
    const filter = field && parseFilter(field, operator, values, options)
    if (filter) state.filters.push(filter)
  }

  return state
}

/* ----------------------------------------------------------------- write */

/** A filter's values as the URL holds them. */
function encodeFilter(filter: DataTableFilter): string[] {
  switch (filter.type) {
    case "text":
      return [filter.operator === "is-empty" ? "" : filter.value]
    case "number":
      return [filter.operator === "between" ? `${filter.value[0]}..${filter.value[1]}` : String(filter.value)]
    case "enum":
      return filter.value
    case "boolean":
      return [String(filter.value)]
    case "date":
      if (filter.operator !== "between") return [filter.value]
      return [filter.preset ?? `${filter.value.from}..${filter.value.to}`]
  }
}

const sortText = (sort: DataTableSort[]) => sort.map((entry) => `${entry.column}.${entry.direction}`).join(",")

/**
 * The state as URL search parameters, as `parseDataTableSearchParams` reads
 * them: the inverse of the parser. `useDataTableUrlState` writes the URL with
 * it; call it yourself for a link to a filtered list. Pass the current
 * parameters as `base` to keep the page's other keys: the table's own are
 * replaced. A value equal to its default is left out.
 *
 * ```ts
 * const params = toDataTableSearchParams(deploymentsTable, {
 *   ...deploymentsTable.defaults,
 *   filters: [{ column: "status", type: "enum", operator: "any-of", value: ["failed"] }],
 * })
 * const href = `/deployments?${params}` // "/deployments?f.status.any-of=failed"
 * ```
 */
export function toDataTableSearchParams<Row>(
  config: DataTableConfig<Row>,
  state: DataTableState,
  base?: DataTableSearchParams
): URLSearchParams {
  const { prefix: p, defaults } = config
  const params = new URLSearchParams()
  const own = new Set([`${p}q`, `${p}sort`, `${p}page`, `${p}pageSize`])
  for (const [key, value] of base ? entriesOf(base) : []) {
    if (!own.has(key) && !key.startsWith(`${p}f.`)) params.append(key, value)
  }

  if (state.q) params.set(`${p}q`, state.q)
  const sort = sortText(state.sort)
  // An empty `sort=` says "unsorted" when the default sort is not.
  if (sort !== sortText(defaults.sort)) params.set(`${p}sort`, sort)
  if (state.page !== 1) params.set(`${p}page`, String(state.page))
  if (state.pageSize !== defaults.pageSize) params.set(`${p}pageSize`, String(state.pageSize))
  for (const filter of state.filters) {
    for (const value of encodeFilter(filter)) params.append(`${p}f.${filter.column}.${filter.operator}`, value)
  }
  return params
}
