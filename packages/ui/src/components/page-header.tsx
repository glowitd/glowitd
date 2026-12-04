import * as React from "react"

import { cn } from "../lib/utils"
import { Eyebrow } from "./eyebrow"

/**
 * Consistent page title block. Every screen in a Glow app should open with one.
 *
 * ```tsx
 * <PageHeader eyebrow="Workspace" title="Projects" description="Everything your team has deployed."
 *   actions={<Button>New project</Button>} />
 * ```
 *
 * The title is the page's `h1`. Where the header opens a view nested under
 * another `h1` (a settings tab, a sheet, a docs example), pass `as="h2"` or
 * `as="h3"` so the page keeps one `h1` and no skipped levels. The size stays
 * the same.
 */
function PageHeader({
  className,
  eyebrow,
  title,
  description,
  actions,
  as: Title = "h1",
  ...props
}: Omit<React.ComponentProps<"header">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  /** The title's heading level. Default `h1`. */
  as?: "h1" | "h2" | "h3"
}) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        "flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
      {...props}
    >
      <div className="space-y-1.5">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Title className="text-foreground text-2xl font-semibold tracking-tight text-balance">
          {title}
        </Title>
        {description ? (
          <p className="text-muted-foreground max-w-2xl text-sm text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  )
}

export { PageHeader }
