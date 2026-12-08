import type { Meta, StoryObj } from "@storybook/react"
import { CopyIcon, ExternalLinkIcon, RotateCcwIcon } from "lucide-react"

import { ActivityFeed } from "../../src/components/activity-feed"
import { Avatar, AvatarFallback } from "../../src/components/avatar"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card"
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../../src/components/description-list"
import { PageHeader } from "../../src/components/page-header"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../src/components/table"
import { DEPLOYMENT_HISTORY, NOW } from "../components/_activity"

const meta: Meta = { title: "Patterns/Detail", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const EVENTS = [
  {
    time: "14:02:11",
    step: "Build",
    detail: "Compiled 412 modules",
    tone: "success",
    status: "Done",
  },
  { time: "14:03:40", step: "Checks", detail: "18 of 18 passed", tone: "success", status: "Done" },
  {
    time: "14:03:52",
    step: "Promote",
    detail: "Aliased to checkout.acme.dev",
    tone: "success",
    status: "Done",
  },
] as const

/**
 * One record: PageHeader with status and actions, a grid summary, the full
 * details in a card, related rows, then the record's history in an
 * `ActivityFeed`. The frame matches `Patterns/Page`.
 */
export const DeploymentDetail: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="checkout-service"
        title={
          <span className="flex flex-wrap items-center gap-3">
            Deployment dpl_3f9a2c
            <Badge variant="success">Ready</Badge>
          </span>
        }
        description="Deployed to production from main, 4 minutes ago."
        actions={
          <>
            <Button variant="outline" size="sm">
              <RotateCcwIcon /> Roll back
            </Button>
            <Button size="sm">
              <ExternalLinkIcon /> Visit
            </Button>
          </>
        }
      />

      <DescriptionList layout="grid" className="border-y border-border py-6">
        <DescriptionItem>
          <DescriptionTerm>Environment</DescriptionTerm>
          <DescriptionDetails>Production</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Region</DescriptionTerm>
          <DescriptionDetails>London (lhr1)</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Build time</DescriptionTerm>
          <DescriptionDetails>1 min 41 s</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Created by</DescriptionTerm>
          <DescriptionDetails className="flex items-center gap-2">
            <Avatar size="sm">
              <AvatarFallback>SR</AvatarFallback>
            </Avatar>
            Sam Rivera
          </DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Source</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>Branch</DescriptionTerm>
                <DescriptionDetails className="font-mono text-xs">main</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Commit</DescriptionTerm>
                <DescriptionDetails className="flex items-center gap-1">
                  <span className="font-mono text-xs">a1b2c3d</span>
                  <Button variant="ghost" size="icon-xs" aria-label="Copy commit SHA">
                    <CopyIcon />
                  </Button>
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Message</DescriptionTerm>
                <DescriptionDetails>Fix rounding in the basket total</DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>Domain</DescriptionTerm>
                <DescriptionDetails>
                  <a href="#domain" className="text-brand underline-offset-4 hover:underline">
                    checkout.acme.dev
                  </a>
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Runtime</DescriptionTerm>
                <DescriptionDetails>Node.js 22</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Build command</DescriptionTerm>
                <DescriptionDetails>
                  <span aria-hidden className="text-muted-foreground">
                    —
                  </span>
                  <span className="sr-only">Not set</span>
                </DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      </div>

      <h2 className="mt-10 mb-3 text-base font-semibold text-foreground">Events</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Step</TableHead>
            <TableHead>Detail</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {EVENTS.map((event) => (
            <TableRow key={event.step}>
              <TableCell className="font-mono text-xs">{event.time}</TableCell>
              <TableCell>{event.step}</TableCell>
              <TableCell>{event.detail}</TableCell>
              <TableCell className="text-right">
                <Badge variant={event.tone}>{event.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <h2 className="mt-10 mb-4 text-base font-semibold text-foreground">History</h2>
      <ActivityFeed items={DEPLOYMENT_HISTORY} now={NOW} />
    </div>
  ),
}
