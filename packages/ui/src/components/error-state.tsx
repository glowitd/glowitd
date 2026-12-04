import * as React from "react"
import { CircleAlertIcon } from "lucide-react"

import { cn } from "../lib/utils"

/**
 * The "this part failed to load" block: the error counterpart of
 * `EmptyState`, with the same props. Use it in place of a panel, card or list
 * whose data did not arrive, and give it an `action` that retries. For a whole
 * page that failed, use `StatusScreen`; for nothing to show, `EmptyState`.
 *
 * ```tsx
 * <ErrorState
 *   title="Deployments didn't load"
 *   description="We couldn't reach the server. Try again in a moment."
 *   action={<Button size="sm" variant="outline" onClick={refetch}>Try again</Button>}
 * />
 * ```
 *
 * It has `role="alert"`, so a screen reader announces it when it appears.
 * The title is a paragraph, not a heading, so the page's heading order is
 * unchanged. `icon` defaults to an alert icon; pass `null` to hide it.
 */
function ErrorState({
  className,
  icon = <CircleAlertIcon />,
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
      data-slot="error-state"
      role="alert"
      className={cn(
        "border-border flex flex-col items-center justify-center gap-3 rounded-lg border px-6 py-14 text-center",
        className
      )}
      {...props}
    >
      {icon ? (
        <div className="bg-destructive/10 text-destructive flex size-10 items-center justify-center rounded-full [&_svg]:size-5">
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

export { ErrorState }
