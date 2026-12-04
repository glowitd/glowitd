import type { Meta, StoryObj } from "@storybook/react"
import { ChevronsUpDownIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "../../src/components/avatar"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../src/components/collapsible"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../src/components/card"
import { ScrollArea } from "../../src/components/scroll-area"
import { Separator } from "../../src/components/separator"
import { Stat } from "../../src/components/stat"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/table"

const meta: Meta = { title: "Components/Data display", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const Cards: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Checkout service</CardTitle>
          <CardDescription>Deployed from main, 12 minutes ago.</CardDescription>
          <CardAction>
            <Badge variant="success">Live</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Serving from four regions. The last deployment took 41 seconds to build.
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="ghost" size="sm">
            Logs
          </Button>
          <Button size="sm">Open</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Legacy worker</CardTitle>
          <CardDescription>Scheduled for decommission.</CardDescription>
          <CardAction>
            <Badge variant="warning">Draining</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Traffic is being shifted region by region.
        </CardContent>
      </Card>
    </div>
  ),
}

export const Stats: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
      <Stat
        label="Deployments today"
        value="248"
        trend={{ direction: "up", value: "+18%" }}
      />
      <Stat
        label="Build time"
        value="41s"
        trend={{ direction: "down", value: "2m 10s faster", inverted: true }}
      />
      <Stat label="Regions" value="4" hint="London, Frankfurt, Virginia, Sydney" />
    </div>
  ),
}

const ROWS = [
  { ref: "checkout-service", region: "London", status: "Ready", tone: "success" },
  { ref: "web-storefront", region: "Frankfurt", status: "Building", tone: "info" },
  { ref: "image-worker", region: "Virginia", status: "Queued", tone: "warning" },
  { ref: "legacy-worker", region: "Sydney", status: "Failed", tone: "destructive" },
] as const

export const Tables: Story = {
  render: () => (
    <div className="max-w-3xl">
      <Table>
        <TableCaption>Deployments in the last hour.</TableCaption>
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
    </div>
  ),
}

export const AvatarsAndDividers: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>SR</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-medium">Sam Rivera</p>
          <p className="text-muted-foreground text-xs">Engineering</p>
        </div>
      </div>
      <Separator />
      <ScrollArea className="border-border h-32 rounded-md border p-3">
        <div className="space-y-2 text-sm">
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="text-muted-foreground">
              Deployment {i + 1}
            </p>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
}

export const CollapsibleExample: Story = {
  name: "Collapsible",
  render: () => (
    <Collapsible className="max-w-sm space-y-2">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium">3 environment variables</p>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm">
            Show all <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="border-border rounded-md border px-3 py-2 font-mono text-sm">DATABASE_URL</div>
      <CollapsibleContent className="space-y-2">
        <div className="border-border rounded-md border px-3 py-2 font-mono text-sm">REDIS_URL</div>
        <div className="border-border rounded-md border px-3 py-2 font-mono text-sm">SENTRY_DSN</div>
      </CollapsibleContent>
    </Collapsible>
  ),
}
