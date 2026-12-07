// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { PageHeader, parseDataTableSearchParams, type SearchParamsRecord } from "@glowitd/ui"

import { URL_OPTIONS } from "../columns"
import { queryDeployments } from "../mock-api"
import { EditingTable } from "./table"

export default async function EditingPage({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  const state = parseDataTableSearchParams(await searchParams, URL_OPTIONS)
  const { rows, total } = await queryDeployments(state, { delay: 150 })
  return (
    <>
      <PageHeader
        eyebrow="Server mode"
        title="Editing grid"
        description='Editing is on, so the table is a role="grid": one Tab stop, arrows move, Enter or F2 edits, Escape cancels, Tab commits. A project name containing "fail" is refused by the server.'
      />
      <EditingTable rows={rows} rowCount={total} />
    </>
  )
}
