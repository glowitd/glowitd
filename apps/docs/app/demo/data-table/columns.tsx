// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// No "use client". The server page imports these columns to tell the URL
// parser each filter's type; the client table imports the same array to
// render. A `cell` function here must not use hooks, or the server import
// breaks. That is the only rule that makes one column list work for both.

import { filterFieldsFor, type DataTableColumn, type DataTableOption, type FilterField } from "@glowitd/ui"

export type Deployment = {
  id: string
  project: string
  branch: string
  status: "ready" | "building" | "queued" | "failed" | "canceled"
  author: { name: string }
  region: string
  duration: number
  cost: number
  cacheHit: number
  created: string // ISODate
  updated: string // ISO datetime
  production: boolean
  notes: string
}

export const STATUS_OPTIONS: DataTableOption[] = [
  { value: "ready", label: "Ready", variant: "success" },
  { value: "building", label: "Building", variant: "info" },
  { value: "queued", label: "Queued", variant: "warning" },
  { value: "failed", label: "Failed", variant: "destructive" },
  { value: "canceled", label: "Canceled", variant: "muted" },
]

export const REGION_OPTIONS: DataTableOption[] = ["iad1", "sfo1", "fra1", "lhr1", "hnd1", "syd1"].map((r) => ({
  value: r,
  label: r,
}))

export const PEOPLE = ["Sam Rivera", "Priya Shah", "Alex Kim", "Jo Okafor", "Mia Novak", "Luis Ortega"]

export const columns: DataTableColumn<Deployment>[] = [
  { id: "id", header: "Deployment", type: "text", width: 140, searchable: true, primary: true, sortable: false, filter: false, hideable: false },
  { id: "project", header: "Project", type: "text", width: 170, searchable: true, editor: "text" },
  { id: "branch", header: "Branch", type: "text", width: 170, searchable: true, cell: ({ value }) => <code className="font-mono text-xs">{String(value)}</code> },
  { id: "status", header: "Status", type: "status", options: STATUS_OPTIONS, editor: "select", groupable: true },
  {
    id: "author",
    header: "Author",
    type: "user",
    options: PEOPLE.map((p) => ({ value: p, label: p })),
    groupable: true,
  },
  { id: "region", header: "Region", type: "text", filter: "enum", options: REGION_OPTIONS, width: 100, groupable: true, editor: "combobox" },
  { id: "duration", header: "Build (s)", type: "number", aggregate: "mean", editor: "number" },
  { id: "cost", header: "Cost", type: "currency", currency: "USD", aggregate: "sum" },
  { id: "cacheHit", header: "Cache hit", type: "percent", aggregate: "mean" },
  { id: "created", header: "Created", type: "date", editor: "date" },
  { id: "updated", header: "Updated", type: "datetime", hidden: true },
  { id: "production", header: "Production", type: "boolean", editor: "checkbox", width: 110 },
]

/** What the server-side parser needs: each filterable column's id and filter type. */
export const SORTABLE = columns.filter((c) => c.sortable !== false).map((c) => c.id)

export const PAGE_SIZES = [10, 25, 50, 100]

/** "Started by me": a filter that matches no column, so the app applies it (decision 16). */
export const EXTRA_FIELDS: FilterField[] = [{ id: "mine", label: "Started by me", type: "boolean" }]

/**
 * The parser options. The server page and the client hook must pass the same
 * ones, or they read the URL differently: a shared module is the only place
 * both can import from.
 */
export const URL_OPTIONS = {
  fields: [...filterFieldsFor(columns), ...EXTRA_FIELDS],
  sortable: SORTABLE,
  pageSizes: PAGE_SIZES,
  defaults: { sort: [{ column: "created", direction: "desc" as const }] },
}
