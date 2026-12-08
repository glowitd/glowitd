import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { RotateCcwIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { EmptyState } from "../../src/components/empty-state"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../../src/components/sheet"
import { useDataTableUrlState } from "../../src/hooks/use-data-table-url-state"
import { parseDataTableSearchParams } from "../../src/lib/data-table-config"
import {
  DEFAULT_DATA_TABLE_STATE,
  type DataTableSelection,
  type DataTableState,
  type DataTableUser,
} from "../../src/lib/data-table-model"
import { resetMockUrl, useMockUrl, useRouter, useSearchParams } from "../../.storybook/next-mocks/navigation"
import {
  ALL_TYPES,
  COLUMNS,
  DEPLOYMENTS,
  actionsFor,
  deploymentsTable,
  queryDeployments,
  type Deployment,
} from "./_deployments"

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

function ServerDemo({ initial }: { initial?: Partial<DataTableState> }) {
  const [state, setState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, ...initial })
  const [data, setData] = React.useState<{ rows: Deployment[]; total: number } | null>(null)
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    let current = true
    startTransition(async () => {
      const result = await queryDeployments(state)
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

/* ------------------------------------------------------- filters and search */

const FILTERING_COLUMNS = [
  ...COLUMNS.slice(0, 4),
  ...ALL_TYPES.filter((column) => ["size", "production", "released"].includes(column.id)).map((column) => ({
    ...column,
    header: column.id === "size" ? "Size (MB)" : column.id === "production" ? "Production" : "Released",
  })),
]

/**
 * Client mode with `filterable`: the toolbar has a search box, which matches
 * the `searchable` columns (Deployment and Branch), and a field for every
 * column, one of each filter type. The table applies both in memory. Below
 * `md` the chips move into a sheet behind "Filters (N)".
 */
export const Filtering: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={FILTERING_COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        filterable
        selectable
        defaultState={{
          pageSize: 10,
          filters: [
            { column: "status", type: "enum", operator: "any-of", value: ["ready", "failed"] },
            { column: "size", type: "number", operator: "between", value: [50, 400] },
          ],
        }}
        rowActions={actionsFor}
        bulkActions={bulkActions}
      />
    </Frame>
  ),
}

/** The page, as a Server Component would be: it reads the URL, fetches, and renders the table. */
function DeploymentsPage() {
  const searchParams = useSearchParams()
  const state = React.useMemo(() => parseDataTableSearchParams(deploymentsTable, searchParams), [searchParams])
  const key = JSON.stringify(state)
  const [data, setData] = React.useState<{ key: string; rows: Deployment[]; total: number } | null>(null)

  React.useEffect(() => {
    let current = true
    queryDeployments(state).then((result) => {
      if (current) setData({ key, ...result })
    })
    return () => {
      current = false
    }
  }, [key, state])

  return (
    <DeploymentsTable
      rows={data?.rows ?? []}
      rowCount={data?.total}
      loading={data === null}
      // In Next the transition stays pending until the server has rendered;
      // here the mock router settles at once, so the fetch counts too.
      fetching={data !== null && data.key !== key}
    />
  )
}

/** The client component an app writes around the table: the hook, spread onto `DataTable`. */
function DeploymentsTable({
  rows,
  rowCount,
  loading,
  fetching,
}: {
  rows: Deployment[]
  rowCount?: number
  loading: boolean
  fetching: boolean
}) {
  const url = useDataTableUrlState(deploymentsTable)
  return (
    <DataTable
      mode="server"
      aria-label="Deployments"
      columns={deploymentsTable.columns}
      pageSizes={deploymentsTable.pageSizes}
      extraFilterFields={deploymentsTable.extraFilterFields}
      rows={rows}
      rowCount={rowCount}
      rowId="id"
      filterable
      selectable
      loading={loading}
      rowHref={(row) => `/deployments/${row.id}`}
      rowActions={actionsFor}
      bulkActions={bulkActions}
      {...url}
      isPending={url.isPending || fetching}
    />
  )
}

/** The fake address bar, with Back and Forward through the fake history. */
function AddressBar() {
  const { href, canGoBack, canGoForward } = useMockUrl()
  const router = useRouter()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" disabled={!canGoBack} onClick={router.back}>
        Back
      </Button>
      <Button size="sm" variant="outline" disabled={!canGoForward} onClick={router.forward}>
        Forward
      </Button>
      <code
        data-testid="mock-url"
        className="bg-muted text-muted-foreground min-w-0 flex-1 rounded-md px-2 py-1 font-mono text-xs break-all"
      >
        {decodeURIComponent(href)}
      </code>
    </div>
  )
}

/**
 * Server mode with the state in the URL, against a mock API of 1,240 rows
 * with a 400 ms delay. `DeploymentsPage` stands in for the Server Component:
 * it parses the URL with `parseDataTableSearchParams` and fetches. The table
 * writes changes back with `useDataTableUrlState`: a sort, page or filter
 * pushes a history entry. A search reaches the URL 300 ms after the typing
 * stops, as one entry that later typing replaces. Back and Forward step
 * through them. "Owner" is an extra field, applied by the mock API rather
 * than a column.
 */
export const UrlState: Story = {
  loaders: [
    async () => {
      resetMockUrl("/deployments?f.status.any-of=failed&f.status.any-of=building&f.created.after=2026-11-01")
      return {}
    },
  ],
  render: () => (
    <Frame>
      <div className="grid gap-3">
        <AddressBar />
        <DeploymentsPage />
      </div>
    </Frame>
  ),
}
