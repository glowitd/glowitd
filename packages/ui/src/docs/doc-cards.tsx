import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"

export type DocCardProps = Omit<React.ComponentProps<"a">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  /** "New", "Beta", "Deprecated" — the same vocabulary as the sidebar. */
  badge?: React.ReactNode
  external?: boolean
}

/** A link card. Use these to open a section, not to list every page in it. */
function DocCard({
  className,
  title,
  description,
  icon,
  badge,
  external,
  href,
  ...props
}: DocCardProps) {
  return (
    <a
      data-slot="doc-card"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      className={cn(
        "group border-border bg-card hover:border-primary/50 focus-visible:ring-ring flex flex-col gap-2 rounded-lg border p-4 no-underline transition-colors focus-visible:ring-2 focus-visible:outline-none",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        {icon ? (
          <span className="text-brand flex size-5 items-center [&_svg]:size-4">{icon}</span>
        ) : null}
        <span className="text-foreground flex-1 text-sm font-medium">{title}</span>
        {badge ? (
          <Badge variant="muted" className="text-[10px]">
            {badge}
          </Badge>
        ) : null}
        <ArrowRightIcon className="text-muted-foreground group-hover:text-brand size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </div>
      {description ? (
        <p className="text-muted-foreground m-0 text-sm text-pretty">{description}</p>
      ) : null}
    </a>
  )
}

export type DocCardsProps = React.ComponentProps<"div"> & {
  columns?: 1 | 2 | 3
}

/**
 * A grid of `DocCard`s, for the landing page of a docs section.
 *
 * ```mdx
 * <DocCards>
 *   <DocCard href="/docs/tokens" title="Tokens" description="The colour contract." />
 *   <DocCard href="/docs/components" title="Components" description="Every primitive." />
 * </DocCards>
 * ```
 */
function DocCards({ className, columns = 2, ...props }: DocCardsProps) {
  return (
    <div
      data-slot="doc-cards"
      className={cn(
        "my-6 grid gap-3",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
      {...props}
    />
  )
}

export { DocCard, DocCards }
