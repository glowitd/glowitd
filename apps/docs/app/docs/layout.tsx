import { DocsLayout } from "fumadocs-ui/layouts/docs"

import { baseOptions } from "@/app/layout.config"
import { NavSidebar, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/docs-sidebar"
import { source } from "@/lib/source"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      tree={source.pageTree}
      {...baseOptions}
      // The sidebar inside a labelled <nav>; see components/docs-sidebar.tsx.
      slots={{ sidebar: { provider: SidebarProvider, root: NavSidebar, trigger: SidebarTrigger, useSidebar } }}
    >
      {children}
    </DocsLayout>
  )
}
