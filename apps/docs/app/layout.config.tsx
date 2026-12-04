import { BookIcon, PackageIcon } from "lucide-react"
import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared"

import { site } from "@/lib/site"

/**
 * Shared chrome for every Fumadocs layout: the wordmark and the top-level
 * links. Kept in one file so the docs, blog and changelog headers cannot drift.
 *
 * Every `type: "icon"` link needs a `label`: Fumadocs renders it as the link's
 * `aria-label` and does not expose `text`, so without one a screen reader
 * announces a bare link. (`githubUrl` adds its own, labelled "GitHub".)
 */
export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2">
        <span className="bg-primary size-3 rounded-sm" />
        <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
        <span className="text-muted-foreground font-mono text-xs">v{site.version}</span>
      </span>
    ),
  },
  githubUrl: site.github,
  links: [
    { text: "Docs", url: "/docs", active: "nested-url" },
    { text: "Demo", url: "/demo", active: "nested-url" },
    { text: "Blog", url: "/blog", active: "nested-url" },
    { text: "Changelog", url: "/changelog", active: "nested-url" },
    {
      type: "icon",
      icon: <PackageIcon />,
      text: "npm",
      label: "npm",
      url: site.npm,
      external: true,
    },
    // Only when it has a host that resolves: see `site.storybook`.
    ...(site.storybook
      ? [
          {
            type: "icon",
            icon: <BookIcon />,
            text: "Storybook",
            label: "Storybook",
            url: site.storybook,
            external: true,
          } satisfies LinkItemType,
        ]
      : []),
  ],
}
