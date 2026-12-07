// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// The risky path, decision 5: a Server Component reads the table's state
// from `searchParams`, fetches, and hands the rows to a client table that
// writes changes back to the URL.

import { PageHeader, parseDataTableSearchParams, type SearchParamsRecord } from "@glowitd/ui"

import { URL_OPTIONS } from "../columns"
import { queryDeployments } from "../mock-api"
import { DeploymentsTable } from "./table"

export default async function ServerModePage({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  const params = await searchParams
  const state = parseDataTableSearchParams(params, URL_OPTIONS)
  const fail = params.fail === "1"
  const { rows, total } = fail ? { rows: [], total: 0 } : await queryDeployments(state)

  return (
    <>
      <PageHeader
        eyebrow="Server mode"
        title="Deployments"
        description="1,240 rows behind a mock API. Sort, filter, search and page: every change goes through the URL and a Server Component."
      />
      <pre data-testid="server-state" className="bg-muted text-muted-foreground mb-4 overflow-x-auto rounded-md p-3 font-mono text-xs">
        {JSON.stringify(state)}
      </pre>
      <DeploymentsTable rows={rows} rowCount={total} error={fail ? "The mock API returned 500." : undefined} />
    </>
  )
}
