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
  { ref: "GFS-104882", carrier: "DPD", status: "Delivered", tone: "success" },
  { ref: "GFS-104883", carrier: "Evri", status: "In transit", tone: "info" },
  { ref: "GFS-104884", carrier: "Royal Mail", status: "Delayed", tone: "warning" },
] as const

/**
 * The standard screen skeleton: PageHeader, a stat row, then the primary
 * content. Copy this shape for every list or detail page.
 */
export const ListPage: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Operations"
        title="Shipments"
        description="Every consignment booked through the carrier proxy host."
        actions={
          <>
            <Button variant="outline" size="sm">
              <DownloadIcon /> Export
            </Button>
            <Button size="sm">
              <PlusIcon /> New shipment
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Booked today" value="1,284" trend={{ direction: "up", value: "+8.2%" }} />
        <Stat label="In transit" value="613" />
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
                <TableHead>Reference</TableHead>
                <TableHead>Carrier</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((row) => (
                <TableRow key={row.ref}>
                  <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                  <TableCell>{row.carrier}</TableCell>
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
            title="No issues right now"
            description="Consignments that a carrier rejects or delays will collect here."
          />
        </TabsContent>
      </Tabs>
    </div>
  ),
}
