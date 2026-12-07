import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { RotateCcwIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "../../src/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { DataTable } from "../../src/components/data-table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../src/components/select"
import type {
  DataTableColumn,
  DataTableEditorProps,
  DataTableSelection,
  DataTableUser,
} from "../../src/lib/data-table-model"
import { STATUS_OPTIONS, actionsFor, makeDeployments, type Deployment } from "./_deployments"

const meta: Meta = {
  title: "Components/DataTable editing",
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">{children}</div>
}

const PEOPLE: DataTableUser[] = [
  { name: "Sam Rivera" },
  { name: "Priya Shah" },
  { name: "Jonas Berg" },
  { name: "Ama Mensah" },
  { name: "Li Wei" },
]

const BRANCH_OPTIONS = ["main", "release/2.4", "fix/cart-totals", "feat/new-nav", "chore/deps"].map((branch) => ({
  value: branch,
  label: branch,
}))

/**
 * A custom editor: a `Select` of people for the `user` column, which has no
 * editor from its type. A component of its own, so it can use hooks; the
 * column's `editor` function only renders it.
 */
function AuthorEditor({ value, commit, label }: DataTableEditorProps<Deployment>) {
  const current = (value as DataTableUser | undefined)?.name ?? ""
  return (
    <Select
      defaultOpen
      value={current}
      onValueChange={(name) => commit(PEOPLE.find((person) => person.name === name))}
    >
      <SelectTrigger size="sm" aria-label={label} autoFocus className="h-8 w-full focus-visible:ring-inset">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PEOPLE.map((person) => (
          <SelectItem key={person.name} value={person.name}>
            {person.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Every editor: text, combobox, select, a custom one, number, percent, date, a datetime's day, and checkbox. */
const EDITABLE_COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "name", header: "Deployment", width: 220, editable: true },
  { id: "branch", header: "Branch", width: 170, editor: "combobox", options: BRANCH_OPTIONS },
  { id: "status", header: "Status", type: "status", options: [...STATUS_OPTIONS], editable: true },
  {
    id: "author",
    header: "Author",
    type: "user",
    width: 180,
    editor: (props) => <AuthorEditor {...props} />,
  },
  { id: "size", header: "Size (MB)", type: "number", format: { maximumFractionDigits: 1 }, editable: true },
  { id: "coverage", header: "Coverage", type: "percent", editable: true },
  { id: "released", header: "Released", type: "date", editable: true },
  { id: "created", header: "Created", type: "datetime", editable: true },
  { id: "production", header: "Production", type: "boolean", editable: true },
]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The app's side: saves an edit into its own rows after a delay, as a server would. Glow never saves. */
function useSavedRows(initial: Deployment[], refuse?: (column: string, value: unknown) => string | undefined) {
  const [rows, setRows] = React.useState(initial)
  const [log, setLog] = React.useState<string[]>([])
  const onCellEdit = async (row: Deployment, column: string, value: unknown) => {
    await wait(400)
    const reason = refuse?.(column, value)
    setLog((current) => [
      `${reason ? "refused" : "saved"} ${row.id}.${column} = ${JSON.stringify(value)}`,
      ...current.slice(0, 4),
    ])
    if (reason) throw new Error(reason)
    setRows((current) => current.map((r) => (r.id === row.id ? { ...r, [column]: value } : r)))
  }
  return { rows, log, onCellEdit }
}

function EditLog({ log }: { log: string[] }) {
  return (
    <div className="text-muted-foreground text-sm">
      <p className="font-medium">onCellEdit calls, newest first:</p>
      <ul className="font-mono text-xs break-all">
        {log.length ? log.map((line, index) => <li key={index}>{line}</li>) : <li>none yet</li>}
      </ul>
    </div>
  )
}

/**
 * Every editor, in client mode. Focus a cell and press Enter or F2, or
 * double-click it. Escape cancels; Enter saves a text or number edit; Tab
 * saves and moves to the next editable cell. Choosing an option or a day
 * saves it, and a checkbox saves as it toggles. Created is a `datetime`: the
 * calendar edits its day and keeps its time. The story saves each edit into
 * its own rows after 400 ms, as an app would.
 */
export const EveryEditor: Story = {
  render: function Render() {
    const { rows, log, onCellEdit } = useSavedRows(makeDeployments(12))
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={EDITABLE_COLUMNS}
          rows={rows}
          rowId="id"
          onCellEdit={onCellEdit}
          pagination={false}
        />
        <EditLog log={log} />
      </Frame>
    )
  },
}

/**
 * `onCellEdit` refuses any name containing "fail". The new name shows at
 * once; when the handler throws, the cell goes back to the saved name, is
 * marked `aria-invalid`, and shows the error's message in a tooltip while it
 * has focus. The message is also announced. Edit a name to "fail-test" to see it.
 */
export const RefusedEdit: Story = {
  render: function Render() {
    const { rows, log, onCellEdit } = useSavedRows(makeDeployments(8), (column, value) =>
      column === "name" && String(value).includes("fail") ? `Names containing “fail” are refused.` : undefined
    )
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={EDITABLE_COLUMNS.slice(0, 5)}
          rows={rows}
          rowId="id"
          onCellEdit={onCellEdit}
          pagination={false}
        />
        <EditLog log={log} />
      </Frame>
    )
  },
}

const THOUSAND = makeDeployments(1000)

/**
 * Grid mode over 1,000 rows in a `height={480}` box. The table virtualises,
 * so about 30 rows are in the DOM, yet the arrow keys reach every one:
 * Ctrl+End goes to the last cell of row 1,000 and scrolls it into view, and
 * Ctrl+Home back to the header. The row with focus stays rendered however
 * far the box is scrolled away from it.
 */
export const GridVirtualised: Story = {
  render: function Render() {
    const { rows, log, onCellEdit } = useSavedRows(THOUSAND)
    return (
      <Frame>
        <Card>
          <CardHeader>
            <CardTitle>Every deployment</CardTitle>
            <CardDescription>1,000 rows, editable.</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              mode="client"
              aria-label="Every deployment"
              columns={EDITABLE_COLUMNS}
              rows={rows}
              rowId="id"
              height={480}
              pagination={false}
              onCellEdit={onCellEdit}
            />
          </CardContent>
        </Card>
        <EditLog log={log} />
      </Frame>
    )
  },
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
        toast(`Redeploying ${selection.all ? selection.count : selection.ids.length} rows`)
        clearSelection()
      }}
    >
      <RotateCcwIcon /> Redeploy
    </Button>
  )
}

/** The row link's column is not editable, so a click or Enter on it follows the link. */
const LINKED_COLUMNS: DataTableColumn<Deployment>[] = [
  { ...EDITABLE_COLUMNS[0]!, editable: false },
  ...EDITABLE_COLUMNS.slice(1),
]

/**
 * Grid mode with the rest of the row features: Deployment pinned to the
 * start and Production to the end, selection, row links, row actions, the
 * density menu and 137 rows virtualised in page-scroll mode. Space on a
 * selection cell ticks the row (Shift+Space a range); Enter on the actions
 * cell, or Alt+↓ anywhere in the row, opens its menu; Enter on Deployment,
 * which is not editable, follows the row's link. In the header, Enter sorts and
 * Alt+↓ opens the column's menu, and F2 reaches the resize handle.
 */
export const GridWithPinningAndSelection: Story = {
  render: function Render() {
    const { rows, onCellEdit } = useSavedRows(makeDeployments(137))
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={LINKED_COLUMNS}
          rows={rows}
          rowId="id"
          pagination={false}
          selectable
          pinnable
          resizable
          reorderable
          densities={["compact", "default", "comfortable"]}
          defaultLayout={{ pinned: { start: ["name"], end: ["production"] } }}
          rowHref={(row) => `/deployments/${row.id}`}
          rowActions={actionsFor}
          bulkActions={bulkActions}
          onCellEdit={onCellEdit}
        />
      </Frame>
    )
  },
}

/**
 * The same editable columns with no `onCellEdit`: editing is off, so the
 * table stays a plain `<table>` with no grid behaviour. Tab goes through
 * its links and buttons as on any page.
 */
export const ReadOnly: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={EDITABLE_COLUMNS}
        rows={makeDeployments(10)}
        rowId="id"
        selectable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
      />
    </Frame>
  ),
}
