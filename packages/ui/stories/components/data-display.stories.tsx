import type { Meta, StoryObj } from "@storybook/react"

import { Avatar, AvatarFallback } from "../../src/components/avatar"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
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
          <CardTitle>Carrier proxy host</CardTitle>
          <CardDescription>Three proxies, one deployable.</CardDescription>
          <CardAction>
            <Badge variant="success">Live</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          A shared framework, a shared test runner, and one place to reason over the estate.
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
          <CardTitle>Legacy proxies</CardTitle>
          <CardDescription>Scheduled for decommission.</CardDescription>
          <CardAction>
            <Badge variant="warning">Draining</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Traffic is being shifted carrier by carrier.
        </CardContent>
      </Card>
    </div>
  ),
}

export const Stats: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
      <Stat
        label="Proxies consolidated"
        value="3"
        trend={{ direction: "up", value: "+2 this week" }}
      />
      <Stat
        label="Build time"
        value="41s"
        trend={{ direction: "down", value: "2m 10s faster", inverted: true }}
      />
      <Stat label="Test suites" value="1" hint="Vitest, everywhere" />
    </div>
  ),
}

const ROWS = [
  { ref: "GFS-104882", carrier: "DPD", status: "Delivered", tone: "success" },
  { ref: "GFS-104883", carrier: "Evri", status: "In transit", tone: "info" },
  { ref: "GFS-104884", carrier: "Royal Mail", status: "Delayed", tone: "warning" },
  { ref: "GFS-104885", carrier: "Amazon", status: "Failed", tone: "destructive" },
] as const

export const Tables: Story = {
  render: () => (
    <div className="max-w-3xl">
      <Table>
        <TableCaption>Consignments booked today.</TableCaption>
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
    </div>
  ),
}

export const AvatarsAndDividers: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>JC</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-medium">John Clarke</p>
          <p className="text-muted-foreground text-xs">Engineering</p>
        </div>
      </div>
      <Separator />
      <ScrollArea className="border-border h-32 rounded-md border p-3">
        <div className="space-y-2 text-sm">
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="text-muted-foreground">
              Tracking event {i + 1}
            </p>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
}
