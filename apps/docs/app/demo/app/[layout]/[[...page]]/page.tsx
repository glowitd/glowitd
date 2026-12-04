import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  Stat,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@glowitd/ui"
import { PlusIcon, SparklesIcon } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ALL_SLUGS, LAYOUTS, findPage, href, isLayout } from "../../fixtures"

export function generateStaticParams() {
  return LAYOUTS.flatMap((l) =>
    ALL_SLUGS.map((slug) => ({ layout: l.value, page: slug ? [slug] : [] }))
  )
}

const DEPLOYMENTS = [
  { ref: "dpl_8f3k2a", project: "checkout-service", branch: "main", age: "2m", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2b", project: "marketing-site", branch: "feat/pricing", age: "4m", status: "Building", tone: "info" },
  { ref: "dpl_8f3k2c", project: "billing-api", branch: "main", age: "9m", status: "Queued", tone: "warning" },
  { ref: "dpl_8f3k2d", project: "search-worker", branch: "fix/index", age: "21m", status: "Failed", tone: "destructive" },
  { ref: "dpl_8f3k2e", project: "checkout-service", branch: "feat/apple-pay", age: "1h", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2f", project: "docs", branch: "main", age: "3h", status: "Ready", tone: "success" },
] as const

export default async function AppDemoPage({
  params,
}: {
  params: Promise<{ layout: string; page?: string[] }>
}) {
  const { layout, page = [] } = await params
  const found = findPage(page.join("/"))
  if (!isLayout(layout) || !found) notFound()

  if (found.page.slug !== "deployments") {
    return (
      <>
        <PageHeader eyebrow={found.group} title={found.page.label} />
        <EmptyState
          icon={<SparklesIcon />}
          title={`${found.page.label} is not part of the demo`}
          description="Every page in the navigation is a real route, so the active state, the breadcrumb and the mobile menus behave as they would in your app. Only Deployments has content."
          action={
            <Button size="sm" asChild>
              <Link href={href(layout, "deployments")}>Open Deployments</Link>
            </Button>
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Build"
        title="Deployments"
        description="Every build across the workspace, newest first."
        actions={
          <Button size="sm">
            <PlusIcon /> New deployment
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Deployments today" value="1,284" trend={{ direction: "up", value: "+8.2%" }} />
        <Stat label="Building now" value="37" hint="Across four regions" />
        <Stat label="Failures" value="4" trend={{ direction: "down", value: "3 fewer", inverted: true }} />
      </div>
      <div className="border-border mt-6 rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Deployment</TableHead>
              <TableHead>Project</TableHead>
              <TableHead className="hidden sm:table-cell">Branch</TableHead>
              <TableHead className="hidden sm:table-cell">Age</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {DEPLOYMENTS.map((row) => (
              <TableRow key={row.ref}>
                <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                <TableCell>{row.project}</TableCell>
                <TableCell className="text-muted-foreground hidden font-mono text-xs sm:table-cell">
                  {row.branch}
                </TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">{row.age}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={row.tone}>{row.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
