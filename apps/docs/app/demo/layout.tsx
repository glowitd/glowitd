import { GlowProvider } from "@glowitd/ui"

import { DemoBar } from "./demo-bar"

/**
 * The demo routes are full-page examples, outside the docs chrome. The only
 * shared furniture is `DemoBar`, a slim strip linking the demos to each other
 * and back to the docs.
 *
 * `theme={false}` because Fumadocs' `RootProvider` in the root layout already
 * owns the theme class on `<html>` — two theme providers fight over it. This
 * one is here for the tooltip context and the toast portal.
 */
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <GlowProvider theme={false}>
      <DemoBar />
      {children}
    </GlowProvider>
  )
}
