// Shared fixtures for the DataTable and FilterBar stories: seeded deployments,
// their columns, the shared config, and a mock API that filters, sorts and
// pages them after a delay, as an app's server would.

import { CopyIcon, ExternalLinkIcon, RotateCcwIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { defineDataTable } from "../../src/lib/data-table-config"
import {
  DATA_TABLE_LABELS,
  applyClientQuery,
  type DataTableColumn,
  type DataTableRowAction,
  type DataTableState,
  type DataTableUser,
} from "../../src/lib/data-table-model"

export type Deployment = {
  id: string
  name: string
  branch: string
  status: "ready" | "building" | "queued" | "failed" | "cancelled"
  author: DataTableUser
  size: number
  cost: number
  coverage: number
  production: boolean
  released: string
  created: string
}

const PEOPLE: DataTableUser[] = [
  { name: "Sam Rivera" },
  { name: "Priya Shah" },
  { name: "Jonas Berg" },
  { name: "Ama Mensah" },
  { name: "Li Wei" },
]
const SERVICES = ["checkout", "web-storefront", "image-worker", "search-api", "billing", "auth-gateway", "docs"]
const BRANCHES = ["main", "release/2.4", "fix/cart-totals", "feat/new-nav", "chore/deps"]
const STATUSES: Deployment["status"][] = ["ready", "ready", "ready", "building", "queued", "failed", "cancelled"]

/** A fixed pseudo-random sequence, so every snapshot gets the same rows. */
function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

export function makeDeployments(count: number): Deployment[] {
  const random = seeded(42)
  const start = Date.UTC(2026, 11, 5, 18, 0)
  return Array.from({ length: count }, (_, index) => {
    const created = new Date(start - Math.floor(random() * 60 * 24 * 60) * 60_000)
    const service = SERVICES[index % SERVICES.length]!
    return {
      id: `dpl_${String(index + 1).padStart(4, "0")}`,
      name: `${service}-${(index + 1).toString(36).padStart(3, "0")}`,
      branch: BRANCHES[Math.floor(random() * BRANCHES.length)]!,
      status: STATUSES[Math.floor(random() * STATUSES.length)]!,
      author: PEOPLE[Math.floor(random() * PEOPLE.length)]!,
      size: Math.round(random() * 4800 + 120) / 10,
      cost: Math.round(random() * 9000) / 100,
      coverage: Math.round(random() * 1000) / 1000,
      production: random() > 0.6,
      released: created.toISOString().slice(0, 10),
      created: created.toISOString(),
    }
  })
}

export const DEPLOYMENTS = makeDeployments(137)

export const STATUS_OPTIONS = [
  { value: "ready", label: "Ready", variant: "success" },
  { value: "building", label: "Building", variant: "info" },
  { value: "queued", label: "Queued", variant: "warning" },
  { value: "failed", label: "Failed", variant: "destructive" },
  { value: "cancelled", label: "Cancelled", variant: "muted" },
] as const

export const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", searchable: true, width: 220 },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS] },
  { id: "branch", header: "Branch", searchable: true, width: 170 },
  { id: "author", header: "Author", type: "user", width: 180 },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 } },
  { id: "created", header: "Created", type: "datetime" },
]

export const ALL_TYPES: DataTableColumn<Deployment>[] = [
  { id: "name", header: "text", width: 200 },
  { id: "size", header: "number", type: "number", format: { maximumFractionDigits: 1 } },
  { id: "cost", header: "currency", type: "currency", currency: "USD" },
  { id: "coverage", header: "percent", type: "percent" },
  { id: "released", header: "date", type: "date" },
  { id: "created", header: "datetime", type: "datetime" },
  { id: "production", header: "boolean", type: "boolean" },
  { id: "status", header: "status (badge)", type: "status", options: [...STATUS_OPTIONS] },
  {
    id: "statusDot",
    header: "status (dot)",
    type: "status",
    accessor: "status",
    statusDisplay: "dot",
    options: [...STATUS_OPTIONS],
  },
  { id: "author", header: "user", type: "user" },
]

export function actionsFor(row: Deployment): DataTableRowAction[] {
  return [
    { label: "Open", icon: <ExternalLinkIcon />, href: `/deployments/${row.id}` },
    { label: "Copy ID", icon: <CopyIcon />, onSelect: () => toast.success(`Copied ${row.id}`) },
    {
      label: "Redeploy",
      icon: <RotateCcwIcon />,
      disabled: row.status === "building" || row.status === "queued",
      onSelect: () => toast(`Redeploying ${row.name}`),
    },
    "separator",
    {
      label: "Delete",
      icon: <Trash2Icon />,
      destructive: true,
      onSelect: () => toast.error(`Deleted ${row.name}`),
    },
  ]
}

/* ------------------------------------------------------- the shared config */

/**
 * What an app would put in `lib/deployments-table.ts`, with no "use client":
 * one field of every filter type, and "Owner", which matches no column.
 */
export const deploymentsTable = defineDataTable<Deployment>({
  columns: [
    { id: "name", header: "Deployment", searchable: true, width: 220 },
    { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS] },
    { id: "branch", header: "Branch", searchable: true, width: 170 },
    { id: "author", header: "Author", type: "user", width: 180, filter: false },
    { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 } },
    { id: "production", header: "Production", type: "boolean" },
    { id: "created", header: "Created", type: "datetime" },
  ],
  extraFilterFields: [
    {
      id: "owner",
      label: "Owner",
      type: "enum",
      options: [
        { value: "me", label: "Me (Sam Rivera)" },
        { value: "others", label: "Someone else" },
      ],
    },
  ],
  defaults: { sort: [{ column: "created", direction: "desc" }], pageSize: 10 },
  pageSizes: [10, 25, 50],
})

/* ------------------------------------------------------------ the mock API */

export const SERVER_ROWS = makeDeployments(1240)

const ME = "Sam Rivera"

/**
 * A stand-in for the app's API: filters, searches, sorts and pages `rows` as
 * a database would, after `delay` ms. "Owner" matches no column, so it is
 * applied here, as an app applies its extra fields.
 */
export function queryDeployments(
  state: DataTableState,
  { rows = SERVER_ROWS, delay = 400 }: { rows?: Deployment[]; delay?: number } = {}
): Promise<{ rows: Deployment[]; total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let matching = applyClientQuery(rows, deploymentsTable.columns, state, {
        locale: "en-US",
        timeZone: "UTC",
        labels: DATA_TABLE_LABELS,
      })
      for (const filter of state.filters) {
        if (filter.column !== "owner" || filter.type !== "enum") continue
        const mine = (row: Deployment) => (row.author.name === ME ? "me" : "others")
        matching = matching.filter((row) => filter.value.includes(mine(row)) === (filter.operator === "any-of"))
      }
      for (const { column, direction } of [...state.sort].reverse()) {
        const key = column as keyof Deployment
        matching = [...matching].sort((a, b) => {
          const left = key === "author" ? a.author.name : a[key]
          const right = key === "author" ? b.author.name : b[key]
          const order = left < right ? -1 : left > right ? 1 : 0
          return direction === "asc" ? order : -order
        })
      }
      const start = (state.page - 1) * state.pageSize
      resolve({ rows: matching.slice(start, start + state.pageSize), total: matching.length })
    }, delay)
  })
}

/** One batch from a cursor API: the rows, the cursor for the next batch (`null` at the end), and the total. */
export type DeploymentBatch = { rows: Deployment[]; nextCursor: string | null; total: number }

/**
 * A stand-in for a cursor API: the batch after `cursor` for `state`'s sort,
 * filters and search, `state.pageSize` rows long. The cursor is opaque to the
 * table; here it is an offset. `fail` makes the call reject, as a network
 * error would.
 */
export function queryDeploymentsAfter(
  state: DataTableState,
  cursor: string | null,
  { delay = 400, fail = false }: { delay?: number; fail?: boolean } = {}
): Promise<DeploymentBatch> {
  const offset = cursor ? Number(cursor) : 0
  return queryDeployments({ ...state, page: Math.floor(offset / state.pageSize) + 1 }, { delay }).then(
    ({ rows, total }) => {
      if (fail) throw new Error("The deployments API did not answer.")
      const end = offset + rows.length
      return { rows, total, nextCursor: end < total ? String(end) : null }
    }
  )
}
