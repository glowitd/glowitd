"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { Avatar as AvatarPrimitive } from "radix-ui"

function Avatar({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full rounded-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

/**
 * A small marker on the bottom-right edge of an `Avatar`: an icon, or a plain
 * dot for presence or a role. Put it inside the `Avatar`, after the image and
 * fallback. It scales with the avatar's `size`, and hides an icon at `sm`.
 *
 * ```tsx
 * <Avatar>
 *   <AvatarImage src="/sam.png" alt="Sam Rivera" />
 *   <AvatarFallback>SR</AvatarFallback>
 *   <AvatarBadge className="bg-success">
 *     <span className="sr-only">Online</span>
 *   </AvatarBadge>
 * </Avatar>
 * ```
 *
 * It is `bg-primary` by default; recolour it with a token utility such as
 * `bg-success`. A colour means nothing to a screen reader, so say what the
 * badge marks in visually hidden text inside it, or in visible text nearby.
 */
function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * A row of overlapping avatars, each ringed in the page background so the
 * overlap reads, with an optional `AvatarGroupCount` at the end for the people
 * not shown. Give every `Avatar` the same `size`; the count follows it.
 *
 * ```tsx
 * const shown = members.slice(0, 3)
 * const hidden = members.length - shown.length
 *
 * <AvatarGroup aria-label="Project members">
 *   {shown.map((member) => (
 *     <Avatar key={member.id}>
 *       <AvatarImage src={member.image} alt={member.name} />
 *       <AvatarFallback>{member.initials}</AvatarFallback>
 *     </Avatar>
 *   ))}
 *   {hidden > 0 ? (
 *     <AvatarGroupCount label={`${hidden} more members`}>+{hidden}</AvatarGroupCount>
 *   ) : null}
 * </AvatarGroup>
 * ```
 *
 * It has `role="group"`, so an `aria-label` names the whole row. It does not
 * truncate its children: slice the list yourself, as above, because only your
 * app knows the total and what it is counting.
 */
function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      role="group"
      className={cn(
        // The overlap grows with the avatars, so initials are not cut off at `sm`.
        "group/avatar-group flex -space-x-2 has-data-[size=sm]:-space-x-1 has-data-[size=default]:-space-x-1.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

/**
 * The "+3" chip at the end of an `AvatarGroup`, sized to match the group's
 * avatars.
 *
 * ```tsx
 * <AvatarGroupCount label="3 more members">+3</AvatarGroupCount>
 * ```
 *
 * "+3" alone does not say what is counted, so pass `label`. A screen reader
 * reads it in place of the visible text, which is hidden from assistive
 * technology.
 */
function AvatarGroupCount({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** What the chip counts, read out in place of its visible text: "3 more members". */
  label?: string
}) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-xs [&_svg]:size-4 group-has-data-[size=lg]/avatar-group:[&_svg]:size-5 group-has-data-[size=sm]/avatar-group:[&_svg]:size-3",
        className
      )}
      {...props}
    >
      {label ? (
        <>
          {/* Not `display: contents`: Chrome drops `aria-hidden` from such a box. */}
          <span aria-hidden="true" className="inline-flex">
            {children}
          </span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        children
      )}
    </div>
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
}
