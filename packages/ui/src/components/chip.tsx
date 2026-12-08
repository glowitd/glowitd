import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "./badge"

type ChipProps = Omit<React.ComponentProps<typeof Badge>, "variant" | "asChild"> & {
  /** Shows a remove button after the label, which calls this. */
  onRemove?: () => void
  /** The remove button's accessible name, such as `"Remove London"`. Needed with `onRemove`. */
  removeLabel?: string
  /** Disables the remove button. */
  disabled?: boolean
  /**
   * More props for the remove button, such as `tabIndex={-1}` and a `ref`, for
   * a field that moves focus between chips with the arrow keys, as `TagInput`
   * does.
   */
  removeButtonProps?: Omit<
    React.ComponentProps<"button">,
    "type" | "onClick" | "aria-label" | "disabled" | "children"
  >
}

/**
 * A value shown as a removable chip inside a field, such as one choice on a
 * multiple `Combobox`. An internal part: `Combobox` renders it, and any field
 * that shows its values as chips reuses it, so every chip looks and behaves
 * the same. It is not exported from `@glowitd/ui`.
 *
 * ```tsx
 * <Chip data-slot="combobox-chip" onRemove={() => remove("lhr1")} removeLabel="Remove London">
 *   London
 * </Chip>
 * ```
 *
 * The remove button draws a 16 px circle, but its hit area is 24 × 24 px
 * (WCAG 2.5.8), from a pseudo-element that reaches the chip's edge. The chip
 * is 20 px tall, so its field must leave 2 px above and below it: lay chips
 * out in a row that fills the field's height, as `Combobox` does.
 *
 * Without `onRemove` the chip keeps the button's width, so a row measured
 * without buttons (to see how many chips fit) matches the row shown.
 */
function Chip({
  className,
  children,
  onRemove,
  removeLabel,
  disabled,
  removeButtonProps,
  ...props
}: ChipProps) {
  return (
    <Badge
      variant="secondary"
      data-slot="chip"
      // `overflow-visible`, or the badge would clip the remove button's hit area.
      className={cn("border-input max-w-40 gap-0.5 overflow-visible pr-1", className)}
      {...props}
    >
      <span className="truncate">{children}</span>
      {onRemove ? (
        <button
          {...removeButtonProps}
          type="button"
          aria-label={removeLabel}
          disabled={disabled}
          onClick={onRemove}
          className={cn(
            "focus-visible:ring-ring pointer-events-auto relative flex size-4 shrink-0 items-center justify-center rounded-full opacity-70 outline-none after:absolute after:-inset-1 after:content-[''] hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 disabled:pointer-events-none",
            removeButtonProps?.className
          )}
        >
          <XIcon className="size-3" />
        </button>
      ) : (
        <span className="size-4 shrink-0" />
      )}
    </Badge>
  )
}

export { Chip, type ChipProps }
