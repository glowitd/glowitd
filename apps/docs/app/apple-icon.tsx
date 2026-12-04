import { ImageResponse } from "next/og"
import { palette } from "@glowitd/ui"

/**
 * The home-screen icon: the wordmark's lime square on the dark ground.
 * iOS does not take SVG here, so it is drawn to a PNG at build time, with
 * colours from `palette` rather than literals.
 */
export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: palette.neutral[1000],
        }}
      >
        <div style={{ width: 96, height: 96, borderRadius: 22, background: palette.lime[300] }} />
      </div>
    ),
    size
  )
}
