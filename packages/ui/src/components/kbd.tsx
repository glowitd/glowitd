import * as React from "react"

import { cn } from "../lib/utils"

/** A keyboard key. `<Kbd>⌘</Kbd><Kbd>K</Kbd>` */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "bg-muted text-muted-foreground border-border pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium",
        className
      )}
      {...props}
    />
  )
}

export { Kbd }
