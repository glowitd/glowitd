import * as React from "react"

import { cn } from "../lib/utils"
import { Separator } from "../components/separator"
import { Container, INVERTED_PANEL } from "./section"
import { SiteFooterCopyright } from "./site-footer-copyright"
import type { NavLink } from "./site-nav"

export type FooterColumn = {
  title: React.ReactNode
  links: NavLink[]
}

export type SiteFooterProps = React.ComponentProps<"footer"> & {
  logo?: React.ReactNode
  /** A sentence under the logo saying what you do. */
  description?: React.ReactNode
  columns?: FooterColumn[]
  /** Social icon links, a newsletter form, a status badge. */
  aside?: React.ReactNode
  /**
   * Left of the bottom bar. Default: "© 2026. All rights reserved.", with the
   * year read in the browser after hydration, so a prerender never reads the
   * clock; until then the line reads "All rights reserved.". Pass your own
   * line, such as `"© 2026 Acme Inc."`, to have the year in the server's HTML.
   */
  legal?: React.ReactNode
  /** Right of the bottom bar — privacy, terms, the theme toggle. */
  legalLinks?: React.ReactNode
  tone?: "default" | "muted" | "inverted"
}

/**
 * The site footer.
 *
 * ```tsx
 * <SiteFooter
 *   logo={<Wordmark />}
 *   description="The deployment platform for teams."
 *   columns={[
 *     { title: "Product", links: [{ label: "Overview", href: "/product" }] },
 *     { title: "Company", links: [{ label: "About", href: "/about" }] },
 *   ]}
 *   legalLinks={<><a href="/privacy">Privacy</a><a href="/terms">Terms</a></>}
 * />
 * ```
 */
function SiteFooter({
  className,
  logo,
  description,
  columns = [],
  aside,
  legal,
  legalLinks,
  tone = "default",
  ...props
}: SiteFooterProps) {
  return (
    <footer
      data-slot="site-footer"
      className={cn(
        "border-border border-t",
        tone === "muted" && "bg-surface-raised",
        tone === "inverted" && INVERTED_PANEL,
        tone === "default" && "bg-background",
        className
      )}
      {...props}
    >
      <Container width="wide">
        <div className="grid gap-12 py-16 lg:grid-cols-[minmax(0,20rem)_1fr]">
          <div className="flex flex-col gap-4">
            {logo}
            {description ? (
              <p className="text-muted-foreground max-w-xs text-sm text-pretty">{description}</p>
            ) : null}
            {aside}
          </div>

          {columns.length > 0 ? (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:justify-items-end">
              {columns.map((column, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <p className="eyebrow text-muted-foreground">{column.title}</p>
                  <ul className="flex flex-col gap-2.5">
                    {column.links.map((link, j) => (
                      <li key={`${j}:${link.href}`}>
                        <a
                          href={link.href}
                          target={link.external ? "_blank" : undefined}
                          rel={link.external ? "noreferrer noopener" : undefined}
                          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-sm text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <Separator />

        <div className="text-muted-foreground flex flex-col items-start justify-between gap-4 py-6 text-sm sm:flex-row sm:items-center">
          <p>{legal ?? <SiteFooterCopyright />}</p>
          {legalLinks ? (
            <div className="[&_a]:hover:text-foreground flex items-center gap-6 [&_a]:transition-colors">
              {legalLinks}
            </div>
          ) : null}
        </div>
      </Container>
    </footer>
  )
}

export { SiteFooter }
