/**
 * PROTOTYPE — throwaway. Issue #20, item 1: `AppShell` / `Sidebar`.
 *
 * Question: what should Glow's application frame look like?
 * Three variants of the app shell, switchable via `?variant=A|B|C`, on
 * `/demo/app-shell-prototype`, each wrapping the same Deployments list page:
 *
 *   A  Top nav          — small apps, ≤ ~7 pages
 *   B  Sidebar          — wider apps, grouped pages, collapsible to icons
 *   C  Rail + panel     — very wide apps: sections on a rail, pages in a panel
 *
 * Run: `pnpm docs`, then open http://localhost:3200/demo/app-shell-prototype
 * Lives on the `prototype/app-shell` branch only; the route 404s in production.
 */

import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PrototypeSwitcher, type VariantMeta } from "./prototype-switcher"
import { VariantTopNav } from "./variant-a-top-nav"
import { VariantSidebar } from "./variant-b-sidebar"
import { VariantRail } from "./variant-c-rail"

export const metadata: Metadata = {
  title: "App shell prototype",
  robots: { index: false },
}

const VARIANTS: (VariantMeta & { Component: React.ComponentType })[] = [
  { key: "A", name: "Top nav", hint: "Small apps · ≤ 7 pages", Component: VariantTopNav },
  { key: "B", name: "Sidebar", hint: "Wider apps · grouped, collapsible (⌘B)", Component: VariantSidebar },
  { key: "C", name: "Rail + panel", hint: "Very wide apps · sections → pages", Component: VariantRail },
]

export default async function AppShellPrototypePage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>
}) {
  if (process.env.NODE_ENV === "production") notFound()

  const { variant } = await searchParams
  const current = VARIANTS.find((v) => v.key === variant?.toUpperCase()) ?? VARIANTS[0]!
  const { Component } = current

  return (
    <>
      {/* key: remount on switch so each variant starts from its own initial state */}
      <Component key={current.key} />
      <PrototypeSwitcher
        variants={VARIANTS.map(({ key, name, hint }) => ({ key, name, hint }))}
        current={current.key}
      />
    </>
  )
}
