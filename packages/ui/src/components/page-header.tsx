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
 */
function PageHeader({
  className,
  eyebrow,
  title,
  description,
  actions,
  ...props
}: Omit<React.ComponentProps<"header">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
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
        <h1 className="text-foreground text-2xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        {description ? (
          <p className="text-muted-foreground max-w-2xl text-sm text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  )
}

export { PageHeader }
