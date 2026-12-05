"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { HoverCard as HoverCardPrimitive } from "radix-ui"

/**
 * A preview card that opens when a pointer rests on its trigger, or the
 * trigger has keyboard focus: a person's profile behind their name, a
 * project's summary behind its link.
 *
 * Use it for previews only. A touch screen has no hover, so a tap follows the
 * trigger's link instead, and keyboard focus opens the card but cannot move
 * into it. Put nothing there a touch or keyboard user must reach: the page the
 * trigger links to has to hold the same information. For interactive content,
 * use `Popover`.
 *
 * ```tsx
 * <HoverCard>
 *   <HoverCardTrigger asChild>
 *     <Link href="/people/sam">Sam Rivera</Link>
 *   </HoverCardTrigger>
 *   <HoverCardContent>
 *     <p className="text-sm font-medium">Sam Rivera</p>
 *     <p className="text-sm text-muted-foreground">Platform team · Joined March 2024</p>
 *   </HoverCardContent>
 * </HoverCard>
 * ```
 *
 * It opens after 700 ms and closes 300 ms after the pointer leaves; change
 * these with `openDelay` and `closeDelay` (both in milliseconds).
 */
function HoverCard({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}

/** What the pointer rests on. Renders an `<a>`; pass `asChild` to use your own link. */
function HoverCardTrigger({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return (
    <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  )
}

/** The card, drawn on the same surface as `PopoverContent`. */
function HoverCardContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-64 origin-(--radix-hover-card-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
