import type { Meta, StoryObj } from "@storybook/react"
import { DownloadIcon, PlusIcon, TruckIcon } from "lucide-react"

import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { EmptyState } from "../../src/components/empty-state"
import { PageHeader } from "../../src/components/page-header"
import { Stat } from "../../src/components/stat"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/table"

const meta: Meta = { title: "Patterns/Page", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const ROWS = [
  { ref: "checkout-service", region: "London", status: "Ready", tone: "success" },
  { ref: "web-storefront", region: "Frankfurt", status: "Building", tone: "info" },
  { ref: "image-worker", region: "Virginia", status: "Queued", tone: "warning" },
] as const

/**
 * The standard screen skeleton: PageHeader, a stat row, then the primary
 * content. Copy this shape for every list page. For one record's detail
 * page, start from `Patterns/Detail`; for a settings page, `Patterns/Settings`.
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Region</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((row) => (
                <TableRow key={row.ref}>
                  <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                  <TableCell>{row.region}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={row.tone}>{row.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
