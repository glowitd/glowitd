"use client"

import { usePathname } from "next/navigation"
import { SiteFooter, type NavLink } from "@glowitd/ui"

import { site } from "@/lib/site"

/**
 * The footer under every page of the site: home, docs, blog and changelog.
 *
 * Rendered once from the root layout, because none of the installed Fumadocs
 * layouts has a footer slot. The demo routes are skipped: they are full-page
 * examples of an app, and the marketing demo ends with its own `SiteFooter`.
 */
export function DocsSiteFooter() {
  const pathname = usePathname()
  if (pathname === "/demo" || pathname.startsWith("/demo/")) return null

  const project: NavLink[] = [
    { label: "GitHub", href: site.github, external: true },
    { label: "npm", href: site.npm, external: true },
  ]
  if (site.storybook) project.push({ label: "Storybook", href: site.storybook, external: true })

  return (
    <SiteFooter
      logo={
        <span className="flex items-center gap-2">
          <span className="bg-primary size-3 rounded-sm" />
          <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
        </span>
      }
      description={site.description}
      columns={[
        {
          title: "Site",
          links: [
            { label: "Docs", href: "/docs" },
            { label: "Demo", href: "/demo" },
            { label: "Blog", href: "/blog" },
            { label: "Changelog", href: "/changelog" },
          ],
        },
        { title: "Project", links: project },
      ]}
      legal={
        <>
          MIT licensed · <span className="font-mono">v{site.version}</span>
        </>
      }
      legalLinks={
        <a href={`${site.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer noopener">
          Licence
        </a>
      }
    />
  )
}
