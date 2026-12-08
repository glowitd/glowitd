"use client"

import * as React from "react"

/**
 * Whether the element in `ref` has content to scroll: sideways for `"x"`, or
 * either way for `"both"`. A `ResizeObserver` on the element and on each of
 * its children keeps it current.
 *
 * `ScrollArea`, `CodeBlock` and `ComparisonTable` use it to join the Tab order
 * only while they scroll, so a keyboard can reach them and scroll them with
 * the arrow keys, and a box that fits adds no Tab stop. (`Table` does the same
 * with its own observer, because it also names its region.)
 *
 * ```tsx
 * const ref = React.useRef<HTMLDivElement>(null)
 * const overflows = useOverflows(ref, "x")
 * return <div ref={ref} tabIndex={overflows ? 0 : undefined} className="overflow-x-auto">…</div>
 * ```
 */
export function useOverflows(ref: React.RefObject<HTMLElement | null>, axis: "x" | "both" = "both") {
  const [overflows, setOverflows] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setOverflows(
        el.scrollWidth > el.clientWidth || (axis === "both" && el.scrollHeight > el.clientHeight)
      )
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    return () => observer.disconnect()
  }, [ref, axis])
  return overflows
}
