// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { AppShell, ThemeToggle, UserMenu } from "@glowitd/ui"
import {
  BoxIcon,
  FilterIcon,
  InfinityIcon,
  LayersIcon,
  PencilIcon,
  RocketIcon,
  ServerIcon,
  TableIcon,
} from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "DataTable prototype",
  robots: { index: false },
}

/** Every page of the DataTable prototype, inside a real AppShell, so the sticky header is tested under its top bar. */
export default function DataTableLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      layout="sidebar"
      brand={
        <span className="flex items-center gap-2 px-2 font-semibold">
          <TableIcon className="size-4" /> DataTable prototype
        </span>
      }
      nav={[
        {
          label: "Server mode",
          icon: <ServerIcon />,
          items: [
            { label: "URL state", href: "/demo/data-table/server", icon: <RocketIcon /> },
            { label: "Editing grid", href: "/demo/data-table/editing", icon: <PencilIcon /> },
            { label: "Infinite, in a box", href: "/demo/data-table/infinite", icon: <InfinityIcon /> },
          ],
        },
        {
          label: "Client mode",
          icon: <BoxIcon />,
          items: [
            { label: "Everything on", href: "/demo/data-table/client", icon: <LayersIcon /> },
            { label: "FilterBar on cards", href: "/demo/data-table/cards", icon: <FilterIcon /> },
          ],
        },
      ]}
      user={<UserMenu name="Sam Rivera" email="sam@acme.dev" />}
      actions={<ThemeToggle />}
    >
      {children}
    </AppShell>
  )
}
