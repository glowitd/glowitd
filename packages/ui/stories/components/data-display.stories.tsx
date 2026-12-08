import type { Meta, StoryObj } from "@storybook/react"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "../../src/components/avatar"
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
import { StatusDot } from "../../src/components/status-dot"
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

/**
 * A table wider than its container scrolls sideways. Its wrapper is then a
 * `region` in the Tab order, named by the caption, so a keyboard can reach it
 * and scroll it with the arrow keys. A table that fits adds no Tab stop.
 */
export const WideTable: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table>
        <TableCaption>Deployments in the last hour, by region.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Region</TableHead>
            <TableHead>Commit</TableHead>
            <TableHead>Started</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((row) => (
            <TableRow key={row.ref}>
              <TableCell className="font-mono text-xs">{row.ref}</TableCell>
              <TableCell>{row.region}</TableCell>
              <TableCell className="font-mono text-xs">3f9a7c2</TableCell>
              <TableCell>4 minutes ago</TableCell>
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

const DOTS = [
  { variant: "success", text: "Running" },
  { variant: "warning", text: "Degraded" },
  { variant: "info", text: "Building" },
  { variant: "destructive", text: "Failed" },
  { variant: "muted", text: "Stopped" },
] as const

const SURFACES = [
  { name: "Page", className: "" },
  { name: "Card", className: "bg-card text-card-foreground border-border rounded-lg border" },
  { name: "Muted", className: "bg-muted rounded-lg" },
]

/** Every variant beside its text, still and pulsing, on the page, a card and a muted surface. */
export const StatusDots: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
      {SURFACES.map((surface) => (
        <div key={surface.name} className={`space-y-3 p-4 ${surface.className}`}>
          <p className="text-muted-foreground text-xs">{surface.name}</p>
          {DOTS.map(({ variant, text }) => (
            <div key={variant} className="flex items-center gap-6 text-sm">
              <span className="flex w-24 items-center gap-2">
                <StatusDot variant={variant} /> {text}
              </span>
              <span className="flex items-center gap-2">
                <StatusDot variant={variant} pulse /> {text}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
}

const SERVICES = [
  { variant: "success", label: "Running", service: "api", region: "iad1" },
  { variant: "info", label: "Deploying", service: "web", region: "fra1" },
  { variant: "destructive", label: "Failed", service: "worker", region: "sfo1" },
] as const

/** A dot alone carries its state in `label`, which is read out in its place. */
export const StatusDotsInATable: Story = {
  render: () => (
    <div className="max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <span className="sr-only">Status</span>
            </TableHead>
            <TableHead>Service</TableHead>
            <TableHead className="text-right">Region</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SERVICES.map(({ variant, label, service, region }) => (
            <TableRow key={service}>
              <TableCell>
                <StatusDot variant={variant} pulse={variant === "info"} label={label} />
              </TableCell>
              <TableCell className="font-medium">{service}</TableCell>
              <TableCell className="text-muted-foreground text-right">{region}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
}

const PEOPLE = ["SR", "JL", "MK", "AP", "TN", "DW"]

/** Each size with three avatars shown and the rest counted, then `AvatarBadge` at each size. */
export const AvatarGroups: Story = {
  render: () => (
    <div className="space-y-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-4">
          <p className="text-muted-foreground w-16 text-xs">{size}</p>
          <AvatarGroup aria-label="Project members">
            {PEOPLE.slice(0, 3).map((initials) => (
              <Avatar key={initials} size={size}>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount label={`${PEOPLE.length - 3} more members`}>
              +{PEOPLE.length - 3}
            </AvatarGroupCount>
          </AvatarGroup>
        </div>
      ))}
      <div className="flex items-center gap-4">
        <p className="text-muted-foreground w-16 text-xs">badge</p>
        <div className="flex items-center gap-4">
          {(["sm", "default", "lg"] as const).map((size) => (
            <Avatar key={size} size={size}>
              <AvatarFallback>SR</AvatarFallback>
              <AvatarBadge className="bg-success">
                <span className="sr-only">Online</span>
              </AvatarBadge>
            </Avatar>
          ))}
          <Avatar size="lg">
            <AvatarFallback>JL</AvatarFallback>
            <AvatarBadge>
              <CheckIcon />
              <span className="sr-only">Verified</span>
            </AvatarBadge>
          </Avatar>
        </div>
      </div>
    </div>
  ),
}
