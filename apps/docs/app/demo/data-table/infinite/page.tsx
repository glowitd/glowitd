"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.
//
// The alternative to URL state: controlled `state` and `onStateChange`, with
// the app fetching through a Server Action. Infinite paging keeps its rows in
// memory, so it has nothing useful to put in the URL.
//
// The app owns the loaded pages and passes them all as `rows`; the table only
// calls `onLoadMore`. The first version let the table accumulate pages from
// `state.cursor`, and it appended stale rows while a fetch was in flight.

import * as React from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DEFAULT_DATA_TABLE_STATE,
  DataTable,
  PageHeader,
  type DataTableState,
} from "@glowitd/ui"

import { fetchPage } from "../actions"
import { columns, type Deployment } from "../columns"

export default function InfinitePage() {
  const [state, setState] = React.useState<DataTableState>({ ...DEFAULT_DATA_TABLE_STATE, pageSize: 50 })
  const [rows, setRows] = React.useState<Deployment[] | null>(null)
  const [next, setNext] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()
  const request = React.useRef(0)

  const load = React.useCallback((query: DataTableState, append: boolean) => {
    const id = ++request.current
    startTransition(async () => {
      const result = await fetchPage(query)
      // A newer query has started: drop this answer.
      if (id !== request.current) return
      startTransition(() => {
        setRows((current) => (append && current ? [...current, ...result.rows] : result.rows))
        setNext(result.nextCursor)
      })
    })
  }, [])

  React.useEffect(() => load(state, false), [state, load])

  return (
    <>
      <PageHeader
        eyebrow="Server mode"
        title="Infinite, in a box"
        description="Controlled state and a Server Action instead of the URL. height={480} makes the table scroll inside its card; rows load as you near the end."
      />
      <Card>
        <CardHeader>
          <CardTitle>Recent deployments</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            mode="server"
            aria-label="Recent deployments"
            columns={columns}
            rows={rows ?? []}
            rowId="id"
            state={state}
            onStateChange={setState}
            isPending={isPending}
            loading={rows === null}
            pagination="infinite"
            nextCursor={next}
            onLoadMore={() => next && load({ ...state, cursor: next }, true)}
            height={480}
            resizable
            pinnable
          />
        </CardContent>
      </Card>
    </>
  )
}
