"use client"

import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  type SidebarProps,
} from "fumadocs-ui/layouts/docs/slots/sidebar"

/**
 * Fumadocs' docs sidebar inside a labelled `<nav>`.
 *
 * The stock sidebar is an `<aside>` (a complementary landmark), so screen-reader
 * users looking for navigation do not find it. `display: contents` keeps the
 * wrapper out of the docs grid, so the layout is unchanged. It wraps both the
 * desktop sidebar and the mobile drawer.
 */
function NavSidebar(props: SidebarProps) {
  return (
    <nav aria-label="Docs navigation" className="contents">
      <Sidebar {...props} />
    </nav>
  )
}

/**
 * The docs layout's `slots.sidebar`. Fumadocs does not merge a partial
 * sidebar slot with its defaults, so the stock provider, trigger and hook are
 * passed back alongside the replacement root.
 */
export { NavSidebar, SidebarProvider, SidebarTrigger, useSidebar }
