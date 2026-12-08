"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  parseDataTableSearchParams,
  toDataTableSearchParams,
  type DataTableConfig,
  type ParseDataTableOptions,
} from "../lib/data-table-config"
import type { DataTableFilter, DataTableFilterField, DataTableState } from "../lib/data-table-model"

export type UseDataTableUrlStateOptions = ParseDataTableOptions & {
  /** How long typing in the search box waits before it reaches the URL, in ms. Default `300`. */
  searchDelay?: number
}

/** What `useDataTableUrlState` returns: spread it onto a `DataTable`. */
export type DataTableUrlState = {
  /** The URL's state, with any change still loading laid over it. */
  state: DataTableState
  /** Writes a change into the URL. */
  onStateChange: (next: DataTableState) => void
  /** `true` from a change until the page has rendered with the new URL. */
  isPending: boolean
}

/** Do two states differ anywhere but the search and the page? */
function differsBeyondSearch(a: DataTableState, b: DataTableState): boolean {
  return (
    a.pageSize !== b.pageSize ||
    JSON.stringify(a.sort) !== JSON.stringify(b.sort) ||
    JSON.stringify(a.filters) !== JSON.stringify(b.filters)
  )
}

/**
 * Keeps a server-mode table's state in the URL, so a link can be shared and
 * Back and reload work. Spread the result onto `DataTable`; the Server
 * Component page reads the same URL with `parseDataTableSearchParams` and the
 * same `config`, and fetches.
 *
 * ```tsx
 * "use client"
 * import { DataTable, useDataTableUrlState } from "@glowitd/ui"
 * import { deploymentsTable, type Deployment } from "@/lib/deployments-table"
 *
 * export function DeploymentsTable({ rows, rowCount }: { rows: Deployment[]; rowCount: number }) {
 *   const url = useDataTableUrlState(deploymentsTable)
 *   return (
 *     <DataTable
 *       mode="server"
 *       aria-label="Deployments"
 *       columns={deploymentsTable.columns}
 *       pageSizes={deploymentsTable.pageSizes}
 *       rows={rows}
 *       rowCount={rowCount}
 *       rowId="id"
 *       filterable
 *       {...url}
 *     />
 *   )
 * }
 * ```
 *
 * Each change navigates inside a transition, so the page re-renders on the
 * server with the new `searchParams`, and `isPending` stays `true` until it
 * has. The change shows at once through `useOptimistic`: a sort arrow or a
 * chip moves on the click, not when the rows arrive.
 *
 * A page, sort, page-size or filter change pushes a history entry, so Back
 * steps through them. A search reaches the URL once the typing pauses for
 * `searchDelay`: the first pause pushes an entry and later ones replace it,
 * so Back returns to the list before the search rather than replaying each
 * word. Keys of the URL that are not the table's are kept.
 *
 * Pass the same `timeZone` as to `parseDataTableSearchParams` (both default to
 * `"UTC"`), so a date preset resolves to the same days on both sides. It reads
 * `useSearchParams`, so the page must render dynamically, which a page that
 * reads `searchParams` does. With Cache Components on, render the table in the
 * same `<Suspense>` boundary as the component that reads `searchParams`.
 */
export function useDataTableUrlState<Row>(
  config: DataTableConfig<Row>,
  options: UseDataTableUrlStateOptions = {}
): DataTableUrlState {
  const { searchDelay = 300, timeZone, locale, weekStartsOn, today } = options
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()

  const urlState = React.useMemo(
    () =>
      parseDataTableSearchParams(config, new URLSearchParams(search), {
        timeZone,
        locale,
        weekStartsOn,
        today,
      }),
    [config, search, timeZone, locale, weekStartsOn, today]
  )
  const [isPending, startTransition] = React.useTransition()
  const [optimistic, setOptimistic] = React.useOptimistic(urlState)

  // The search box shows each keystroke at once, from `typed`, and reaches
  // the URL once the typing pauses.
  const [typed, setTyped] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const state = React.useMemo(
    () => (typed === null ? optimistic : { ...optimistic, q: typed }),
    [optimistic, typed]
  )

  // Whether the current history entry is a search this hook pushed, which
  // more typing replaces rather than adding an entry per pause. Back, Forward
  // or a link elsewhere moves off that entry, so the next search pushes again.
  const searching = React.useRef(false)
  const written = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (search !== written.current) searching.current = false
  }, [search])

  const navigate = (next: DataTableState, history: "push" | "replace") => {
    const query = toDataTableSearchParams(config, next, new URLSearchParams(search)).toString()
    written.current = query
    const href = query ? `${pathname}?${query}` : pathname
    startTransition(() => {
      setOptimistic(next)
      if (history === "push") router.push(href, { scroll: false })
      else router.replace(href, { scroll: false })
    })
  }

  const onStateChange = (next: DataTableState) => {
    clearTimeout(timer.current)
    if (next.q !== state.q && !differsBeyondSearch(next, state)) {
      setTyped(next.q)
      timer.current = setTimeout(() => {
        setTyped(null)
        navigate({ ...next, page: 1 }, searching.current ? "replace" : "push")
        searching.current = true
      }, searchDelay)
      return
    }
    // Anything else goes at once, with any search still waiting.
    setTyped(null)
    searching.current = false
    navigate(next, "push")
  }

  return { state, onStateChange, isPending }
}

/** What `useFilterState` returns: spread it onto a `FilterBar`. */
export type FilterState = {
  /** The fields to offer: the config's `filterFields`. */
  fields: DataTableFilterField[]
  filters: DataTableFilter[]
  onFiltersChange: (filters: DataTableFilter[]) => void
  q: string
  onQueryChange: (q: string) => void
  /** `true` from a change until the page has rendered with the new URL. */
  isPending: boolean
}

/**
 * `FilterBar`'s URL state, for a list that is not a `DataTable`: a grid of
 * cards or an activity feed. It writes the same keys as
 * `useDataTableUrlState`, so the page reads them with the same
 * `parseDataTableSearchParams` and `config`. A filter or search change goes
 * back to page 1.
 *
 * ```tsx
 * "use client"
 * import { FilterBar, useFilterState } from "@glowitd/ui"
 * import { projectsList } from "@/lib/projects-list"
 *
 * export function ProjectFilters() {
 *   return <FilterBar {...useFilterState(projectsList)} />
 * }
 * ```
 *
 * `projectsList` comes from `defineDataTable({ extraFilterFields: [...] })` in a
 * module with no `"use client"`: with no columns, its `extraFilterFields` are
 * all the fields.
 */
export function useFilterState<Row>(
  config: DataTableConfig<Row>,
  options: UseDataTableUrlStateOptions = {}
): FilterState {
  const { state, onStateChange, isPending } = useDataTableUrlState(config, options)
  return {
    fields: config.filterFields,
    filters: state.filters,
    onFiltersChange: (filters) => onStateChange({ ...state, filters, page: 1 }),
    q: state.q,
    onQueryChange: (q) => onStateChange({ ...state, q, page: 1 }),
    isPending,
  }
}
