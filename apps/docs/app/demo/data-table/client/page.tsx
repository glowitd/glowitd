// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { PageHeader } from "@glowitd/ui"

import { allDeployments } from "../mock-api"
import { ClientTable } from "./table"

export default function ClientModePage() {
  // 1,240 rows to the browser: past 200 in the DOM, so virtualisation turns on.
  const rows = allDeployments()
  return (
    <>
      <PageHeader
        eyebrow="Client mode"
        title="Everything on"
        description="The whole array in memory: sorting, filters, search, grouping with aggregates, reordering, resizing, pinning, density, views in localStorage, CSV export and window virtualisation."
      />
      <ClientTable rows={rows} />
    </>
  )
}
