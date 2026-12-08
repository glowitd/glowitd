import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { BoxesIcon, RocketIcon, SettingsIcon } from "lucide-react"

import { setMockPathname } from "../../.storybook/next-mocks/navigation"
import { AppShell } from "../../src/components/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { DataTable } from "../../src/components/data-table"
import { PageHeader } from "../../src/components/page-header"
import { DEFAULT_DATA_TABLE_LAYOUT, type DataTableLayout } from "../../src/lib/data-table-layout"
import type { DataTableColumn } from "../../src/lib/data-table-model"
import { ThemeToggle } from "../../src/theme/theme-toggle"
import { ALL_TYPES, COLUMNS, DEPLOYMENTS, actionsFor, type Deployment } from "./_deployments"

const meta: Meta = { title: "Components/DataTable layout", parameters: { layout: "fullscreen" } }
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

/** The layout as JSON under the table, as an app would save it. */
function LayoutReadout({ layout }: { layout: DataTableLayout }) {
  return (
    <pre className="bg-muted text-muted-foreground mt-4 overflow-x-auto rounded-md p-3 font-mono text-xs">
      {JSON.stringify(layout, null, 2)}
    </pre>
  )
}

/* ------------------------------------------------------------- visibility */

/**
 * `hideable` is on by default: the "Columns" menu in the toolbar shows and
 * hides columns, and each header's menu has "Hide column". Branch starts
 * hidden through `defaultLayout`, and Deployment has `hideable: false`, so
 * it is not in the menu. The last column showing cannot be hidden.
 */
export const HideColumns: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS.map((column) => (column.id === "name" ? { ...column, hideable: false } : column))}
        rows={DEPLOYMENTS}
        rowId="id"
        defaultState={{ pageSize: 10 }}
        defaultLayout={{ hidden: ["branch"] }}
      />
    </Frame>
  ),
}

/* ------------------------------------------------------------- reordering */

/**
 * `reorderable`: drag a header sideways to move its column. With the
 * keyboard, open a header's menu (its chevron button) and choose "Move left"
 * or "Move right"; a polite live region announces the new position, such as
 * "Status moved to position 3 of 6."
 */
export const ReorderColumns: Story = {
  render: function Render() {
    const [layout, setLayout] = React.useState(DEFAULT_DATA_TABLE_LAYOUT)
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={COLUMNS}
          rows={DEPLOYMENTS}
          rowId="id"
          defaultState={{ pageSize: 10 }}
          reorderable
          layout={layout}
          onLayoutChange={setLayout}
        />
        <LayoutReadout layout={layout} />
      </Frame>
    )
  },
}

/* --------------------------------------------------------------- resizing */

/**
 * `resizable`: drag the handle at a header's end edge, or Tab to it and
 * press ← and → (10 px, 50 px with Shift), Home for the narrowest and End
 * for the widest. Branch is held between 120 and 260 px by its `minWidth`
 * and `maxWidth`. The space left over goes to an empty column at the end,
 * so the other columns keep their widths.
 */
export const ResizeColumns: Story = {
  render: function Render() {
    const [layout, setLayout] = React.useState(DEFAULT_DATA_TABLE_LAYOUT)
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={COLUMNS.map((column) =>
            column.id === "branch" ? { ...column, minWidth: 120, maxWidth: 260 } : column
          )}
          rows={DEPLOYMENTS}
          rowId="id"
          defaultState={{ pageSize: 10 }}
          resizable
          layout={layout}
          onLayoutChange={setLayout}
        />
        <LayoutReadout layout={layout} />
      </Frame>
    )
  },
}

/**
 * The keyboard model for layout, run by the story: Tab to Branch's resize
 * handle and press → twice (170 → 190 px), then open Status's header menu
 * and choose "Move right". The readout shows the layout after both.
 */
export const KeyboardResizeAndReorder: Story = {
  render: function Render() {
    const [layout, setLayout] = React.useState(DEFAULT_DATA_TABLE_LAYOUT)
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={COLUMNS}
          rows={DEPLOYMENTS}
          rowId="id"
          defaultState={{ pageSize: 5 }}
          reorderable
          resizable
          layout={layout}
          onLayoutChange={setLayout}
        />
        <LayoutReadout layout={layout} />
      </Frame>
    )
  },
  play: async ({ canvasElement }) => {
    const key = (target: Element, name: string) =>
      target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }))
    const handle = canvasElement.querySelector<HTMLElement>('[role="separator"][aria-label="Resize Branch"]')
    if (!handle) return
    const wait = () => new Promise((resolve) => setTimeout(resolve, 100))
    handle.focus()
    key(handle, "ArrowRight")
    await wait()
    key(handle, "ArrowRight")
    await wait()
    const menu = canvasElement.querySelector<HTMLElement>('button[aria-label="Status column options"]')
    if (!menu) return
    menu.focus()
    key(menu, "Enter")
    await wait()
    const item = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
      (element) => element.textContent?.trim() === "Move right"
    )
    item?.click()
  },
}

/* ---------------------------------------------------------------- pinning */

/**
 * `pinnable`, with selection and row actions, in a table wider than the
 * frame. Scroll it sideways: Deployment is pinned to the start through
 * `defaultLayout`, the selection column stays at the start and the actions
 * column at the end on their own, and a line marks each pinned edge while
 * columns pass under it. Pin or unpin others from a header's menu.
 */
export const PinColumns: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-3xl p-4">
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={WIDE_COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        defaultState={{ pageSize: 10 }}
        selectable
        pinnable
        rowHref={(row) => `/deployments/${row.id}`}
        rowActions={actionsFor}
        defaultLayout={{ pinned: { start: ["name"], end: [] } }}
      />
    </div>
  ),
}

/* ---------------------------------------------------------------- density */

/**
 * `densities` offers row heights in the toolbar's "Density" menu: compact
 * (32 px), default (40 px) and comfortable (52 px). This one starts compact
 * through `defaultLayout`.
 */
export const Densities: Story = {
  render: () => (
    <Frame>
      <DataTable
        mode="client"
        aria-label="Deployments"
        columns={COLUMNS}
        rows={DEPLOYMENTS}
        rowId="id"
        defaultState={{ pageSize: 10 }}
        selectable
        densities={["compact", "default", "comfortable"]}
        defaultLayout={{ density: "compact" }}
      />
    </Frame>
  ),
}

/* ------------------------------------------------------------ every switch */

/**
 * Every layout switch on, with the layout controlled and shown below, as an
 * app that saves it would hold it. "Reset columns" in the "Columns" menu
 * returns to the starting layout and keeps the density.
 */
export const EveryLayoutSwitch: Story = {
  render: function Render() {
    const [layout, setLayout] = React.useState<DataTableLayout>({
      ...DEFAULT_DATA_TABLE_LAYOUT,
      pinned: { start: ["name"], end: [] },
    })
    return (
      <Frame>
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={WIDE_COLUMNS}
          rows={DEPLOYMENTS}
          rowId="id"
          defaultState={{ pageSize: 10 }}
          filterable
          selectable
          reorderable
          resizable
          pinnable
          densities={["compact", "default", "comfortable"]}
          rowActions={actionsFor}
          layout={layout}
          onLayoutChange={setLayout}
        />
        <LayoutReadout layout={layout} />
      </Frame>
    )
  },
}

/* --------------------------------------------------------------- scrolling */

/**
 * `height` inside a `Card`: the table scrolls in its own box, and the header
 * sticks to the top of it with plain `position: sticky`. Pinned cells take
 * the card's background.
 */
export const HeightInCard: Story = {
  render: () => (
    <Frame>
      <Card>
        <CardHeader>
          <CardTitle>Recent deployments</CardTitle>
          <CardDescription>The last 50, newest first.</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            mode="client"
            aria-label="Recent deployments"
            columns={WIDE_COLUMNS}
            rows={DEPLOYMENTS}
            rowId="id"
            height={360}
            selectable
            pinnable
            defaultLayout={{ pinned: { start: ["name"], end: [] } }}
            defaultState={{ pageSize: 50, sort: [{ column: "created", direction: "desc" }] }}
          />
        </CardContent>
      </Card>
    </Frame>
  ),
}

/** The same table in a card at 390 px. */
export const HeightInCardPhone: Story = {
  ...HeightInCard,
  parameters: PHONE,
}

function ShellPage() {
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
      <div className="mt-6">
        <DataTable
          mode="client"
          aria-label="Deployments"
          columns={WIDE_COLUMNS}
          rows={DEPLOYMENTS}
          rowId="id"
          selectable
          pinnable
          rowActions={actionsFor}
          defaultLayout={{ pinned: { start: ["name"], end: [] } }}
          defaultState={{ pageSize: 50, sort: [{ column: "created", direction: "desc" }] }}
        />
      </div>
    </AppShell>
  )
}

/**
 * Page-scroll mode inside `AppShell`: scroll the page down and the header
 * stays under the shell's top bar, which publishes its height as
 * `--app-shell-top-bar-height`. Scroll the table sideways and the header
 * moves with its columns, with Deployment, the selection and the actions
 * columns pinned.
 */
export const PageScrollInAppShell: Story = {
  render: () => <ShellPage />,
}

/** The same page at 390 px. */
export const PageScrollInAppShellPhone: Story = {
  render: () => <ShellPage />,
  parameters: PHONE,
}
