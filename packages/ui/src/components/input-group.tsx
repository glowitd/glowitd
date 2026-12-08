"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Button } from "./button"
import { Input } from "./input"

/** The input inside a group, as an addon's click finds it. */
const CONTROL = "[data-slot=input-group-control]"

/**
 * An input with addons inside its border: an icon, a prefix such as
 * `https://`, a unit such as `kg`, or a button. The group draws the border,
 * focus ring and invalid state that `Input` draws on its own, so put an
 * `InputGroupInput` in it, not an `Input`. The ring shows while the input has
 * focus, and the error border while the input has `aria-invalid`.
 *
 * ```tsx
 * <InputGroup>
 *   <InputGroupAddon>https://</InputGroupAddon>
 *   <InputGroupInput aria-label="Domain" placeholder="acme.dev" />
 *   <InputGroupAddon align="end"><GlobeIcon /></InputGroupAddon>
 * </InputGroup>
 * ```
 */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="input-group"
      className={cn(
        // The box `Input` draws: height, border, radius, shadow and surface.
        "relative flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-field shadow-xs transition-[color,box-shadow] outline-none",
        // Focus and invalid follow the input inside, with `Input`'s own classes.
        // Written out in full, because Tailwind finds classes by reading the source.
        "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50",
        "has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive has-[[data-slot=input-group-control][aria-invalid=true]]:ring-field-invalid",
        "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50",
        // An addon brings its own padding, so the input's side next to it closes up.
        "has-[>[data-align=start]]:[&>[data-slot=input-group-control]]:pl-2 has-[>[data-align=end]]:[&>[data-slot=input-group-control]]:pr-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * The input of an `InputGroup`. It is `Input` with its border, ring and shadow
 * removed, because the group draws them. Wrap it in `FieldControl` to wire its
 * label and error, as you would a plain `Input`.
 *
 * ```tsx
 * <InputGroupInput name="weight" inputMode="decimal" aria-label="Weight" />
 * ```
 */
function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      {...props}
      // After the spread: `FieldControl` and `FormControl` pass their own
      // `data-slot`, and the group finds its input by this one.
      data-slot="input-group-control"
      className={cn(
        "h-full flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 disabled:opacity-100",
        className
      )}
    />
  )
}

/**
 * Whether the input in `addon`'s group is disabled and `addon` holds no enabled
 * button. Watched with a `MutationObserver`, because the input is a sibling the
 * addon cannot read during render.
 */
function useControlDisabled(addon: HTMLElement | null) {
  const [disabled, setDisabled] = React.useState(false)
  React.useEffect(() => {
    const group = addon?.parentElement
    if (!addon || !group) return
    const read = () =>
      setDisabled(
        !!group.querySelector<HTMLInputElement>(CONTROL)?.disabled &&
          !addon.querySelector("button:not(:disabled)")
      )
    read()
    const observer = new MutationObserver(read)
    observer.observe(group, { subtree: true, childList: true, attributes: true, attributeFilter: ["disabled"] })
    return () => observer.disconnect()
  }, [addon])
  return disabled
}

export type InputGroupAddonProps = React.ComponentProps<"div"> & {
  /** Which side of the input it sits on, whatever its place in the markup. Default `"start"`. */
  align?: "start" | "end"
}

/**
 * Text, an icon or an `InputGroupButton` inside the group's border, before or
 * after the input. Text and icons are `text-muted-foreground`, and clicking
 * them focuses the input, as clicking a label would.
 *
 * The addon is not part of the input's accessible name. When a unit changes
 * what the value means, say it in the label too: "Weight (kg)".
 *
 * While the input is disabled, an addon with no enabled button in it carries
 * `aria-disabled`, so contrast checkers treat its dimmed text as part of a
 * disabled control, which WCAG 1.4.3 exempts.
 *
 * ```tsx
 * <InputGroup>
 *   <InputGroupInput aria-label="Weight in kilograms" inputMode="decimal" />
 *   <InputGroupAddon align="end">kg</InputGroupAddon>
 * </InputGroup>
 * ```
 */
function InputGroupAddon({ className, align = "start", onClick, ref, ...props }: InputGroupAddonProps) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const disabled = useControlDisabled(node)
  const setRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      setNode(element)
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref]
  )

  return (
    <div
      ref={setRef}
      data-slot="input-group-addon"
      data-align={align}
      aria-disabled={disabled || undefined}
      className={cn(
        "flex h-full shrink-0 cursor-text items-center gap-2 text-base text-muted-foreground md:text-sm select-none [&>svg:not([class*='size-'])]:size-4",
        align === "start" ? "order-first pl-3 has-[>button]:pl-0.5" : "order-last pr-3 has-[>button]:pr-0.5",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if ((event.target as HTMLElement).closest("button")) return
        event.currentTarget.parentElement?.querySelector<HTMLInputElement>(CONTROL)?.focus()
      }}
      {...props}
    />
  )
}

/**
 * A button sized to sit inside an `InputGroup`, for an action on the value:
 * clear, reveal or copy. Put it in an `InputGroupAddon`. It is a `Button`,
 * `variant="ghost"` and `size="icon-sm"` by default, and `type="button"`, so
 * it never submits the form. Give an icon-only button an `aria-label`.
 *
 * ```tsx
 * <InputGroup>
 *   <InputGroupInput aria-label="API key" defaultValue="glow_live_3f9a" readOnly />
 *   <InputGroupAddon align="end">
 *     <InputGroupButton aria-label="Copy API key"><CopyIcon /></InputGroupButton>
 *   </InputGroupAddon>
 * </InputGroup>
 * ```
 */
function InputGroupButton({
  variant = "ghost",
  size = "icon-sm",
  type = "button",
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="input-group-button"
      variant={variant}
      size={size}
      type={type}
      className={cn("shadow-none", className)}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupInput, InputGroupButton }
