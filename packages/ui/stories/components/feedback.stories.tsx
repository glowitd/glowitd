import type { Meta, StoryObj } from "@storybook/react"
import { CheckCircle2Icon, InfoIcon, TriangleAlertIcon, XOctagonIcon, InboxIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "../../src/components/alert"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { EmptyState } from "../../src/components/empty-state"
import { ErrorState } from "../../src/components/error-state"
import { Progress } from "../../src/components/progress"
import { Skeleton } from "../../src/components/skeleton"
import { Spinner } from "../../src/components/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/table"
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
        <AlertDescription>Three deployments are queued behind a running build.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>Builds pause between 02:00 and 02:30 on Sunday.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <CheckCircle2Icon />
        <AlertTitle>Deployed</AlertTitle>
        <AlertDescription>checkout-service is live in all four regions.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Rate limit close</AlertTitle>
        <AlertDescription>92% of this month&rsquo;s build minutes are used.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <XOctagonIcon />
        <AlertTitle>Build failed</AlertTitle>
        <AlertDescription>The build exited with code 1. See the logs for the failing step.</AlertDescription>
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
      <Badge variant="success">Ready</Badge>
      <Badge variant="warning">Queued</Badge>
      <Badge variant="info">Building</Badge>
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
      <Progress value={64} aria-label="Deploy progress" />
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
      <Button onClick={() => toast("Settings saved")}>Default</Button>
      <Button variant="outline" onClick={() => toast.success("Deployed to production")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Build took longer than usual")}>
        Warning
      </Button>
      <Button variant="outline" onClick={() => toast.error("Build failed — see the logs")}>
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise((r) => setTimeout(r, 1500)), {
            loading: "Building…",
            success: "Deployed",
            error: "Build timed out",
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
        title="No projects yet"
        description="Projects appear here as soon as you connect a repository."
        action={<Button size="sm">Connect a repository</Button>}
      />
    </div>
  ),
}

/** `ErrorState` standing in for a card's content that failed to load. */
export const ErrorInCard: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Build minutes</CardTitle>
        <CardDescription>Usage across the workspace this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <ErrorState
          title="Usage didn't load"
          description="We couldn't reach the billing service. Try again in a moment."
          action={
            <Button size="sm" variant="outline">
              Try again
            </Button>
          }
        />
      </CardContent>
    </Card>
  ),
}

/** `ErrorState` in a table body: one cell spanning every column, border removed. */
export const ErrorInTable: Story = {
  render: () => (
    <div className="border-border max-w-2xl rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deployment</TableHead>
            <TableHead>Project</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={3} className="whitespace-normal">
              <ErrorState
                className="border-0"
                title="Deployments didn't load"
                description="The request timed out. Try again in a moment."
                action={
                  <Button size="sm" variant="outline">
                    Try again
                  </Button>
                }
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
}
