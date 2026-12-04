"use client"

import * as React from "react"
import { getToken, type GlowToken } from "@glowitd/ui"

/**
 * The value `token` resolves to where this element sits, so inside a `.dark`
 * scope it reads the dark value. Read after mount with `getToken`, which has
 * nothing to read on the server; until then it shows the token's name.
 */
export function TokenValue({ token, className }: { token: GlowToken; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [value, setValue] = React.useState("")

  React.useEffect(() => {
    setValue(getToken(token, ref.current))
  }, [token])

  return (
    <span ref={ref} className={className}>
      {value || `--${token}`}
    </span>
  )
}
