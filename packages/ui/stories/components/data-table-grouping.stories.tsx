import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../../src/components/description-list"
import {
  DEFAULT_DATA_TABLE_STATE,
  type DataTableColumn,
  type DataTableSelection,
  type DataTableState,
} from "../../src/lib/data-table-model"
import { STATUS_OPTIONS, actionsFor, makeDeployments, queryDeployments, type Deployment } from "./_deployments"

const meta: Meta = {
  title: "Components/DataTable grouping and expansion",
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">{children}</div>
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Columns that group, and the aggregate each shows on a group row. */
const GROUPED_COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", width: 240, searchable: true },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS], groupable: true },
  { id: "branch", header: "Branch", width: 170, groupable: true, aggregate: "count" },
  { id: "author", header: "Author", type: "user", width: 180, groupable: true },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 }, aggregate: "average" },
  { id: "cost", header: "Cost", type: "currency", aggregate: "sum" },
  { id: "coverage", header: "Coverage", type: "percent", width: 120, aggregate: "min" },
  { id: "created", header: "Created", type: "datetime", aggregate: "max" },
]

function SelectionNote({ selection }: { selection: string }) {
  return <p className="text-muted-foreground font-mono text-xs break-all">{selection || "Nothing selected yet."}</p>
}

const describe = (selection: DataTableSelection<Deployment>) =>
  selection.all ? `all matching except ${selection.except.length}` : `${selection.ids.length}: ${selection.ids.join(", ")}`

/**
 * Client mode, grouped by Status from the start. Each group row shows its
 * count, the average size, the total cost, the lowest coverage and the latest
 * deployment, formatted as each column formats its cells. Group by another
 * column from the toolbar's "Group by" menu or a header's menu. A group's
 * checkbox ticks every row in it; "select all" ticks every row on the page,
 * in collapsed groups too. A page holds 10 groups.
 */
export const GroupingWithAggregates: Story = {
  render: function Render() {
    const [selection, setSelection] = React.useState("")
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={GROUPED_COLUMNS}
          rows={makeDeployments(137)}
          rowId="id"
          groupable
          defaultGrouping={["status"]}
          defaultExpanded={["status:failed"]}
          selectable
          filterable
          defaultState={{ pageSize: 10 }}
          rowHref={(row) => `/deployments/${row.id}`}
          rowActions={actionsFor}
          bulkActions={(current) => (
            <Button size="sm" variant="outline" onClick={() => setSelection(describe(current))}>
              Show selection
            </Button>
          )}
        />
        <SelectionNote selection={selection} />
      </Frame>
    )
  },
}

/**
 * Grouped by Status, then Branch inside each status, with the outer groups
 * expanded and the grouping controlled. Sorting sorts the groups by their
 * value or aggregate, and the rows inside each one.
 */
export const NestedGrouping: Story = {
  render: function Render() {
    const [grouping, setGrouping] = React.useState(["status", "branch"])
    const [expanded, setExpanded] = React.useState([
      "status:ready",
      "status:failed",
      "status:failed>branch:main",
    ])
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={GROUPED_COLUMNS}
          rows={makeDeployments(137)}
          rowId="id"
          groupable
          grouping={grouping}
          onGroupingChange={setGrouping}
          expanded={expanded}
          onExpandedChange={setExpanded}
          defaultState={{ sort: [{ column: "size", direction: "desc" }] }}
        />
        <p className="text-muted-foreground font-mono text-xs break-all">
          grouping: {JSON.stringify(grouping)} expanded: {JSON.stringify(expanded)}
        </p>
      </Frame>
    )
  },
}

const DETAIL_COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", width: 240 },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS] },
  { id: "branch", header: "Branch", width: 170 },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 } },
  { id: "created", header: "Created", type: "datetime" },
]

/** A detail panel's content: a component of the app's own, rendered from `renderExpanded`. */
function DeploymentDetail({ row }: { row: Deployment }) {
  return (
    <DescriptionList layout="grid">
      <DescriptionItem>
        <DescriptionTerm>Author</DescriptionTerm>
        <DescriptionDetails>{row.author.name}</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Released</DescriptionTerm>
        <DescriptionDetails>{row.released}</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Production</DescriptionTerm>
        <DescriptionDetails>{row.production ? "Yes" : "No"}</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Logs</DescriptionTerm>
        <DescriptionDetails>
          <a className="text-brand underline-offset-4 hover:underline" href={`/deployments/${row.id}/logs`}>
            Open the build log
          </a>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  )
}

/**
 * Client mode with a detail panel: `renderExpanded` shows a row's other
 * fields under it. The first row starts open. The panel spans the table and
 * is as tall as its content.
 */
export const DetailPanel: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={DETAIL_COLUMNS}
        rows={makeDeployments(24)}
        rowId="id"
        defaultExpanded={["dpl_0001"]}
        renderExpanded={(row) => <DeploymentDetail row={row} />}
        rowActions={actionsFor}
        defaultState={{ pageSize: 10 }}
      />
    </Frame>
  ),
}

/** A deployment's steps, as child rows of the same shape. */
function stepsOf(parent: Deployment): Deployment[] {
  return ["install", "build", "test", "upload"].map((step, index) => ({
    ...parent,
    id: `${parent.id}-${step}`,
    name: step,
    size: Math.round((parent.size / 4) * 10) / 10,
    cost: Math.round((parent.cost / 4) * 100) / 100,
    created: new Date(Date.parse(parent.created) + index * 45_000).toISOString(),
  }))
}

/**
 * Client mode with children in the data: `getSubRows` gives each deployment
 * its four steps, which show indented under it once it is expanded.
 */
export const SubRows: Story = {
  render: () => {
    const rows: (Deployment & { steps?: Deployment[] })[] = makeDeployments(12).map((row) => ({
      ...row,
      steps: stepsOf(row),
    }))
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={DETAIL_COLUMNS}
          rows={rows}
          rowId="id"
          getSubRows={(row) => row.steps}
          selectable
          pagination={false}
        />
      </Frame>
    )
  },
}

/**
 * Server mode against the mock API: `onExpand` loads a deployment's steps
 * after 800 ms, with a loading row meanwhile. The steps of the second row on
 * each page fail to load the first time, showing an error row with "Try
 * again"; the second try succeeds.
 */
export const ServerOnExpand: Story = {
  render: function Render() {
    const [state, setState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, pageSize: 10 })
    const [data, setData] = React.useState<{ rows: Deployment[]; total: number } | null>(null)
    const [isPending, startTransition] = React.useTransition()
    const attempts = React.useRef(new Map<string, number>())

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

    const onExpand = async (row: Deployment) => {
      await wait(800)
      const tries = (attempts.current.get(row.id) ?? 0) + 1
      attempts.current.set(row.id, tries)
      if (data?.rows[1]?.id === row.id && tries === 1) throw new Error("The steps API did not answer.")
      return stepsOf(row)
    }

    return (
      <Frame>
        <DataTable
          mode="server"
          aria-label="Deployments"
          columns={DETAIL_COLUMNS}
          rows={data?.rows ?? []}
          rowCount={data?.total}
          rowId="id"
          state={state}
          onStateChange={setState}
          loading={data === null}
          isPending={isPending}
          onExpand={onExpand}
          // Steps have no steps of their own.
          rowCanExpand={(row) => !row.id.includes("-")}
          selectable
          rowActions={actionsFor}
        />
      </Frame>
    )
  },
}

/**
 * 1,000 rows grouped by Status with every group open, so about 1,005 lines:
 * past 100, so only the lines in view render. Editing is on, so the table is
 * a treegrid: the arrow keys move through group rows too, → on a group's
 * first cell opens it, ← closes it or moves to its group, and Enter on a
 * group row opens or closes it. Name and size are editable inside the groups.
 */
export const GroupedVirtualisedGrid: Story = {
  render: function Render() {
    const [rows, setRows] = React.useState(() => makeDeployments(1000))
    const columns = React.useMemo<DataTableColumn<Deployment>[]>(
      () =>
        GROUPED_COLUMNS.map((column) =>
          column.id === "name" || column.id === "size" ? { ...column, editable: true } : column
        ),
      []
    )
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={columns}
          rows={rows}
          rowId="id"
          groupable
          defaultGrouping={["status"]}
          defaultExpanded={STATUS_OPTIONS.map((option) => `status:${option.value}`)}
          selectable
          rowActions={actionsFor}
          pagination={false}
          height={520}
          defaultLayout={{ pinned: { start: ["name"], end: [] } }}
          onCellEdit={async (row, column, value) => {
            await wait(300)
            setRows((current) => current.map((r) => (r.id === row.id ? { ...r, [column]: value } : r)))
          }}
        />
      </Frame>
    )
  },
}

/** A server-mode table cannot group: `groupable` is ignored, with a warning in the console in development. */
export const ServerIgnoresGrouping: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="server"
        aria-label="Deployments"
        columns={GROUPED_COLUMNS}
        rows={makeDeployments(10)}
        rowCount={10}
        rowId="id"
        groupable
      />
    </Frame>
  ),
}
