"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

/**
 * Whether `viewport` has content to scroll, kept current with a
 * `ResizeObserver` on the viewport and on the content inside it.
 */
function useOverflows(viewport: React.RefObject<HTMLDivElement | null>) {
  const [overflows, setOverflows] = React.useState(false)
  React.useEffect(() => {
    const el = viewport.current
    if (!el) return
    const measure = () =>
      setOverflows(el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [viewport])
  return overflows
}

/**
 * A box that scrolls its content with a themed scrollbar. While the content
 * overflows, the viewport is in the Tab order with a focus ring, so a keyboard
 * can reach it and scroll it with the arrow keys; content that fits adds no
 * Tab stop.
 *
 * ```tsx
 * <ScrollArea className="h-48 rounded-md border">
 *   <div className="p-4 text-sm">{longText}</div>
 * </ScrollArea>
 * ```
 */
function ScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const overflows = useOverflows(viewportRef)
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        tabIndex={overflows ? 0 : undefined}
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
