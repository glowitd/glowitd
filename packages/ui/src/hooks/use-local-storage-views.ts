"use client"

import * as React from "react"

import type { DataTableView, DataTableViewState } from "../lib/data-table-view"

/** What `useLocalStorageViews` returns: spread it onto a `DataTable`. */
export type LocalStorageViews = {
  /** The saved views, in the order they were first saved. Empty on the server and during hydration. */
  views: DataTableView[]
  /** Saves a view under `name`, replacing a view of the same name. Throws if the browser refuses to store it. */
  onSaveView: (name: string, view: DataTableViewState) => DataTableView
  /** Deletes the view with this id. */
  onDeleteView: (id: string) => void
}

const NO_VIEWS: DataTableView[] = []

/** The last text read for each key, and the views parsed from it, so a snapshot is the same array until the text changes. */
const cache = new Map<string, { raw: string | null; views: DataTableView[] }>()
/** Components reading each key in this tab: a write here fires no `storage` event here. */
const listeners = new Map<string, Set<() => void>>()

function isView(value: unknown): value is DataTableView {
  if (typeof value !== "object" || value === null) return false
  const view = value as Partial<DataTableView>
  return (
    typeof view.id === "string" &&
    typeof view.name === "string" &&
    typeof view.layout === "object" &&
    Array.isArray(view.sort) &&
    Array.isArray(view.filters)
  )
}

function parse(raw: string | null): DataTableView[] {
  if (!raw) return NO_VIEWS
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return NO_VIEWS
    // A view saved before `grouping` or `q` existed still opens.
    return value.filter(isView).map((view) => ({ ...view, q: view.q ?? "", grouping: view.grouping ?? [] }))
  } catch {
    return NO_VIEWS
  }
}

function read(key: string): DataTableView[] {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(key)
  } catch {
    // Storage turned off, or blocked for this origin.
    return NO_VIEWS
  }
  const cached = cache.get(key)
  if (cached && cached.raw === raw) return cached.views
  const views = parse(raw)
  cache.set(key, { raw, views })
  return views
}

function write(key: string, views: DataTableView[]) {
  window.localStorage.setItem(key, JSON.stringify(views))
  for (const listener of listeners.get(key) ?? []) listener()
}

function subscribe(key: string, listener: () => void) {
  const set = listeners.get(key) ?? new Set()
  set.add(listener)
  listeners.set(key, set)
  // Another tab saved or deleted a view.
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    set.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Saved views kept in the browser's `localStorage`, for an app with no
 * backend to store them. Spread the result onto a `DataTable`; it lists the
 * views in its "Views" menu and saves and deletes them through these.
 *
 * ```tsx
 * "use client"
 * import { DataTable, useLocalStorageViews } from "@glowitd/ui"
 *
 * export function DeploymentsTable({ rows }: { rows: Deployment[] }) {
 *   const views = useLocalStorageViews("deployments-views")
 *   return <DataTable mode="client" aria-label="Deployments" columns={columns} rows={rows} rowId="id" {...views} />
 * }
 * ```
 *
 * The views stay in this browser only, under `key`; use a key per table.
 * Saving under a name already used replaces that view and keeps its id.
 * Other tabs see a change at once.
 *
 * Safe to render on the server: `views` is empty there and during
 * hydration, so the server's HTML and the first render in the browser match,
 * and the saved views appear straight after.
 */
export function useLocalStorageViews(key: string): LocalStorageViews {
  const views = React.useSyncExternalStore(
    React.useCallback((listener) => subscribe(key, listener), [key]),
    () => read(key),
    () => NO_VIEWS
  )
  const onSaveView = React.useCallback(
    (name: string, view: DataTableViewState) => {
      const current = read(key)
      const existing = current.find((other) => other.name === name)
      const saved: DataTableView = { ...view, id: existing?.id ?? newId(), name }
      write(
        key,
        existing ? current.map((other) => (other.id === existing.id ? saved : other)) : [...current, saved]
      )
      return saved
    },
    [key]
  )
  const onDeleteView = React.useCallback(
    (id: string) => {
      write(
        key,
        read(key).filter((view) => view.id !== id)
      )
    },
    [key]
  )
  return { views, onSaveView, onDeleteView }
}
