import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared"

/**
 * Shared chrome for every Fumadocs layout: the wordmark and the top-level links.
 * Kept in one file so the docs, blog and changelog headers cannot drift.
 */
export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2">
        <span className="bg-primary size-3 rounded-sm" />
        <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
      </span>
    ),
  },
  links: [
    { text: "Docs", url: "/docs", active: "nested-url" },
    { text: "Blog", url: "/blog", active: "nested-url" },
    { text: "Changelog", url: "/changelog", active: "nested-url" },
  ],
}
