import * as React from "react"

import { cn } from "../lib/utils"

/** Inline monospace code. */
function Code({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      data-slot="code"
      className={cn(
        "bg-muted text-foreground relative rounded px-[0.4em] py-[0.2em] font-mono text-[0.85em]",
        className
      )}
      {...props}
    />
  )
}

export { Code }
