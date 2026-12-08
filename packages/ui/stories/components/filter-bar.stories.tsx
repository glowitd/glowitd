import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { Badge } from "../../src/components/badge"
import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card"
import { FilterBar } from "../../src/components/filter-bar"
import { useFilterState } from "../../src/hooks/use-data-table-url-state"
import { defineDataTable, parseDataTableSearchParams } from "../../src/lib/data-table-config"
import type { DataTableFilter, DataTableFilterField } from "../../src/lib/data-table-model"
import { resetMockUrl, useMockUrl, useSearchParams } from "../../.storybook/next-mocks/navigation"
import { STATUS_OPTIONS, queryDeployments, type Deployment } from "./_deployments"

const meta: Meta = { title: "Components/FilterBar", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A 390 px phone, the width the docs are checked at. */
const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

/** One field of every filter type. */
const FIELDS: DataTableFilterField[] = [
  { id: "name", label: "Deployment", type: "text" },
  { id: "size", label: "Size (MB)", type: "number" },
  { id: "status", label: "Status", type: "enum", options: [...STATUS_OPTIONS] },
  { id: "created", label: "Created", type: "date" },
  { id: "production", label: "Production", type: "boolean" },
]

/** A filter of every type and operator shape: what each chip reads like. */
const EVERY_TYPE: DataTableFilter[] = [
  { column: "name", type: "text", operator: "starts-with", value: "web" },
  { column: "size", type: "number", operator: "between", value: [50, 400] },
  { column: "status", type: "enum", operator: "any-of", value: ["ready", "failed"] },
  {
    column: "created",
    type: "date",
    operator: "between",
    value: { from: "2026-11-01", to: "2026-11-30" },
  },
  { column: "production", type: "boolean", operator: "is", value: true },
]

function InMemory({ initial = EVERY_TYPE }: { initial?: DataTableFilter[] }) {
  const [filters, setFilters] = React.useState(initial)
  const [q, setQ] = React.useState("")
  return (
    <div className="grid gap-4">
      <FilterBar fields={FIELDS} filters={filters} onFiltersChange={setFilters} q={q} onQueryChange={setQ} />
      <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-md p-3 font-mono text-xs">
        {JSON.stringify({ q, filters }, null, 2)}
      </pre>
    </div>
  )
}

/**
 * Every filter type, with state in memory. Click a chip to edit it, × to
 * remove it, and "+ Filter" to add one: a list of fields, then the field's
 * control. `text` and `number` take an input (two for `between`), `enum` a
 * list with check marks, `date` a range calendar with presets (one day for
 * `before` and `after`), and `boolean` yes or no.
 */
export const EveryFilterType: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <InMemory />
    </div>
  ),
}

/** No filters yet: the search box and "+ Filter". */
export const Empty: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <InMemory initial={[]} />
    </div>
  ),
}

/**
 * Below `md` the chips move into a bottom `Drawer` behind "Filters (5)"; the
 * search box stays in the bar. The story opens the drawer: swipe it down, or
 * press Escape, to close it.
 */
export const PhoneDrawer: Story = {
  parameters: PHONE,
  render: () => <InMemory />,
  play: async ({ canvasElement }) => {
    const button = Array.from(canvasElement.querySelectorAll("button")).find((item) =>
      item.textContent?.includes("Filters (")
    )
    button?.click()
  },
}

/* ------------------------------------------------------ above a grid of cards */

/** What an app would make in a module with no "use client": the cards' fields, with no columns. */
const cardsList = defineDataTable({ extraFilterFields: FIELDS, defaults: { pageSize: 12 } })

function DeploymentCards() {
  // The page, as a Server Component would be: parse the URL, fetch.
  const searchParams = useSearchParams()
  const state = React.useMemo(() => parseDataTableSearchParams(cardsList, searchParams), [searchParams])
  const [data, setData] = React.useState<{ rows: Deployment[]; total: number } | null>(null)
  React.useEffect(() => {
    let current = true
    queryDeployments(state, { delay: 300 }).then((result) => {
      if (current) setData(result)
    })
    return () => {
      current = false
    }
  }, [state])

  return (
    <div className="grid gap-4">
      <CardFilters />
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {data ? `${data.total.toLocaleString("en-US")} deployments match.` : "Loading…"}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.rows.map((row) => {
          const status = STATUS_OPTIONS.find((option) => option.value === row.status)!
          return (
            <Card key={row.id} className="gap-3 py-4">
              <CardHeader className="px-4">
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  <span className="truncate">{row.name}</span>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground px-4 text-sm">
                <code className="font-mono text-xs">{row.branch}</code> · {row.author.name} ·{" "}
                {row.size.toLocaleString("en-US")} MB
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

/** The client component an app writes: the hook, spread onto the bar. */
function CardFilters() {
  return <FilterBar {...useFilterState(cardsList)} />
}

function MockUrl() {
  const { href } = useMockUrl()
  return (
    <code className="bg-muted text-muted-foreground block rounded-md px-2 py-1 font-mono text-xs break-all">
      {decodeURIComponent(href)}
    </code>
  )
}

/**
 * `FilterBar` above a grid of cards rather than a table. `useFilterState`
 * keeps the filters and search in the URL, and the page reads them back with
 * `parseDataTableSearchParams` and the same config, here with a 300 ms mock
 * API. The config has no columns: its `extraFilterFields` are every field.
 */
export const AboveCards: Story = {
  loaders: [
    async () => {
      resetMockUrl("/deployments?f.status.any-of=failed&f.production.is=true")
      return {}
    },
  ],
  render: () => (
    <div className="mx-auto grid w-full max-w-5xl gap-4">
      <MockUrl />
      <DeploymentCards />
    </div>
  ),
}

/** While a change loads, the bar shows a spinner and is `aria-busy`. */
export const Pending: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <FilterBar
        fields={FIELDS}
        filters={EVERY_TYPE.slice(0, 2)}
        onFiltersChange={() => {}}
        q="web"
        onQueryChange={() => {}}
        isPending
      />
    </div>
  ),
}
