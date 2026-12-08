"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { useDismiss } from "../components/banner"
import { Button } from "../components/button"

type AnnouncementBarDismissibleProps = Omit<React.ComponentProps<"section">, "ref"> & {
  onDismiss?: () => void
  dismissLabel: string
}

/**
 * The client part of a dismissible `AnnouncementBar`: it holds the dismissed
 * state and draws the dismiss button, and the bar's content arrives as
 * server-rendered `children`. Internal; use `AnnouncementBar` with
 * `dismissible`.
 */
function AnnouncementBarDismissible({
  onDismiss,
  dismissLabel,
  className,
  children,
  ...props
}: AnnouncementBarDismissibleProps) {
  const { ref, dismissed, dismiss } = useDismiss(onDismiss)
  if (dismissed) return null
  return (
    <section ref={ref} className={cn("relative", className)} {...props}>
      {children}
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute end-2 top-1/2 -translate-y-1/2 sm:end-4"
        aria-label={dismissLabel}
        onClick={dismiss}
      >
        <XIcon />
      </Button>
    </section>
  )
}

export { AnnouncementBarDismissible }
