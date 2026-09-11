import type { Meta, StoryObj } from "@storybook/react"
import { CheckCircle2Icon, InfoIcon, TriangleAlertIcon, XOctagonIcon, InboxIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "../../src/components/alert"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { EmptyState } from "../../src/components/empty-state"
import { Progress } from "../../src/components/progress"
import { Skeleton } from "../../src/components/skeleton"
import { Spinner } from "../../src/components/spinner"
import { toast } from "sonner"

const meta: Meta = { title: "Components/Feedback", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const Alerts: Story = {
  render: () => (
    <div className="grid max-w-xl gap-3">
      <Alert>
        <InfoIcon />
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Three proxies are queued for consolidation.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>Bookings pause between 02:00 and 02:30 on Sunday.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <CheckCircle2Icon />
        <AlertTitle>Deployed</AlertTitle>
        <AlertDescription>carrier-proxy-host is live on production.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Rate limit close</AlertTitle>
        <AlertDescription>92% of the hourly Evri quota is used.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <XOctagonIcon />
        <AlertTitle>Booking failed</AlertTitle>
        <AlertDescription>The carrier rejected the consignment: invalid postcode.</AlertDescription>
      </Alert>
    </div>
  ),
}

export const Badges: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="muted">Muted</Badge>
      <Badge variant="success">Delivered</Badge>
      <Badge variant="warning">Delayed</Badge>
      <Badge variant="info">In transit</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  ),
}

export const Loading: Story = {
  render: () => (
    <div className="grid max-w-md gap-6">
      <div className="flex items-center gap-3">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" />
        <Spinner size="xl" />
      </div>
      <Progress value={64} />
      <div className="space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  ),
}

export const Toasts: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => toast("Consignment saved")}>Default</Button>
      <Button variant="outline" onClick={() => toast.success("Booked with DPD")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Carrier responded slowly")}>
        Warning
      </Button>
      <Button variant="outline" onClick={() => toast.error("Carrier rejected the booking")}>
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise((r) => setTimeout(r, 1500)), {
            loading: "Contacting carrier…",
            success: "Label generated",
            error: "Carrier timed out",
          })
        }
      >
        Promise
      </Button>
    </div>
  ),
}

export const Empty: Story = {
  render: () => (
    <div className="max-w-xl">
      <EmptyState
        icon={<InboxIcon />}
        title="No shipments yet"
        description="Shipments appear here as soon as a carrier accepts a booking."
        action={<Button size="sm">Create a booking</Button>}
      />
    </div>
  ),
}
