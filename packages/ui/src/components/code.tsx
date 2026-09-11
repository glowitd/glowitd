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

/** A block of preformatted code with a scrolling container. */
function CodeBlock({ className, children, ...props }: React.ComponentProps<"pre">) {
  return (
    <pre
      data-slot="code-block"
      className={cn(
        "bg-surface-sunken border-border text-foreground overflow-x-auto rounded-lg border p-4 font-mono text-xs leading-relaxed",
        className
      )}
      {...props}
    >
      {children}
    </pre>
  )
}

export { Code, CodeBlock }
