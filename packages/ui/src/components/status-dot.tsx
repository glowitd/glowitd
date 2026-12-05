import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"

const statusDotVariants = cva("relative inline-block size-2 shrink-0 rounded-full", {
  variants: {
    variant: {
      success: "bg-success",
      warning: "bg-warning",
      info: "bg-info",
      destructive: "bg-destructive",
      // `bg-muted` is a surface colour and vanishes on a card; the muted ink
      // keeps the dot at 3:1 like the others.
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "muted",
  },
})

type StatusDotProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof statusDotVariants> & {
    /** A soft ping around the dot, for a live or in-progress state. Still under reduced motion. */
    pulse?: boolean
    /**
     * Visually hidden text read out in place of the dot. Pass it only when the
     * dot stands alone; beside visible text, leave it out.
     */
    label?: string
  }

/**
 * A small coloured dot for health or presence: running, degraded, failed,
 * online. The variants are `Badge`'s four status tones plus `muted`, so a dot
 * and a badge for the same state match.
 *
 * ```tsx
 * <span className="flex items-center gap-2 text-sm">
 *   <StatusDot variant="success" /> Running
 * </span>
 * <StatusDot variant="info" pulse label="Building" />
 * ```
 *
 * Colour is never the only signal (WCAG 1.4.1). Without `label` the dot is
 * `aria-hidden`, so put the state in visible text beside it. With `label` it
 * renders that text visually hidden instead, for a dot shown alone, such as
 * in a narrow table column. `variant` defaults to `muted`.
 */
function StatusDot({ className, variant = "muted", pulse = false, label, ...props }: StatusDotProps) {
  return (
    <span
      data-slot="status-dot"
      data-variant={variant}
      aria-hidden={label ? undefined : true}
      className={cn(statusDotVariants({ variant }), className)}
      {...props}
    >
      {pulse ? (
        <span className="absolute inset-0 animate-ping rounded-full bg-inherit opacity-75 motion-reduce:animate-none" />
      ) : null}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}

export { StatusDot, type StatusDotProps }
