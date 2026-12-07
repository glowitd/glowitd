/**
 * Storybook stand-in for `next/navigation`, aliased in `main.ts`. Storybook runs
 * on Vite, not Next, so there is no App Router to read the URL from. This
 * keeps one fake URL, a path and a query, that `next/link` (also mocked) and
 * `useRouter` update, so clicking through `AppShell`'s navigation moves the
 * active item, and `useDataTableUrlState` and `useFilterState` read and write
 * their state as they would in an app.
 *
 * `push` adds a history entry and `replace` swaps the current one, so `back`
 * and `forward` step through them as the browser would. The fake URL never
 * touches Storybook's own address bar.
 */
import { useSyncExternalStore } from "react"

type Entry = { pathname: string; search: string }

let entries: Entry[] = [{ pathname: "/", search: "" }]
let index = 0
const listeners = new Set<() => void>()

function parse(href: string): Entry {
  const url = new URL(href, "http://storybook.local")
  return { pathname: url.pathname || "/", search: url.search.replace(/^\?/, "") }
}

function emit() {
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Moves to `href`, adding a history entry. */
export function setMockPathname(href: string) {
  entries = [...entries.slice(0, index + 1), parse(href)]
  index = entries.length - 1
  emit()
}

/** Replaces the current history entry with `href`. */
function replaceMockUrl(href: string) {
  entries = entries.map((entry, i) => (i === index ? parse(href) : entry))
  emit()
}

/** Starts over at `href` with one history entry, as a story does when it mounts. */
export function resetMockUrl(href = "/") {
  entries = [parse(href)]
  index = 0
  emit()
}

function go(delta: number) {
  const next = Math.min(entries.length - 1, Math.max(0, index + delta))
  if (next === index) return
  index = next
  emit()
}

/** The fake URL as `/path?query`, and how many history entries sit before and after it. */
export function useMockUrl() {
  const href = useSyncExternalStore(subscribe, currentHref, currentHref)
  const position = useSyncExternalStore(subscribe, () => index, () => index)
  const length = useSyncExternalStore(subscribe, () => entries.length, () => entries.length)
  return { href, canGoBack: position > 0, canGoForward: position < length - 1 }
}

function currentHref() {
  const { pathname, search } = entries[index]!
  return search ? `${pathname}?${search}` : pathname
}

export function usePathname() {
  return useSyncExternalStore(
    subscribe,
    () => entries[index]!.pathname,
    () => entries[index]!.pathname
  )
}

// One URLSearchParams per query string, so a component that keys a memo on it
// sees the same object until the query changes, as with Next.
let cachedSearch: string | undefined
let cachedParams = new URLSearchParams()

function currentParams() {
  const { search } = entries[index]!
  if (search !== cachedSearch) {
    cachedSearch = search
    cachedParams = new URLSearchParams(search)
  }
  return cachedParams
}

export function useSearchParams() {
  return useSyncExternalStore(subscribe, currentParams, currentParams)
}

const router = {
  push: (href: string) => setMockPathname(href),
  replace: (href: string) => replaceMockUrl(href),
  back: () => go(-1),
  forward: () => go(1),
  refresh() {},
  prefetch() {},
}

export function useRouter() {
  return router
}
