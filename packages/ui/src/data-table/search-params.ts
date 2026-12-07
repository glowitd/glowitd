// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// No "use client": a Server Component page calls `parseDataTableSearchParams`
// to fetch with the table's state before anything renders.
//
// URL shape (every key optional, all prefixed with `prefix` when given):
//   q=checkout
//   sort=size.desc,name.asc
//   page=2&size=50
//   cursor=opaque
//   f.status.any-of=running&f.status.any-of=failed     (repeat for lists)
//   f.size.between=10..200
//   f.created.between=last-7-days                       (a preset id)
//   f.created.between=2026-01-01..2026-01-31
//   f.created.after=2026-01-01
//   f.archived.is=true
//   f.name.is-empty=
//
// Repeated keys rather than a joined list, so values never need escaping
// beyond what URLSearchParams already does.

import {
  isDateRangePresetId,
  isISODate,
  resolveDateRangePreset,
  type ResolveDateRangePresetOptions,
} from "../lib/dates"
import {
  DEFAULT_DATA_TABLE_STATE,
  type DataTableState,
  type FilterField,
  type FilterType,
  type FilterValue,
  type SortDirection,
} from "./types"

/** What Next passes a page: `await props.searchParams`. */
export type SearchParamsRecord = Record<string, string | string[] | undefined>

export type ParseDataTableOptions = {
  /**
   * The filterable fields, so each filter's value is read as its type. Without
   * it, only fields whose operator names one type unambiguously are kept.
   */
  fields?: Pick<FilterField, "id" | "type">[]
  /** Sortable column ids. A sort on any other id is dropped. */
  sortable?: string[]
  defaults?: Partial<DataTableState>
  /** Page sizes allowed. A `size` outside them falls back to the default. */
  pageSizes?: number[]
  /** For two tables on one page: `prefix="deploys"` reads `deploys.sort`. */
  prefix?: string
  /** How presets resolve: today's zone and the week start. */
  dates?: ResolveDateRangePresetOptions
}

const OPERATORS: Record<FilterType, readonly string[]> = {
  text: ["contains", "is", "starts-with", "is-empty"],
  number: ["eq", "neq", "lt", "gt", "between"],
  enum: ["any-of", "none-of"],
  date: ["before", "after", "between"],
  boolean: ["is"],
}

function toEntries(input: SearchParamsRecord | URLSearchParams): [string, string][] {
  if (input instanceof URLSearchParams) return [...input.entries()]
  const out: [string, string][] = []
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue
    for (const v of Array.isArray(value) ? value : [value]) out.push([key, v])
  }
  return out
}

function parseFilter(
  column: string,
  operator: string,
  values: string[],
  type: FilterType | undefined,
  dates?: ResolveDateRangePresetOptions
): FilterValue | undefined {
  const first = values[0] ?? ""
  // Without a field list, infer the type from operators that only one type has.
  const t =
    type ??
    (["any-of", "none-of"].includes(operator)
      ? "enum"
      : ["eq", "neq", "lt", "gt"].includes(operator)
        ? "number"
        : ["before", "after"].includes(operator)
          ? "date"
          : ["contains", "starts-with", "is-empty"].includes(operator)
            ? "text"
            : undefined)
  if (!t || !OPERATORS[t].includes(operator)) return undefined

  switch (t) {
    case "text":
      return { column, type: "text", operator: operator as "contains", value: first }
    case "enum":
      return values.length
        ? { column, type: "enum", operator: operator as "any-of", value: values.filter(Boolean) }
        : undefined
    case "boolean":
      return first === "true" || first === "false"
        ? { column, type: "boolean", operator: "is", value: first === "true" }
        : undefined
    case "number": {
      if (operator === "between") {
        const [a, b] = first.split("..").map(Number)
        return Number.isFinite(a) && Number.isFinite(b)
          ? { column, type: "number", operator: "between", value: [a!, b!] }
          : undefined
      }
      const n = Number(first)
      return first !== "" && Number.isFinite(n)
        ? { column, type: "number", operator: operator as "eq", value: n }
        : undefined
    }
    case "date": {
      if (operator === "between") {
        if (isDateRangePresetId(first)) {
          return {
            column,
            type: "date",
            operator: "between",
            preset: first,
            value: resolveDateRangePreset(first, dates),
          }
        }
        const [from, to] = first.split("..")
        return isISODate(from) && isISODate(to)
          ? { column, type: "date", operator: "between", value: { from, to } }
          : undefined
      }
      return isISODate(first)
        ? { column, type: "date", operator: operator as "before", value: first }
        : undefined
    }
  }
}

/**
 * Reads a `DataTableState` from a page's `searchParams`. Runs on the server:
 * call it in the page, fetch with the result, and pass the rows to the table.
 * Anything malformed is dropped rather than thrown, because a URL is input.
 */
export function parseDataTableSearchParams(
  searchParams: SearchParamsRecord | URLSearchParams,
  options: ParseDataTableOptions = {}
): DataTableState {
  const { fields, sortable, defaults, pageSizes, prefix, dates } = options
  const base = { ...DEFAULT_DATA_TABLE_STATE, ...defaults }
  const p = prefix ? `${prefix}.` : ""
  const entries = toEntries(searchParams)
  const get = (key: string) => entries.find(([k]) => k === p + key)?.[1]

  const state: DataTableState = { ...base, sort: [...base.sort], filters: [...base.filters] }

  const q = get("q")
  if (q !== undefined) state.q = q

  const sort = get("sort")
  if (sort !== undefined) {
    state.sort = sort
      .split(",")
      .map((part) => {
        const [column = "", direction] = part.split(".")
        return { column, direction: direction as SortDirection }
      })
      .filter(
        (s) =>
          s.column &&
          (s.direction === "asc" || s.direction === "desc") &&
          (!sortable || sortable.includes(s.column))
      )
  }

  const page = Number(get("page"))
  if (Number.isInteger(page) && page >= 1) state.page = page
  const size = Number(get("size"))
  if (Number.isInteger(size) && size >= 1 && (!pageSizes || pageSizes.includes(size))) state.pageSize = size

  const cursor = get("cursor")
  if (cursor) state.cursor = cursor

  // Group repeated `f.<column>.<operator>` keys.
  const groups = new Map<string, { column: string; operator: string; values: string[] }>()
  for (const [key, value] of entries) {
    if (!key.startsWith(`${p}f.`)) continue
    const rest = key.slice(p.length + 2)
    const dot = rest.lastIndexOf(".")
    if (dot <= 0) continue
    const column = rest.slice(0, dot)
    const operator = rest.slice(dot + 1)
    const group = groups.get(rest) ?? { column, operator, values: [] }
    group.values.push(value)
    groups.set(rest, group)
  }
  const filters: FilterValue[] = []
  for (const { column, operator, values } of groups.values()) {
    const field = fields?.find((f) => f.id === column)
    if (fields && !field) continue
    const filter = parseFilter(column, operator, values, field?.type, dates)
    if (filter) filters.push(filter)
  }
  if (groups.size) state.filters = filters

  return state
}

/** The filter's URL value, as `parseDataTableSearchParams` reads it. */
export function encodeFilterValue(filter: FilterValue): string[] {
  switch (filter.type) {
    case "enum":
      return filter.value
    case "number":
      return [filter.operator === "between" ? `${filter.value[0]}..${filter.value[1]}` : String(filter.value)]
    case "date":
      if (filter.operator === "between") {
        return [filter.preset ?? `${filter.value.from}..${filter.value.to}`]
      }
      return [filter.value]
    case "boolean":
      return [String(filter.value)]
    case "text":
      return [filter.value]
  }
}

/**
 * Writes `state` into `params`, removing the table's own keys first so other
 * parameters on the page survive. Values equal to the defaults are left out,
 * so a fresh table has a clean URL.
 */
export function writeDataTableSearchParams(
  params: URLSearchParams,
  state: Partial<DataTableState>,
  { prefix, defaults }: { prefix?: string; defaults?: Partial<DataTableState> } = {}
): URLSearchParams {
  const p = prefix ? `${prefix}.` : ""
  const base = { ...DEFAULT_DATA_TABLE_STATE, ...defaults }
  const next = new URLSearchParams(params)
  if ("filters" in state) for (const key of [...next.keys()]) if (key.startsWith(`${p}f.`)) next.delete(key)
  for (const key of ["q", "sort", "page", "size", "cursor"] as const) {
    const field = key === "size" ? "pageSize" : key
    if (field in state) next.delete(p + key)
  }

  if (state.q) next.set(`${p}q`, state.q)
  if (state.sort && state.sort.length) {
    const s = state.sort.map((x) => `${x.column}.${x.direction}`).join(",")
    if (s !== base.sort.map((x) => `${x.column}.${x.direction}`).join(",")) next.set(`${p}sort`, s)
  }
  if (state.page && state.page !== base.page) next.set(`${p}page`, String(state.page))
  if (state.pageSize && state.pageSize !== base.pageSize) next.set(`${p}size`, String(state.pageSize))
  if (state.cursor) next.set(`${p}cursor`, state.cursor)
  for (const filter of state.filters ?? []) {
    for (const value of encodeFilterValue(filter)) next.append(`${p}f.${filter.column}.${filter.operator}`, value)
  }
  return next
}
