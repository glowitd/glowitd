import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { BoxesIcon, RocketIcon, RotateCcwIcon, SettingsIcon } from "lucide-react"
import { toast } from "sonner"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell } from "../../src/components/app-shell"
import { Button } from "../../src/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { DataTable } from "../../src/components/data-table"
import { PageHeader } from "../../src/components/page-header"
import {
  DEFAULT_DATA_TABLE_STATE,
  type DataTableColumn,
  type DataTableSelection,
  type DataTableState,
} from "../../src/lib/data-table-model"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import {
  ALL_TYPES,
  COLUMNS,
  SERVER_ROWS,
  actionsFor,
  queryDeploymentsAfter,
  type Deployment,
} from "./_deployments"

const meta: Meta = {
  title: "Components/DataTable virtualisation and paging",
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj

const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl p-4">{children}</div>
}

/** Every column of the fixtures: wider than most screens, so the table scrolls sideways. */
const WIDE_COLUMNS: DataTableColumn<Deployment>[] = [
  ...COLUMNS,
  ...ALL_TYPES.filter((column) => ["cost", "coverage", "released", "production"].includes(column.id)).map(
    (column) => ({
      ...column,
      header: { cost: "Cost", coverage: "Coverage", released: "Released", production: "Production" }[column.id]!,
    })
  ),
]

function describe(selection: DataTableSelection<Deployment>): string {
  return selection.all
    ? `all ${selection.count.toLocaleString("en-US")} matching (except ${selection.except.length})`
    : `${selection.ids.length} rows`
}

function bulkActions(
  selection: DataTableSelection<Deployment>,
  { clearSelection }: { clearSelection: () => void }
) {
  return (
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
  )
}

/* --------------------------------------------------------- virtualisation */

function ShellPage({ children }: { children: React.ReactNode }) {
  React.useState(() => setMockPathname("/deployments"))
  return (
    <AppShell
      layout="sidebar"
      nav={[
        {
          label: "Build",
          items: [
            { label: "Deployments", href: "/deployments", icon: <RocketIcon /> },
            { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
          ],
        },
        { label: "Account", items: [{ label: "Settings", href: "/settings", icon: <SettingsIcon /> }] },
      ]}
      actions={<ThemeToggle />}
    >
      <PageHeader eyebrow="Build" title="Deployments" description="Every build across the workspace, newest first." />
      <div className="mt-6">{children}</div>
    </AppShell>
  )
}

/**
 * 1,240 rows in client mode with `pagination={false}`, inside `AppShell`.
 * More than 100 rows would render, so the table virtualises by itself: about
 * 40 rows are in the DOM at a time, between two spacer rows, and the table's
 * `aria-rowcount` is 1,241. Scroll the page: the header stays under the top
 * bar. Search for "search" to narrow it to 177 rows.
 */
export const VirtualisedPageScroll: Story = {
  render: () => (
    <ShellPage>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={SERVER_ROWS}
        rowId="id"
        pagination={false}
        selectable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        bulkActions={bulkActions}
        defaultState={{ sort: [{ column: "created", direction: "desc" }] }}
      />
    </ShellPage>
  ),
}

/** The same page at 390 px. */
export const VirtualisedPageScrollPhone: Story = {
  ...VirtualisedPageScroll,
  parameters: PHONE,
}

/**
 * 1,240 rows in a `Card`, with `height={480}`: the table measures against its
 * own box instead of the window, and the header sticks to the top of the box.
 */
export const VirtualisedInBox: Story = {
  render: () => (
    <Frame>
      <Card>
        <CardHeader>
          <CardTitle>Every deployment</CardTitle>
          <CardDescription>1,240 rows, newest first.</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            mode="client"
            aria-label="Every deployment"
            columns={COLUMNS}
            rows={SERVER_ROWS}
            rowId="id"
            height={480}
            pagination={false}
            rowHref={(row) => `/deployments/${row.id}`}
            rowActions={actionsFor}
            defaultState={{ sort: [{ column: "created", direction: "desc" }] }}
          />
        </CardContent>
      </Card>
    </Frame>
  ),
}

/**
 * Virtualisation with every row feature on: Deployment pinned to the start
 * and Production to the end, selection with Shift-click ranges and the
 * bulk-action bar, row links, row actions and the density menu. A click on a
 * pinned cell follows the row's link too. Tick a row, scroll far down and
 * Shift-click another: every row between them is ticked, rendered or not.
 */
export const VirtualisedWithPinningAndSelection: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={WIDE_COLUMNS}
        rows={SERVER_ROWS}
        rowId="id"
        pagination={false}
        selectable
        pinnable
        resizable
        densities={["compact", "default", "comfortable"]}
        defaultLayout={{ pinned: { start: ["name"], end: ["production"] } }}
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        bulkActions={bulkActions}
        defaultState={{ sort: [{ column: "created", direction: "desc" }] }}
      />
    </Frame>
  ),
}

/* ------------------------------------------------------- cursor and infinite */

/**
 * What an app does for `cursor` and `infinite` paging: keep every loaded row
 * and the next cursor, start again from the first batch when the sort,
 * filters or search change, and append a batch on `onLoadMore`.
 */
function useDeploymentFeed(state: DataTableState, { failAfter }: { failAfter?: number } = {}) {
  const [feed, setFeed] = React.useState<{
    query: string
    rows: Deployment[]
    cursor: string | null
    total: number
  } | null>(null)
  const [isPending, startTransition] = React.useTransition()
  const query = JSON.stringify([state.sort, state.filters, state.q, state.pageSize])

  // A new query: fetch the first batch, and replace the rows with it.
  React.useEffect(() => {
    let current = true
    startTransition(async () => {
      const first = await queryDeploymentsAfter(state, null)
      if (current) startTransition(() => setFeed({ query, rows: first.rows, cursor: first.nextCursor, total: first.total }))
    })
    return () => {
      current = false
    }
    // `query` holds every part of `state` the fetch reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const loadMore = async () => {
    if (!feed?.cursor) return
    const fail = failAfter !== undefined && feed.rows.length >= failAfter
    const next = await queryDeploymentsAfter(state, feed.cursor, { fail })
    // A batch for an older query is dropped: the rows have started again since.
    setFeed((current) =>
      current && current.query === query
        ? { ...current, rows: [...current.rows, ...next.rows], cursor: next.nextCursor }
        : current
    )
  }

  return {
    rows: feed?.rows ?? [],
    total: feed?.total,
    hasMore: Boolean(feed?.cursor),
    loading: feed === null,
    isPending,
    loadMore,
  }
}

function FeedTable({
  pagination,
  withTotal = true,
  height,
  failAfter,
}: {
  pagination: "cursor" | "infinite"
  withTotal?: boolean
  height?: number
  failAfter?: number
}) {
  const [state, setState] = React.useState<DataTableState>({
    ...DEFAULT_DATA_TABLE_STATE,
    pageSize: 50,
    sort: [{ column: "created", direction: "desc" }],
  })
  const feed = useDeploymentFeed(state, { failAfter })
  return (
    <div className="grid gap-3">
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={feed.rows}
        rowCount={withTotal ? feed.total : undefined}
        rowId="id"
        state={state}
        onStateChange={setState}
        loading={feed.loading}
        isPending={feed.isPending}
        pagination={pagination}
        hasMore={feed.hasMore}
        onLoadMore={feed.loadMore}
        height={height}
        selectable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        bulkActions={bulkActions}
      />
      <p className="text-muted-foreground font-mono text-xs break-all">
        state: {JSON.stringify(state)} · loaded: {feed.rows.length}
      </p>
    </div>
  )
}

/**
 * `pagination="cursor"` against a mock cursor API of 1,240 rows, 50 at a
 * time after 400 ms. "Load more" appends the next batch; the button stays
 * focused while it loads. Sort or search and the list starts again from the
 * first batch. With `rowCount`, ticking the header checkbox offers "Select
 * all 1,240 matching".
 */
export const CursorPaging: Story = {
  render: () => (
    <Frame>
      <FeedTable pagination="cursor" />
    </Frame>
  ),
}

/** `cursor` paging with no `rowCount`: the footer counts the loaded rows only, and "Select all N matching" is not offered. */
export const CursorPagingWithoutTotal: Story = {
  render: () => (
    <Frame>
      <FeedTable pagination="cursor" withTotal={false} />
    </Frame>
  ),
}

/**
 * `pagination="infinite"` in page-scroll mode: scroll towards the end and the
 * next batch loads, with a loading row, 10 rows before the end. Past 100
 * loaded rows the table virtualises too.
 */
export const InfinitePaging: Story = {
  render: () => (
    <Frame>
      <FeedTable pagination="infinite" />
    </Frame>
  ),
}

/** `infinite` paging inside a box with `height={480}`, in a `Card`: the box, not the window, decides when to load. */
export const InfiniteInBox: Story = {
  render: () => (
    <Frame>
      <Card>
        <CardHeader>
          <CardTitle>Deployments</CardTitle>
          <CardDescription>Loads 50 more as you scroll.</CardDescription>
        </CardHeader>
        <CardContent>
          <FeedTable pagination="infinite" height={480} />
        </CardContent>
      </Card>
    </Frame>
  ),
}

/**
 * A batch that fails: the mock rejects every load after 100 rows. The footer
 * says so with "Try again", and the table stops loading by itself until the
 * reader asks.
 */
export const InfiniteLoadError: Story = {
  render: () => (
    <Frame>
      <FeedTable pagination="infinite" failAfter={100} />
    </Frame>
  ),
}
