import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { toast } from "sonner"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { useDataTableUrlState } from "../../src/hooks/use-data-table-url-state"
import { useLocalStorageViews } from "../../src/hooks/use-local-storage-views"
import { parseDataTableSearchParams } from "../../src/lib/data-table-config"
import { downloadCsv, toDataTableCsv } from "../../src/lib/data-table-csv"
import { DEFAULT_DATA_TABLE_LAYOUT } from "../../src/lib/data-table-layout"
import type { DataTableColumn, DataTableState } from "../../src/lib/data-table-model"
import type { DataTableView, DataTableViewState } from "../../src/lib/data-table-view"
import { resetMockUrl, useMockUrl, useRouter, useSearchParams } from "../../.storybook/next-mocks/navigation"
import {
  DEPLOYMENTS,
  STATUS_OPTIONS,
  SERVER_ROWS,
  actionsFor,
  deploymentsTable,
  queryDeployments,
  type Deployment,
} from "./_deployments"

const meta: Meta = { title: "Components/DataTable views and export", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A 390 px phone, the width the docs are checked at. */
const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto grid w-full max-w-6xl gap-3">{children}</div>
}

/** Every column type a CSV writes, plus one left out of exports and one with its own export text. */
const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", searchable: true, width: 220 },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS], aggregate: "count" },
  { id: "branch", header: "Branch", searchable: true, width: 170 },
  { id: "author", header: "Author", type: "user", width: 180 },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 }, aggregate: "average" },
  { id: "cost", header: "Cost", type: "currency", aggregate: "sum" },
  { id: "production", header: "Production", type: "boolean" },
  { id: "created", header: "Created", type: "datetime" },
  {
    id: "url",
    header: "Preview URL",
    accessor: (row) => `https://${row.name}.preview.example.com`,
    width: 280,
    exportValue: ({ value }) => String(value),
  },
  // Shown, but never exported.
  { id: "id", header: "Internal ID", width: 120, exportable: false },
  // Exported even while hidden, after the columns showing.
  { id: "coverage", header: "Coverage", type: "percent", exportable: true },
]

const FAILED_VIEW: DataTableViewState = {
  layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["url", "id", "coverage"], density: "compact" },
  sort: [{ column: "created", direction: "desc" }],
  filters: [
    { column: "status", type: "enum", operator: "any-of", value: ["failed"] },
    // A preset keeps its id; the table resolves it again for today when the view is applied.
    { column: "created", type: "date", operator: "between", preset: "last-30-days", value: { from: "2026-11-06", to: "2026-12-05" } },
  ],
  q: "",
  grouping: [],
}

/** A view of the shown-by-branch kind: grouped, with aggregates. */
const BY_BRANCH_VIEW: DataTableViewState = {
  layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["url", "id", "author", "coverage"], pinned: { start: ["name"], end: [] } },
  sort: [{ column: "size", direction: "desc" }],
  filters: [],
  q: "",
  grouping: ["branch"],
}

const STORAGE_KEY = "glow-storybook-deployments-views"

/* ------------------------------------------------------- views, localStorage */

function LocalStorageDemo() {
  const views = useLocalStorageViews(STORAGE_KEY)
  const [last, setLast] = React.useState<DataTableViewState | null>(null)
  return (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        filterable
        selectable
        groupable
        reorderable
        resizable
        pinnable
        densities={["compact", "default", "comfortable"]}
        defaultState={{ pageSize: 10, sort: [{ column: "created", direction: "desc" }] }}
        defaultLayout={{ hidden: ["url", "id", "coverage"] }}
        {...views}
        onViewChange={setLast}
      />
      <details className="text-muted-foreground text-sm">
        <summary>The last view `onViewChange` reported</summary>
        <pre className="bg-muted mt-2 overflow-auto rounded-md p-3 text-xs">
          {last ? JSON.stringify(last, null, 2) : "Nothing changed yet."}
        </pre>
      </details>
    </Frame>
  )
}

/**
 * Views kept in `localStorage` with `useLocalStorageViews`, for an app with
 * no backend. Two views are stored before the story opens. "Views" lists
 * them, ticks the one the table matches, and applies one when chosen: its
 * columns, density, filters, sort, search and grouping. Change anything and
 * "Save view…" asks for a name; saving under a name in use replaces that
 * view. "Delete view" removes one. Reload the story and the views are still
 * there. Below the table is the last view `onViewChange` reported.
 */
export const ViewsInLocalStorage: Story = {
  loaders: [
    async () => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          { id: "failed", name: "Failed in the last 30 days", ...FAILED_VIEW },
          { id: "by-branch", name: "By branch, biggest first", ...BY_BRANCH_VIEW },
        ] satisfies DataTableView[])
      )
      return {}
    },
  ],
  render: () => <LocalStorageDemo />,
}

/** `ViewsInLocalStorage` on a 390 px phone. */
export const ViewsInLocalStoragePhone: Story = { ...ViewsInLocalStorage, parameters: PHONE }

/* ------------------------------------------------- views, server mode in URL */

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

/** The page, as a Server Component would be: it reads the URL and fetches. */
function useServerPage() {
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
  return { data, fetching: data !== null && data.key !== key }
}

const SERVER_VIEWS: DataTableView[] = [
  {
    id: "mine-failed",
    name: "My failed deployments",
    layout: DEFAULT_DATA_TABLE_LAYOUT,
    sort: [{ column: "created", direction: "desc" }],
    filters: [
      { column: "status", type: "enum", operator: "any-of", value: ["failed"] },
      { column: "owner", type: "enum", operator: "any-of", value: ["me"] },
    ],
    q: "",
    grouping: [],
  },
  {
    id: "main-big",
    name: "Biggest on main",
    layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["author"] },
    sort: [{ column: "size", direction: "desc" }],
    filters: [{ column: "created", type: "date", operator: "between", preset: "last-7-days", value: { from: "2026-11-29", to: "2026-12-05" } }],
    q: "main",
    grouping: [],
  },
]

function ServerViewsDemo() {
  const { data, fetching } = useServerPage()
  const url = useDataTableUrlState(deploymentsTable)
  // Stands in for the app's own store: a database table of views per user.
  const [views, setViews] = React.useState(SERVER_VIEWS)
  return (
    <Frame>
      <AddressBar />
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={deploymentsTable.columns}
        pageSizes={deploymentsTable.pageSizes}
        extraFilterFields={deploymentsTable.extraFilterFields}
        rows={data?.rows ?? []}
        rowCount={data?.total}
        loading={data === null}
        rowId="id"
        filterable
        hideable
        densities={["compact", "default"]}
        rowActions={actionsFor}
        views={views}
        onSaveView={async (name, view) => {
          // As a Server Action would, after a moment.
          await new Promise((resolve) => setTimeout(resolve, 400))
          if (name.toLowerCase() === "error") throw new Error("The server refused the name “error”.")
          setViews((current) => [
            ...current.filter((other) => other.name !== name),
            { ...view, id: `view-${Date.now()}`, name },
          ])
          toast.success(`Saved “${name}”`)
        }}
        onDeleteView={(id) => setViews((current) => current.filter((view) => view.id !== id))}
        {...url}
        isPending={url.isPending || fetching}
      />
    </Frame>
  )
}

/**
 * Views in server mode, with the state in the URL. Applying a view writes
 * its filters, sort and search to the URL through `useDataTableUrlState`, as
 * one history entry, so the page fetches with them and Back returns to the
 * table before the view. The views live in the story's state, as an app's
 * would live in its database; `onSaveView` takes 400 ms, and the name "error"
 * makes it throw, which the dialog shows. A server-mode view holds no
 * grouping.
 */
export const ViewsInServerMode: Story = {
  loaders: [
    async () => {
      resetMockUrl("/deployments")
      return {}
    },
  ],
  render: () => <ServerViewsDemo />,
}

/* --------------------------------------------------------------- export */

/**
 * Client-mode export. "Export" downloads `deployments-<today>.csv`, built in
 * the browser: the columns showing, in display order, less "Internal ID",
 * which has `exportable: false`, then the hidden "Coverage", which has
 * `exportable: true`; and every row that matches the filter, in
 * sort order, with values as the cells show them. "Preview URL" writes its
 * `exportValue`. Hide, move or group columns, then export again: grouped
 * rows are written one per line, without the group rows. Tick some rows and
 * "Export N selected" writes only those.
 */
export const ClientExport: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        filterable
        selectable
        groupable
        reorderable
        exportable
        defaultLayout={{ hidden: ["coverage"] }}
        defaultState={{
          pageSize: 10,
          sort: [{ column: "size", direction: "desc" }],
          filters: [{ column: "status", type: "enum", operator: "any-of", value: ["ready", "failed"] }],
        }}
      />
    </Frame>
  ),
}

/** `ClientExport` on a 390 px phone. */
export const ClientExportPhone: Story = { ...ClientExport, parameters: PHONE }

/**
 * A stand-in for the app's Server Action: every row matching the state, or
 * the selection, as CSV, built with the same `toDataTableCsv` the table uses.
 */
async function exportDeployments(
  state: DataTableState,
  columnIds: string[],
  selection?: { except: string[] }
): Promise<string> {
  const { rows } = await queryDeployments({ ...state, page: 1, pageSize: SERVER_ROWS.length }, { delay: 800 })
  const except = new Set(selection?.except)
  return toDataTableCsv(
    rows.filter((row) => !except.has(row.id)),
    deploymentsTable.columns,
    { columnIds }
  )
}

function ServerExportDemo({ selectable = false }: { selectable?: boolean }) {
  const { data, fetching } = useServerPage()
  const url = useDataTableUrlState(deploymentsTable)
  return (
    <Frame>
      <AddressBar />
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={deploymentsTable.columns}
        pageSizes={deploymentsTable.pageSizes}
        extraFilterFields={deploymentsTable.extraFilterFields}
        rows={data?.rows ?? []}
        rowCount={data?.total}
        loading={data === null}
        rowId="id"
        filterable
        selectable={selectable}
        exportable
        onExport={async (state, { columns, selection, filename }) => {
          const csv = await exportDeployments(state, columns, selection)
          downloadCsv(csv, filename)
          toast.success(selection ? `Exported ${selection.count.toLocaleString("en-US")} rows` : "Exported every matching row")
        }}
        {...url}
        isPending={url.isPending || fetching}
      />
    </Frame>
  )
}

/**
 * Server-mode export. The browser holds one page, so "Export" calls
 * `onExport` with the state and the columns showing. Here it stands in for a
 * Server Action that queries every matching row and builds the file with
 * `toDataTableCsv`, in 800 ms, then downloads it with `downloadCsv`. The
 * button shows a spinner until it settles.
 */
export const ServerExport: Story = {
  loaders: [
    async () => {
      resetMockUrl("/deployments?f.status.any-of=failed")
      return {}
    },
  ],
  render: () => <ServerExportDemo />,
}

/**
 * Exporting the selection, in server mode. Tick rows on one page or several,
 * and "Export N selected" builds the file in the browser from the rows it
 * has seen. Tick the page, then "Select all N matching": the browser no
 * longer holds the rows, so "Export N selected" goes to `onExport` with the
 * selection, whose `except` lists the rows unticked since.
 */
export const ExportSelection: Story = {
  loaders: [
    async () => {
      resetMockUrl("/deployments?f.status.any-of=failed")
      return {}
    },
  ],
  render: () => <ServerExportDemo selectable />,
}

/** `ExportSelection` on a 390 px phone. */
export const ExportSelectionPhone: Story = { ...ExportSelection, parameters: PHONE }
