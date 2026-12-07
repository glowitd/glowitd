import type { Meta, StoryObj } from "@storybook/react"
import { DownloadIcon, PlusIcon, RotateCcwIcon, Trash2Icon, TruckIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { EmptyState } from "../../src/components/empty-state"
import { PageHeader } from "../../src/components/page-header"
import { Stat } from "../../src/components/stat"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs"
import type { DataTableColumn } from "../../src/lib/data-table-model"

const meta: Meta = { title: "Patterns/Page", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

type Project = {
  ref: string
  region: string
  status: "ready" | "building" | "queued" | "failed"
  deploys: number
  updated: string
}

const ROWS: Project[] = [
  { ref: "checkout-service", region: "London", status: "ready", deploys: 412, updated: "2026-12-05T16:42:00Z" },
  { ref: "web-storefront", region: "Frankfurt", status: "building", deploys: 1288, updated: "2026-12-05T17:58:00Z" },
  { ref: "image-worker", region: "Virginia", status: "queued", deploys: 96, updated: "2026-12-05T17:59:00Z" },
  { ref: "search-api", region: "London", status: "ready", deploys: 530, updated: "2026-12-04T09:12:00Z" },
  { ref: "billing", region: "Frankfurt", status: "failed", deploys: 77, updated: "2026-12-03T22:31:00Z" },
  { ref: "auth-gateway", region: "Virginia", status: "ready", deploys: 204, updated: "2026-11-29T11:05:00Z" },
]

const COLUMNS: DataTableColumn<Project>[] = [
  { id: "ref", header: "Project", width: 220 },
  { id: "region", header: "Region", width: 140 },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "ready", label: "Ready", variant: "success" },
      { value: "building", label: "Building", variant: "info" },
      { value: "queued", label: "Queued", variant: "warning" },
      { value: "failed", label: "Failed", variant: "destructive" },
    ],
  },
  { id: "deploys", header: "Deploys", type: "number" },
  { id: "updated", header: "Updated", type: "datetime" },
]

/**
 * The standard screen skeleton: PageHeader, a stat row, then the primary
 * content: a `DataTable` for a list. Copy this shape for every list page. For
 * one record's detail page, start from `Patterns/Detail`; for a settings
 * page, `Patterns/Settings`.
 */
export const ListPage: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Operations"
        title="Projects"
        description="Every project deployed through Acme."
        actions={
          <>
            <Button variant="outline" size="sm">
              <DownloadIcon /> Export
            </Button>
            <Button size="sm">
              <PlusIcon /> New project
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Deployments today" value="1,284" trend={{ direction: "up", value: "+8.2%" }} />
        <Stat label="Building now" value="6" />
        <Stat
          label="Failures"
          value="4"
          trend={{ direction: "down", value: "3 fewer", inverted: true }}
        />
      </div>

      <Tabs defaultValue="all" className="mt-8">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <DataTable
            mode="client"
            aria-label="Projects"
            columns={COLUMNS}
            rows={ROWS}
            rowId="ref"
            selectable
            defaultState={{ pageSize: 10 }}
            rowHref={(row) => `/projects/${row.ref}`}
            rowActions={(row) => [
              { label: "Redeploy", icon: <RotateCcwIcon />, onSelect: () => toast(`Redeploying ${row.ref}`) },
              "separator",
              {
                label: "Delete",
                icon: <Trash2Icon />,
                destructive: true,
                onSelect: () => toast.error(`Deleted ${row.ref}`),
              },
            ]}
            bulkActions={(selection, { clearSelection }) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  toast(`Redeploying ${selection.all ? selection.count : selection.ids.length} projects`)
                  clearSelection()
                }}
              >
                <RotateCcwIcon /> Redeploy
              </Button>
            )}
          />
        </TabsContent>
        <TabsContent value="issues">
          <EmptyState
            icon={<TruckIcon />}
            title="No failures right now"
            description="Deployments that fail or roll back will collect here."
          />
        </TabsContent>
      </Tabs>
    </div>
  ),
}

/**
 * A PageHeader opening a view nested under the page's own `h1` — a settings
 * tab, say. `as="h2"` keeps one `h1` per page; the title keeps its size.
 */
export const NestedView: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="sr-only">Settings</h1>
      <PageHeader
        as="h2"
        eyebrow="Settings"
        title="Billing"
        description="Your plan, invoices and payment method."
        actions={<Button size="sm">Change plan</Button>}
      />
    </div>
  ),
}
