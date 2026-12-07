"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { FilterBar, useFilterState } from "@glowitd/ui"

import { URL_OPTIONS } from "../columns"

export function CardsFilterBar() {
  const filter = useFilterState({ ...URL_OPTIONS, defaults: { ...URL_OPTIONS.defaults, pageSize: 12 } })
  return (
    <div className="flex items-center gap-3">
      <FilterBar
        className="flex-1"
        fields={URL_OPTIONS.fields}
        filters={filter.filters}
        onFiltersChange={filter.onFiltersChange}
        q={filter.q}
        onQueryChange={filter.onQueryChange}
      />
      {filter.isPending ? <span className="text-muted-foreground text-sm">Loading…</span> : null}
    </div>
  )
}
