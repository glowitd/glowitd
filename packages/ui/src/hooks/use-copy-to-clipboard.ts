"use client"

import * as React from "react"

/**
 * Copy text and expose a short-lived `copied` flag for button feedback.
 *
 * ```tsx
 * const { copied, copy } = useCopyToClipboard()
 * <Button onClick={() => copy(value)}>{copied ? "Copied" : "Copy"}</Button>
 * ```
 */
export function useCopyToClipboard({ timeout = 2000 } = {}) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const copy = React.useCallback(
    async (value: string) => {
      try {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), timeout)
        return true
      } catch {
        setCopied(false)
        return false
      }
    },
    [timeout]
  )

  return { copied, copy }
}
