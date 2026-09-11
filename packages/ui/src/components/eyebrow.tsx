import * as React from "react"

import { cn } from "../lib/utils"

/**
 * Small uppercase monospace label that sits above a heading.
 * The signature Glow accent — use it sparingly, once per section.
 *
 * ```tsx
 * <Eyebrow>01 / Where we started</Eyebrow>
 * <h2>Everything was a little different.</h2>
 * ```
 */
function Eyebrow({
  className,
  tone = "primary",
  ...props
}: React.ComponentProps<"p"> & { tone?: "primary" | "muted" }) {
  return (
    <p
      data-slot="eyebrow"
      className={cn(
        "eyebrow",
        tone === "primary" ? "text-brand" : "text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Eyebrow }
