import { DocsLayout } from "fumadocs-ui/layouts/docs"
import { GlowProvider } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { NavSidebar, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/docs-sidebar"
import { source } from "@/lib/source"

/**
 * The docs layout has no top bar on desktop: its sidebar carries the site links
 * above the page tree. A "Docs" link there only duplicates the tree below it and
 * lights up beside the current page, so it is dropped here. The other links stay,
 * so the sidebar (and the mobile drawer, which is the same component) still
 * reaches the demo, blog and changelog.
 */
const links = baseOptions.links?.filter((link) => !("url" in link && link.url === "/docs"))

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The live previews need the toast portal and tooltip context. `theme={false}`
    // because Fumadocs' RootProvider already owns the theme class on <html>.
    <GlowProvider theme={false}>
      <DocsLayout
        tree={source.pageTree}
        {...baseOptions}
        links={links}
        // The sidebar inside a labelled <nav>; see components/docs-sidebar.tsx.
        slots={{ sidebar: { provider: SidebarProvider, root: NavSidebar, trigger: SidebarTrigger, useSidebar } }}
      >
        {children}
      </DocsLayout>
    </GlowProvider>
  )
}
