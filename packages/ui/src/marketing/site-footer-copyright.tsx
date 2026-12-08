"use client"

import * as React from "react"

const noSubscription = () => () => {}
const browserYear = () => new Date().getFullYear()
/** `null` on the server and while hydrating, so the clock is never read during a prerender. */
const serverYear = () => null

/**
 * The client part of `SiteFooter`'s default legal line. The year is read in
 * the browser after hydration, so a page with Cache Components on can still
 * be prerendered. Until then the line reads "All rights reserved." on its
 * own. Internal; pass `legal` to `SiteFooter` for a line of your own.
 */
function SiteFooterCopyright() {
  const year = React.useSyncExternalStore(noSubscription, browserYear, serverYear)
  return <>{year === null ? "All rights reserved." : `© ${year}. All rights reserved.`}</>
}

export { SiteFooterCopyright }
