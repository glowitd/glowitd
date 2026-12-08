"use client"

import * as React from "react"
import { cn } from "../lib/utils"

/** The name of a table that scrolls: its caption, or its header row. */
function scrollRegionName(table: HTMLTableElement) {
  const caption = table.caption?.textContent?.trim()
  if (caption) return caption
  const headers = [...(table.tHead?.rows[0]?.cells ?? [])]
    .map((cell) => cell.textContent?.trim())
    .filter(Boolean)
  return headers.length ? `Table: ${headers.join(", ")}` : "Table"
}

/**
 * A table, in a wrapper that scrolls it sideways when it is wider than its
 * container.
 *
 * While it scrolls, the wrapper is a `region` in the Tab order, with a focus
 * ring, so a keyboard can reach it and scroll it with the arrow keys. Its name
 * is the table's `aria-label`, or else its `TableCaption`, or else its header
 * row ("Table: Deployment, Status"). A table that fits adds no Tab stop. A
 * `ResizeObserver` decides which, so the wrapper follows the container.
 *
 * ```tsx
 * <Table>
 *   <TableCaption>Deployments in the last hour.</TableCaption>
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead>Deployment</TableHead>
 *       <TableHead>Status</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>dpl_3f9a</TableCell>
 *       <TableCell>Ready</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 * ```
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  // The region's name while the table overflows, or `null` while it fits.
  const [regionName, setRegionName] = React.useState<string | null>(null)
  const ariaLabel = props["aria-label"]

  React.useEffect(() => {
    const container = containerRef.current
    const table = container?.querySelector<HTMLTableElement>(":scope > table")
    if (!container || !table) return
    const measure = () =>
      setRegionName(
        container.scrollWidth > container.clientWidth
          ? ariaLabel || scrollRegionName(table)
          : null
      )
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    observer.observe(table)
    return () => observer.disconnect()
  }, [ariaLabel])

  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      {...(regionName !== null && {
        role: "region",
        tabIndex: 0,
        "aria-label": regionName,
      })}
      className="relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
