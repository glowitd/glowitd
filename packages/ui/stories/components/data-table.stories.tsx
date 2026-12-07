import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { CopyIcon, ExternalLinkIcon, RotateCcwIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { EmptyState } from "../../src/components/empty-state"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../../src/components/sheet"
import {
  DEFAULT_DATA_TABLE_STATE,
  type DataTableColumn,
  type DataTableRowAction,
  type DataTableSelection,
  type DataTableState,
  type DataTableUser,
} from "../../src/lib/data-table-model"

const meta: Meta = { title: "Components/DataTable", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A 390 px phone, the width the docs are checked at. */
const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

/* ---------------------------------------------------------------- fixtures */

type Deployment = {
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

function makeDeployments(count: number): Deployment[] {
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

const DEPLOYMENTS = makeDeployments(137)

const STATUS_OPTIONS = [
  { value: "ready", label: "Ready", variant: "success" },
  { value: "building", label: "Building", variant: "info" },
  { value: "queued", label: "Queued", variant: "warning" },
  { value: "failed", label: "Failed", variant: "destructive" },
  { value: "cancelled", label: "Cancelled", variant: "muted" },
] as const

const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", searchable: true, width: 220 },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS] },
  { id: "branch", header: "Branch", searchable: true, width: 170 },
  { id: "author", header: "Author", type: "user", width: 180 },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 } },
  { id: "created", header: "Created", type: "datetime" },
]

const ALL_TYPES: DataTableColumn<Deployment>[] = [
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

function actionsFor(row: Deployment): DataTableRowAction[] {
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

function describe(selection: DataTableSelection<Deployment>): string {
  return selection.all
    ? `all ${selection.count} matching (except ${selection.except.length})`
    : selection.ids.join(", ")
}

function bulkActions(
  selection: DataTableSelection<Deployment>,
  { clearSelection }: { clearSelection: () => void }
) {
  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          toast(`Redeploying ${describe(selection)}`)
          clearSelection()
        }}
      >
        <RotateCcwIcon /> Redeploy
      </Button>
      <Button
        size="sm"
        variant="destructive"
        onClick={() => {
          toast.error(`Deleted ${describe(selection)}`)
          clearSelection()
        }}
      >
        <Trash2Icon /> Delete
      </Button>
    </>
  )
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl">{children}</div>
}

/* ------------------------------------------------------------- client mode */

/**
 * Client mode: the table holds all 137 rows and sorts and pages them itself.
 * Click a header to sort, Shift-click to add a column to the sort. Tick rows,
 * or Shift-click a second checkbox to tick a range; the bulk-action bar
 * floats at the bottom. Each row is a link, with actions in its "⋯" menu and
 * on right-click.
 */
export const ClientMode: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        selectable
        defaultState={{ pageSize: 10, sort: [{ column: "created", direction: "desc" }] }}
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        bulkActions={bulkActions}
      />
    </Frame>
  ),
}

/** Every column type, with the default formatting for `en-US` in UTC, and an empty cell in each. */
export const ColumnTypes: Story = {
  render: () => {
    const rows: Deployment[] = [
      ...DEPLOYMENTS.slice(0, 5).map((row, index) => ({ ...row, production: index % 2 === 0 })),
      {
        id: "dpl_empty",
        name: "",
        branch: "",
        status: "" as Deployment["status"],
        author: null as unknown as DataTableUser,
        size: null as unknown as number,
        cost: null as unknown as number,
        coverage: null as unknown as number,
        production: false,
        released: "",
        created: "",
      },
    ]
    return (
      <Frame>
        <DataTable mode="client" aria-label="Column types" columns={ALL_TYPES} rows={rows} rowId="id" pagination={false} />
      </Frame>
    )
  },
}

/** The same columns in German, in Berlin's time zone, with the table's strings translated. */
export const LocaleAndTimeZone: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Bereitstellungen"
        columns={ALL_TYPES.map((column) =>
          column.type === "currency" ? { ...column, currency: "EUR" } : column
        )}
        rows={DEPLOYMENTS}
        rowId="id"
        locale="de-DE"
        timeZone="Europe/Berlin"
        defaultState={{ pageSize: 10 }}
        labels={{
          rowsPerPage: "Zeilen pro Seite",
          rowRange: "{from}–{to} von {total}",
          pageOf: "Seite {page} von {pageCount}",
          firstPage: "Erste Seite",
          previousPage: "Vorherige Seite",
          nextPage: "Nächste Seite",
          lastPage: "Letzte Seite",
          yes: "Ja",
          no: "Nein",
        }}
      />
    </Frame>
  ),
}

/* ------------------------------------------------------------- server mode */

/** A stand-in for the app's API: filters, sorts and pages 1,240 rows after 400 ms. */
const SERVER_ROWS = makeDeployments(1240)

function fetchDeployments(state: DataTableState): Promise<{ rows: Deployment[]; total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const term = state.q.trim().toLowerCase()
      let rows = term
        ? SERVER_ROWS.filter((row) => `${row.name} ${row.branch}`.toLowerCase().includes(term))
        : SERVER_ROWS
      for (const { column, direction } of [...state.sort].reverse()) {
        const key = column as keyof Deployment
        rows = [...rows].sort((a, b) => {
          const left = key === "author" ? a.author.name : a[key]
          const right = key === "author" ? b.author.name : b[key]
          const order = left < right ? -1 : left > right ? 1 : 0
          return direction === "asc" ? order : -order
        })
      }
      const start = (state.page - 1) * state.pageSize
      resolve({ rows: rows.slice(start, start + state.pageSize), total: rows.length })
    }, 400)
  })
}

function ServerDemo({ initial }: { initial?: Partial<DataTableState> }) {
  const [state, setState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, ...initial })
  const [data, setData] = React.useState<{ rows: Deployment[]; total: number } | null>(null)
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    let current = true
    startTransition(async () => {
      const result = await fetchDeployments(state)
      if (current) startTransition(() => setData(result))
    })
    return () => {
      current = false
    }
  }, [state])

  return (
    <div className="grid gap-3">
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={data?.rows ?? []}
        rowCount={data?.total}
        rowId="id"
        state={state}
        onStateChange={setState}
        loading={data === null}
        isPending={isPending}
        selectable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        bulkActions={bulkActions}
      />
      <p className="text-muted-foreground font-mono text-xs">state: {JSON.stringify(state)}</p>
    </div>
  )
}

/**
 * Server mode against a mock API of 1,240 rows with a 400 ms delay. The table
 * reports each sort and page change; the story fetches and passes back one
 * page and `rowCount`. Skeleton rows show on the first load only; after that
 * the rows fade under a progress bar. Tick the header checkbox, then
 * "Select all 1,240 matching": the bulk actions get the query, not the ids.
 */
export const ServerMode: Story = {
  render: () => (
    <Frame>
      <ServerDemo />
    </Frame>
  ),
}

/* --------------------------------------------------------------- selection */

function SelectionDemo() {
  const [last, setLast] = React.useState("")
  return (
    <div className="grid gap-3">
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        selectable
        defaultState={{ pageSize: 10 }}
        bulkActions={(selection, { clearSelection }) => (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLast(JSON.stringify(selection.all ? selection : selection.ids))}
            >
              Show selection
            </Button>
            <Button size="sm" variant="outline" onClick={clearSelection}>
              Done
            </Button>
          </>
        )}
      />
      <p className="text-muted-foreground font-mono text-xs">selection: {last || "–"}</p>
    </div>
  )
}

/**
 * Selection with bulk actions. Shift-click a second checkbox to tick every
 * row between. Ticking the header checkbox selects the page and offers every
 * matching row; the bar's count is announced to screen readers.
 */
export const SelectionWithBulkActions: Story = {
  render: () => (
    <Frame>
      <SelectionDemo />
    </Frame>
  ),
}

/* ------------------------------------------------------- actions and links */

/**
 * Row actions are data, so the same list fills the "⋯" menu and the
 * right-click menu. A row whose list is empty has neither, and keeps the
 * browser's own right-click menu: here, every cancelled deployment.
 */
export const RowActions: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS.slice(0, 8)}
        rowId="id"
        pagination={false}
        rowActions={(row) => (row.status === "cancelled" ? [] : actionsFor(row))}
      />
    </Frame>
  ),
}

/**
 * `rowHref` makes the primary column's cell a link stretched over the row, so
 * the whole row clicks through, and middle-click and Cmd-click open a tab.
 * The checkbox and the "⋯" button keep their own clicks.
 */
export const RowLinks: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS.slice(0, 8)}
        rowId="id"
        pagination={false}
        selectable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
      />
    </Frame>
  ),
}

function RowClickDemo() {
  const [open, setOpen] = React.useState<Deployment | null>(null)
  return (
    <>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS.slice(0, 8)}
        rowId="id"
        pagination={false}
        onRowClick={setOpen}
      />
      <Sheet open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{open?.name}</SheetTitle>
            <SheetDescription>
              {open?.branch}, by {open?.author.name}
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </>
  )
}

/** `onRowClick` makes the primary cell a button stretched over the row, for rows that open a sheet. */
export const RowClick: Story = {
  render: () => (
    <Frame>
      <RowClickDemo />
    </Frame>
  ),
}

/* ------------------------------------------------------------------ states */

/** The first load: skeleton rows, `aria-busy`, and "Loading" announced. */
export const Loading: Story = {
  render: () => (
    <Frame>
      <DataTable mode="server" aria-label="Deployments" columns={COLUMNS} rows={[]} rowId="id" selectable loading />
    </Frame>
  ),
}

/** A later load: the rows stay, faded, under a thin progress bar. */
export const Pending: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS.slice(0, 10)}
        rowCount={137}
        rowId="id"
        defaultState={{ pageSize: 10 }}
        isPending
      />
    </Frame>
  ),
}

/** No data at all, with the app's own `emptyState`. */
export const EmptyNoData: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={[]}
        rowId="id"
        emptyState={
          <EmptyState
            title="No deployments yet"
            description="Push to a connected branch and its deployment appears here."
            action={<Button size="sm">Connect a repository</Button>}
          />
        }
      />
    </Frame>
  ),
}

function NoMatchesDemo() {
  const [state, setState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, q: "no-such-deployment" })
  return (
    <div className="grid gap-3">
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        state={state}
        onStateChange={setState}
      />
      <p className="text-muted-foreground font-mono text-xs">q: {JSON.stringify(state.q)}</p>
    </div>
  )
}

/**
 * Rows exist, but none match the search in `state.q`. "Clear filters" resets
 * `filters` and `q` through `onStateChange`.
 */
export const EmptyNoMatches: Story = {
  render: () => (
    <Frame>
      <NoMatchesDemo />
    </Frame>
  ),
}

/** The rows failed to load: an `ErrorState` with the app's retry. */
export const LoadError: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={[]}
        rowId="id"
        error="The deployments service did not answer. Check your connection and try again."
        onRetry={() => toast("Retrying")}
      />
    </Frame>
  ),
}

/** Client mode at 390 px: the table scrolls sideways inside its border, and the footer wraps. */
export const Phone: Story = {
  parameters: PHONE,
  render: () => (
    <DataTable
      mode="client"
      aria-label="Deployments"
      columns={COLUMNS}
      rows={DEPLOYMENTS}
      rowId="id"
      selectable
      defaultState={{ pageSize: 10 }}
      rowHref={(row) => `/deployments/${row.id}`}
      rowActions={actionsFor}
      bulkActions={bulkActions}
    />
  ),
}
