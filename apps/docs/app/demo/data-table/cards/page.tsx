// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// Decision 16: FilterBar above something that is not a table, with its own
// hook, parsed by the same server-side function.

import { Badge, Card, CardContent, CardHeader, CardTitle, PageHeader, parseDataTableSearchParams, type SearchParamsRecord } from "@glowitd/ui"

import { URL_OPTIONS, STATUS_OPTIONS } from "../columns"
import { queryDeployments } from "../mock-api"
import { CardsFilterBar } from "./filter-bar"

export default async function CardsPage({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  const state = parseDataTableSearchParams(await searchParams, { ...URL_OPTIONS, defaults: { ...URL_OPTIONS.defaults, pageSize: 12 } })
  const { rows, total } = await queryDeployments(state, { delay: 300 })
  return (
    <>
      <PageHeader eyebrow="Client mode" title="FilterBar on cards" description={`${total.toLocaleString("en-US")} deployments match.`} />
      <CardsFilterBar />
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => {
          const status = STATUS_OPTIONS.find((s) => s.value === row.status)!
          return (
            <Card key={row.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span className="truncate">{row.project}</span>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                <code className="font-mono text-xs">{row.branch}</code> · {row.author.name} · {row.created}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
