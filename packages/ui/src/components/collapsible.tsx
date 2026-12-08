"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

/**
 * One section that a button shows and hides: advanced settings under a form,
 * the rest of a long list. For a list of headed sections, use `Accordion`.
 *
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger asChild>
 *     <Button variant="ghost" size="sm">
 *       Advanced settings <ChevronsUpDownIcon />
 *     </Button>
 *   </CollapsibleTrigger>
 *   <CollapsibleContent>
 *     <p className="pt-2 text-sm text-muted-foreground">Build cache, output directory, Node version.</p>
 *   </CollapsibleContent>
 * </Collapsible>
 * ```
 *
 * It starts closed. Pass `defaultOpen` to start open, or control it with
 * `open` and `onOpenChange`.
 */
function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

/**
 * The button that shows and hides the content. Renders a `<button>` with
 * `aria-expanded`, so Enter and Space toggle it. Pass `asChild` to use your
 * own `Button`.
 */
function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

/** The section that opens and closes, with `Accordion`'s height animation. */
function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      className={cn(
        "overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
        className
      )}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
