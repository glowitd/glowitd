"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { parseDataTableSearchParams, writeDataTableSearchParams, type ParseDataTableOptions } from "./search-params"
import type { DataTableState, FilterValue } from "./types"

export type UseDataTableUrlStateOptions = ParseDataTableOptions & {
  /** `"replace"` (default) keeps one history entry per page; `"push"` adds one per change. */
  history?: "push" | "replace"
  /** Milliseconds to wait after typing before the search reaches the URL. Default 300. */
  searchDebounce?: number
}

export type DataTableUrlState = {
  /** The state to render: the URL's, with any change still in flight laid over it. */
  state: DataTableState
  onStateChange: (next: DataTableState) => void
  /** `true` from a change until the server has rendered the new rows. */
  isPending: boolean
}

/**
 * Keeps a server-mode table's state in the URL. Spread the result onto
 * `DataTable`: `<DataTable mode="server" {...useDataTableUrlState()} />`.
 *
 * Each change navigates inside a transition, so the Server Component page
 * re-renders with new `searchParams` and `isPending` stays `true` until the
 * new rows arrive. The change is applied optimistically, so a sort arrow or a
 * filter chip moves at once rather than when the fetch finishes.
 */
export function useDataTableUrlState(options: UseDataTableUrlStateOptions = {}): DataTableUrlState {
  const { history = "replace", searchDebounce = 300, ...parse } = options
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = React.useTransition()

  // `parse` is a fresh object each render; key the memo on its serialisable parts.
  const parseKey = JSON.stringify(parse)
  const urlState = React.useMemo(
    () => parseDataTableSearchParams(new URLSearchParams(searchParams?.toString() ?? ""), parse),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchParams, parseKey]
  )
  const [optimistic, setOptimistic] = React.useOptimistic(urlState)

  // The search box changes on every keystroke. It shows at once through a
  // local override, and reaches the URL after a pause.
  const [typed, setTyped] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const navigate = React.useCallback(
    (next: DataTableState) => {
      const params = writeDataTableSearchParams(new URLSearchParams(searchParams?.toString() ?? ""), next, {
        prefix: parse.prefix,
        defaults: parse.defaults,
      })
      const query = params.toString()
      const href = query ? `${pathname}?${query}` : pathname
      startTransition(() => {
        setOptimistic(next)
        if (history === "push") router.push(href, { scroll: false })
        else router.replace(href, { scroll: false })
      })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchParams, pathname, router, history, parseKey]
  )

  const onStateChange = React.useCallback(
    (next: DataTableState) => {
      const current = { ...optimistic, q: typed ?? optimistic.q }
      if (next.q !== current.q) {
        setTyped(next.q)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
          setTyped(null)
          navigate({ ...next, page: 1, cursor: undefined })
        }, searchDebounce)
        return
      }
      navigate(next)
    },
    [optimistic, typed, navigate, searchDebounce]
  )

  React.useEffect(() => () => clearTimeout(timer.current), [])

  return { state: typed === null ? optimistic : { ...optimistic, q: typed }, onStateChange, isPending }
}

/**
 * `FilterBar`'s own URL state, for a list that is not a `DataTable`: a grid of
 * cards or an activity feed. It reads and writes the same keys as
 * `useDataTableUrlState`, so the page's parser is the same.
 */
export function useFilterState(options: UseDataTableUrlStateOptions = {}) {
  const { state, onStateChange, isPending } = useDataTableUrlState(options)
  return {
    filters: state.filters,
    q: state.q,
    onFiltersChange: (filters: FilterValue[]) => onStateChange({ ...state, filters, page: 1, cursor: undefined }),
    onQueryChange: (q: string) => onStateChange({ ...state, q }),
    isPending,
  }
}
