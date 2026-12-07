// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// A fake backend: 1,240 deployments in memory, queried the way a real API
// would be, with an artificial delay so pending states are visible.
// Server-only by use, not by directive.

import { matchesFilter, type DataTableState, type FilterValue } from "@glowitd/ui"

import { PEOPLE, REGION_OPTIONS, STATUS_OPTIONS, type Deployment } from "./columns"

const PROJECTS = ["checkout-service", "marketing-site", "billing-api", "search-worker", "docs", "auth-gateway", "media-proxy"]
const BRANCHES = ["main", "feat/pricing", "fix/index", "feat/apple-pay", "chore/deps", "feat/sso", "fix/timeout"]

/** A seeded generator, so the server and every reload see the same rows. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function make(count: number): Deployment[] {
  const r = rng(42)
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!
  const start = Date.UTC(2026, 11, 5, 12)
  return Array.from({ length: count }, (_, i) => {
    const created = new Date(start - Math.floor(r() * 120) * 86_400_000 - Math.floor(r() * 86_400_000))
    return {
      id: `dpl_${(100000 + i * 7919).toString(36)}`,
      project: pick(PROJECTS),
      branch: pick(BRANCHES),
      status: pick(STATUS_OPTIONS).value as Deployment["status"],
      author: { name: pick(PEOPLE) },
      region: pick(REGION_OPTIONS).value,
      duration: Math.round(20 + r() * 400),
      cost: Math.round(r() * 5000) / 100,
      cacheHit: Math.round(r() * 1000) / 1000,
      created: created.toISOString().slice(0, 10),
      updated: new Date(created.getTime() + Math.floor(r() * 3_600_000)).toISOString(),
      production: r() > 0.7,
      notes: "",
    }
  })
}

// Module state survives between requests in `next dev`, which is enough for a demo.
const store: { rows: Deployment[] } = (globalThis as { __dtStore?: { rows: Deployment[] } }).__dtStore ?? { rows: make(1240) }
;(globalThis as { __dtStore?: { rows: Deployment[] } }).__dtStore = store

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function value(row: Deployment, column: string): unknown {
  const v = (row as unknown as Record<string, unknown>)[column]
  return v && typeof v === "object" && "name" in v ? (v as { name: string }).name : v
}

/** "Owner is me": a filter that matches no column, added through `extraFilterFields`. */
function matchesExtra(row: Deployment, filter: FilterValue) {
  if (filter.column === "mine" && filter.type === "boolean") return (row.author.name === "Sam Rivera") === filter.value
  return true
}

export function filterRows(rows: Deployment[], state: Pick<DataTableState, "filters" | "q">) {
  const q = state.q.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (!q || [row.id, row.project, row.branch].some((s) => s.toLowerCase().includes(q))) &&
      state.filters.every((f) => (f.column === "mine" ? matchesExtra(row, f) : matchesFilter(value(row, f.column), f)))
  )
}

function sortRows(rows: Deployment[], sort: DataTableState["sort"]) {
  if (!sort.length) return rows
  return [...rows].sort((a, b) => {
    for (const s of sort) {
      const x = value(a, s.column) as string | number
      const y = value(b, s.column) as string | number
      if (x === y) continue
      const c = x < y ? -1 : 1
      return s.direction === "asc" ? c : -c
    }
    return 0
  })
}

/** Offset paging, as `pagination="pages"` reports it. */
export async function queryDeployments(state: DataTableState, { delay = 400 } = {}) {
  await sleep(delay)
  const matching = sortRows(filterRows(store.rows, state), state.sort)
  const start = (state.page - 1) * state.pageSize
  return { rows: matching.slice(start, start + state.pageSize), total: matching.length }
}

/** Cursor paging: the cursor is the next offset, base-36, opaque to Glow. */
export async function queryDeploymentsByCursor(state: DataTableState, { delay = 400 } = {}) {
  await sleep(delay)
  const matching = sortRows(filterRows(store.rows, state), state.sort)
  const start = state.cursor ? parseInt(state.cursor, 36) : 0
  const rows = matching.slice(start, start + state.pageSize)
  const next = start + state.pageSize < matching.length ? (start + state.pageSize).toString(36) : null
  return { rows, nextCursor: next }
}

export function allDeployments(count?: number) {
  return count ? store.rows.slice(0, count) : store.rows
}

export function updateDeploymentRow(id: string, column: string, value: unknown) {
  const row = store.rows.find((r) => r.id === id)
  if (!row) throw new Error(`No deployment ${id}`)
  ;(row as unknown as Record<string, unknown>)[column] = value
}

export function cancelWhere(ids: string[] | { filters: FilterValue[]; q: string; except: string[] }) {
  const targets = Array.isArray(ids)
    ? store.rows.filter((r) => ids.includes(r.id))
    : filterRows(store.rows, ids).filter((r) => !ids.except.includes(r.id))
  let n = 0
  for (const row of targets) {
    if (row.status === "building" || row.status === "queued") {
      row.status = "canceled"
      n++
    }
  }
  return n
}

/** Build steps: the children a server-mode row loads on expand. */
export async function stepsFor(id: string): Promise<Deployment[]> {
  await sleep(300)
  const parent = store.rows.find((r) => r.id === id)
  if (!parent) return []
  return ["install", "build", "upload"].map((step, i) => ({
    ...parent,
    id: `${id}/${step}`,
    project: step,
    duration: Math.round(parent.duration / 3) + i,
    cost: Math.round((parent.cost / 3) * 100) / 100,
  }))
}
