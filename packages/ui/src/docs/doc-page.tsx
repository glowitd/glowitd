import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, PencilIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"
import { Separator } from "../components/separator"

export type DocHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** "New", "Beta", "Deprecated" — one, next to the title. */
  badge?: React.ReactNode
  badgeVariant?: React.ComponentProps<typeof Badge>["variant"]
  /** Rendered above the title — the section this page belongs to. */
  eyebrow?: React.ReactNode
  /** Links out to the source, the Storybook entry, an RFC. */
  links?: React.ReactNode
}

/** The title block at the top of every docs page. */
function DocHeader({
  className,
  title,
  description,
  badge,
  badgeVariant = "muted",
  eyebrow,
  links,
  ...props
}: DocHeaderProps) {
  return (
    <header data-slot="doc-header" className={cn("mb-8 flex flex-col gap-3", className)} {...props}>
      {eyebrow ? <p className="eyebrow text-muted-foreground">{eyebrow}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 text-3xl font-semibold tracking-tight text-balance">{title}</h1>
        {badge ? <Badge variant={badgeVariant}>{badge}</Badge> : null}
      </div>
      {description ? (
        <p className="text-muted-foreground m-0 text-base text-pretty">{description}</p>
      ) : null}
      {links ? <div className="flex flex-wrap items-center gap-2 pt-1">{links}</div> : null}
    </header>
  )
}

export type DocPagerLink = {
  title: React.ReactNode
  href: string
  description?: React.ReactNode
}

export type DocPagerProps = React.ComponentProps<"nav"> & {
  previous?: DocPagerLink | null
  next?: DocPagerLink | null
}

/**
 * Previous / next links at the foot of a docs page.
 * Fumadocs' `page.data` neighbours map straight onto these.
 */
function DocPager({ className, previous, next, ...props }: DocPagerProps) {
  if (!previous && !next) return null

  return (
    <nav
      data-slot="doc-pager"
      aria-label="Page navigation"
      className={cn("mt-12 grid gap-3 sm:grid-cols-2", className)}
      {...props}
    >
      {previous ? (
        <a
          href={previous.href}
          rel="prev"
          className="group border-border hover:border-primary/50 focus-visible:ring-ring flex flex-col gap-1 rounded-lg border p-4 no-underline transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <ArrowLeftIcon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            Previous
          </span>
          <span className="text-foreground text-sm font-medium">{previous.title}</span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a
          href={next.href}
          rel="next"
          className="group border-border hover:border-primary/50 focus-visible:ring-ring flex flex-col items-end gap-1 rounded-lg border p-4 text-right no-underline transition-colors focus-visible:ring-2 focus-visible:outline-none sm:col-start-2"
        >
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            Next
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="text-foreground text-sm font-medium">{next.title}</span>
        </a>
      ) : null}
    </nav>
  )
}

export type DocFooterProps = React.ComponentProps<"div"> & {
  /** Link to the file on GitHub. */
  editHref?: string
  /** Pre-formatted, or a `<time>` element. */
  lastUpdated?: React.ReactNode
}

/** "Edit this page" and the last-updated stamp. */
function DocFooter({ className, editHref, lastUpdated, ...props }: DocFooterProps) {
  if (!editHref && !lastUpdated) return null

  return (
    <div data-slot="doc-footer" className={cn("mt-12", className)} {...props}>
      <Separator />
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 pt-4 text-sm">
        {editHref ? (
          <a
            href={editHref}
            target="_blank"
            rel="noreferrer noopener"
            className="hover:text-foreground flex items-center gap-1.5 no-underline transition-colors"
          >
            <PencilIcon className="size-3.5" aria-hidden />
            Edit this page
          </a>
        ) : (
          <span />
        )}
        {lastUpdated ? <span>Last updated {lastUpdated}</span> : null}
      </div>
    </div>
  )
}

export { DocFooter, DocHeader, DocPager }
