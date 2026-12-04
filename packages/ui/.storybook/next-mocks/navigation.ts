/**
 * Storybook stand-in for `next/navigation`, aliased in `main.ts`. Storybook runs
 * on Vite, not Next, so there is no App Router to read the path from. This
 * keeps one fake pathname that `next/link` (also mocked) and `useRouter().push`
 * update, so clicking through `AppShell`'s navigation moves the active item.
 */
import { useSyncExternalStore } from "react"

let pathname = "/"
const listeners = new Set<() => void>()

export function setMockPathname(next: string) {
  pathname = next.split(/[?#]/)[0] || "/"
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePathname() {
  return useSyncExternalStore(subscribe, () => pathname, () => pathname)
}

const router = {
  push: setMockPathname,
  replace: setMockPathname,
  back() {},
  forward() {},
  refresh() {},
  prefetch() {},
}

export function useRouter() {
  return router
}

export function useSearchParams() {
  return new URLSearchParams()
}
