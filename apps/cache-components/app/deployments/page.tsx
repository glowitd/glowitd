// The server-mode list page from packages/ui/AGENTS.md, copied as it is there.
// app/deployments/page.tsx
import { Suspense } from "react"
import { PageHeader, Skeleton, parseDataTableSearchParams } from "@glowitd/ui"
import { findDeployments } from "@/lib/deployments" // your data layer: a query from the state
import { deploymentsTable } from "@/lib/deployments-table"
import { DeploymentsTable } from "./deployments-table"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function DeploymentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title="Deployments" description="Every deployment, newest first." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Deployments searchParams={searchParams} />
      </Suspense>
    </>
  )
}

// Reads the URL, so it renders on each request, inside the Suspense boundary.
async function Deployments({ searchParams }: { searchParams: SearchParams }) {
  const state = parseDataTableSearchParams(deploymentsTable, await searchParams)
  const { rows, total } = await findDeployments(state)
  return <DeploymentsTable rows={rows} rowCount={total} />
}
