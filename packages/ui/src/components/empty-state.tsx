import * as React from "react"

import { cn } from "../lib/utils"

/**
 * The standard "nothing here yet" block. Use for empty lists, zero search
 * results and unconfigured features — never for errors (use `ErrorState`).
 *
 * ```tsx
 * <EmptyState
 *   icon={<InboxIcon />}
 *   title="No projects yet"
 *   description="Projects appear here once you connect a repository."
 *   action={<Button>Connect a repository</Button>}
 * />
 * ```
 */
function EmptyState({
  className,
  icon,
  title,
  description,
  action,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "border-border flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-14 text-center",
        className
      )}
      {...props}
    >
      {icon ? (
        <div className="bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-full [&_svg]:size-5">
          {icon}
        </div>
      ) : null}
      <div className="space-y-1">
        <p className="text-foreground text-sm font-medium">{title}</p>
        {description ? (
          <p className="text-muted-foreground mx-auto max-w-sm text-sm text-balance">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  )
}

export { EmptyState }
