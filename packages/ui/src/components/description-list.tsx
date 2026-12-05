import * as React from "react"
import { cva } from "class-variance-authority"

import { cn } from "../lib/utils"

const descriptionListVariants = cva("group/description-list text-sm", {
  variants: {
    layout: {
      inline: "divide-border divide-y",
      stacked: "flex flex-col gap-4",
      grid: "grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-x-6 gap-y-4",
    },
  },
  defaultVariants: { layout: "inline" },
})

/**
 * Key/value pairs for one record: a deployment's branch, region and owner, a
 * customer's plan and billing email. It renders a `<dl>` at app density, like
 * `Table`, so a screen reader announces a list of terms and definitions.
 *
 * ```tsx
 * <DescriptionList>
 *   <DescriptionItem>
 *     <DescriptionTerm>Status</DescriptionTerm>
 *     <DescriptionDetails><Badge variant="success">Ready</Badge></DescriptionDetails>
 *   </DescriptionItem>
 *   <DescriptionItem>
 *     <DescriptionTerm>Branch</DescriptionTerm>
 *     <DescriptionDetails className="font-mono">main</DescriptionDetails>
 *   </DescriptionItem>
 * </DescriptionList>
 * ```
 *
 * `layout` sets the arrangement:
 * - `"inline"` (default): the term beside its value from `md` up, a hairline
 *   between rows, stacked below `md`. Use it for a record's full details.
 * - `"stacked"`: the term always above the value. Use it in a narrow column.
 * - `"grid"`: stacked pairs in as many columns as fit, each at least 11rem
 *   wide. Use it for the short summary at the top of a detail page.
 *
 * Wrap each pair in a `DescriptionItem`: the layouts style the item, not the
 * list. Details take any node: text, a `Badge`, a link, an `Avatar` with a
 * name, a monospace id, a copy button.
 *
 * Show a missing value as an em dash in `text-muted-foreground`, never as a
 * blank, because a blank reads as still loading. Give it a screen-reader
 * label, because the dash alone is read as "em dash" or skipped:
 *
 * ```tsx
 * <DescriptionDetails>
 *   <span aria-hidden className="text-muted-foreground">—</span>
 *   <span className="sr-only">Not set</span>
 * </DescriptionDetails>
 * ```
 */
function DescriptionList({
  className,
  layout = "inline",
  ...props
}: React.ComponentProps<"dl"> & {
  /** How the pairs are arranged. Default `"inline"`. */
  layout?: "inline" | "stacked" | "grid"
}) {
  return (
    <dl
      data-slot="description-list"
      data-layout={layout}
      className={cn(descriptionListVariants({ layout }), className)}
      {...props}
    />
  )
}

/**
 * One term and its value inside a `DescriptionList`. It renders a `<div>`,
 * which HTML allows as a child of `<dl>` for grouping a pair.
 *
 * ```tsx
 * <DescriptionItem>
 *   <DescriptionTerm>Region</DescriptionTerm>
 *   <DescriptionDetails>London</DescriptionDetails>
 * </DescriptionItem>
 * ```
 */
function DescriptionItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="description-item"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        "group-data-[layout=inline]/description-list:py-3 group-data-[layout=inline]/description-list:first:pt-0 group-data-[layout=inline]/description-list:last:pb-0",
        "md:group-data-[layout=inline]/description-list:grid md:group-data-[layout=inline]/description-list:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:group-data-[layout=inline]/description-list:items-baseline md:group-data-[layout=inline]/description-list:gap-4",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The label of a pair: a `<dt>` in `text-muted-foreground`.
 *
 * ```tsx
 * <DescriptionTerm>Created by</DescriptionTerm>
 * ```
 */
function DescriptionTerm({ className, ...props }: React.ComponentProps<"dt">) {
  return (
    <dt
      data-slot="description-term"
      className={cn("font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * The value of a pair: a `<dd>` in `text-foreground`. Long values wrap
 * rather than widen the layout.
 *
 * ```tsx
 * <DescriptionDetails className="font-mono">dpl_3f9a2c</DescriptionDetails>
 * ```
 */
function DescriptionDetails({ className, ...props }: React.ComponentProps<"dd">) {
  return (
    <dd
      data-slot="description-details"
      className={cn("min-w-0 break-words text-foreground", className)}
      {...props}
    />
  )
}

export { DescriptionList, DescriptionItem, DescriptionTerm, DescriptionDetails }
