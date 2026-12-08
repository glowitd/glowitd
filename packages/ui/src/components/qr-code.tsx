// The only module that imports `uqr`. No `uqr` type reaches a public signature,
// so the encoder can be replaced without breaking apps.
//
// Not a client module: it encodes during render and returns plain SVG, so a
// Server Component can draw a code with no JavaScript sent for it.

import * as React from "react"
import { encode } from "uqr"

import { cn } from "../lib/utils"

/** Modules of light ground around the code, as the QR specification asks for. */
const QUIET_ZONE = 4

export type QRCodeProps = Omit<React.ComponentProps<"svg">, "children" | "viewBox"> & {
  /** The text to encode, such as an `otpauth://` URI. */
  value: string
  /** What the code is for, read out in its place: "QR code for your authenticator app". */
  "aria-label": string
  /** Width and height in pixels. Default 192. */
  size?: number
}

/**
 * A QR code, drawn as an SVG with no client JavaScript.
 *
 * ```tsx
 * <QRCode
 *   value="otpauth://totp/Acme:sam%40acme.dev?secret=JBSWY3DPEHPK3PXP&issuer=Acme"
 *   aria-label="QR code to add Acme to your authenticator app"
 * />
 * ```
 *
 * It is always dark modules on a light ground, in both themes, inside a quiet
 * zone of four modules, because many authenticator apps cannot read an
 * inverted code. The colours are the `--qr-foreground` and `--qr-background`
 * tokens, which do not change with the theme.
 *
 * A screen reader cannot read the code, so whatever it encodes must also be on
 * the page another way: `TwoFactorSettings` shows the secret as text beside it.
 */
function QRCode({ value, size = 192, className, ...props }: QRCodeProps) {
  const { data, size: modules } = encode(value, { ecc: "M", border: QUIET_ZONE })

  // One path for every dark module, one square each.
  let d = ""
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (data[y]?.[x]) d += `M${x} ${y}h1v1h-1z`
    }
  }

  return (
    <svg
      data-slot="qr-code"
      role="img"
      width={size}
      height={size}
      viewBox={`0 0 ${modules} ${modules}`}
      shapeRendering="crispEdges"
      className={cn("bg-qr-background shrink-0 rounded-md", className)}
      {...props}
    >
      <rect width={modules} height={modules} className="fill-qr-background" />
      <path d={d} className="fill-qr-foreground" />
    </svg>
  )
}

export { QRCode }
