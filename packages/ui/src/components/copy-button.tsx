"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "./button"
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard"

type CopyButtonProps = Omit<React.ComponentProps<typeof Button>, "value" | "asChild"> & {
  /**
   * The text to copy. Pass a function to read it at click time, for text that
   * is only known once the page has rendered.
   */
  value: string | (() => string)
  /** The accessible name of an icon-only button. Default "Copy". */
  label?: string
  /** Announced to screen readers after a successful copy. Default "Copied". */
  copiedLabel?: string
  /** The error toast shown when the browser refuses. Default "Couldn't copy to the clipboard". */
  errorLabel?: string
}

/**
 * A button that copies `value` to the clipboard: an API key, a deploy URL, an
 * id. The icon turns into a check mark for two seconds once the copy succeeds.
 *
 * ```tsx
 * <CopyButton value="dpl_8f3k2m" label="Copy deployment id" />
 * <CopyButton value="https://acme.dev/preview/482" variant="outline">Copy link</CopyButton>
 * ```
 *
 * With no children it is a ghost `icon-sm` button whose accessible name is
 * `label`. With children it keeps the text, which is then the accessible name,
 * swaps only the icon, and defaults to `size="sm"`. Any other `Button` prop
 * passes through.
 *
 * Success is announced once through a polite live region beside the button,
 * because screen readers do not reliably read out a changed `aria-label` on a
 * focused button. When the browser refuses the write (no permission, or a
 * page served over plain HTTP), the check mark does not appear and
 * `toast.error` shows `errorLabel`, which needs the `Toaster` that
 * `GlowProvider` renders.
 */
function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  errorLabel = "Couldn't copy to the clipboard",
  variant = "ghost",
  size,
  children,
  onClick,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useCopyToClipboard()
  const hasText = children != null && children !== false

  async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented) return
    const ok = await copy(typeof value === "function" ? value() : value)
    if (!ok) toast.error(errorLabel)
  }

  const icon = copied ? (
    <CheckIcon className="text-success" aria-hidden="true" />
  ) : (
    <CopyIcon aria-hidden="true" />
  )

  return (
    <>
      <Button
        type="button"
        data-slot="copy-button"
        data-copied={copied || undefined}
        variant={variant}
        size={size ?? (hasText ? "sm" : "icon-sm")}
        aria-label={hasText ? undefined : label}
        onClick={handleClick}
        {...props}
      >
        {icon}
        {hasText ? children : null}
      </Button>
      {/* Always mounted, so the text change is what gets announced. Outside the
          button, so it never joins the button's accessible name. */}
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  )
}

export { CopyButton, type CopyButtonProps }
