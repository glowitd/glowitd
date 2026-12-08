import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { AnnouncementBarDismissible } from "./announcement-bar-dismiss"
import { INVERTED_PANEL } from "./section"

export type AnnouncementBarProps = Omit<React.ComponentProps<"section">, "children" | "ref"> & {
  /** Short text, such as "Glow 2.0 is out". */
  children: React.ReactNode
  /** Makes the whole bar a link to this URL, ending in an arrow. */
  href?: string
  /** Text before the arrow, such as "Read the post". Shown only with `href`. */
  linkLabel?: React.ReactNode
  /** `"default"` is a muted strip; `"inverted"` is always dark, in both themes. Default `"default"`. */
  tone?: "default" | "inverted"
  /**
   * Add a dismiss button. Only this makes the bar render a client component;
   * without it the bar stays a Server Component. Default `false`.
   */
  dismissible?: boolean
  /**
   * Called once the bar is dismissed. From a Server Component, pass a Server
   * Action, such as one that sets a cookie. Glow stores nothing.
   */
  onDismiss?: () => void | Promise<void>
  /** The region's accessible name. Default `"Announcement"`. */
  "aria-label"?: string
  /** The dismiss button's accessible name. Default `"Dismiss announcement"`. */
  dismissLabel?: string
}

/**
 * The thin strip above `SiteNav` on a marketing page: a launch, an event, a
 * new post. Give it `href` and the whole bar is the link.
 *
 * ```tsx
 * // app/page.tsx — a Server Component
 * <>
 *   <AnnouncementBar href="/blog/glow-2" linkLabel="Read the post">
 *     Glow 2.0 is out
 *   </AnnouncementBar>
 *   <SiteNav logo={<Wordmark />} links={links} />
 *   <main>…</main>
 * </>
 * ```
 *
 * It renders on the server. With `dismissible`, only the dismiss button and
 * the hidden state are a client component; pass a Server Action as
 * `onDismiss` to remember the choice in a cookie, and stop rendering the bar
 * when the cookie is set. Like every block above the fold, it never animates
 * in. It is a region named "Announcement"; it scrolls away with the page
 * while a sticky `SiteNav` below it stays put.
 */
function AnnouncementBar({
  children,
  href,
  linkLabel,
  tone = "default",
  dismissible = false,
  onDismiss,
  "aria-label": label = "Announcement",
  dismissLabel = "Dismiss announcement",
  className,
  ...props
}: AnnouncementBarProps) {
  // Room for the dismiss button on both sides keeps the text centred.
  const row = cn(
    "flex min-h-10 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-2 text-center text-sm",
    dismissible ? "px-12 sm:px-14" : "px-4"
  )

  const content = href ? (
    <a
      href={href}
      className={cn(
        row,
        "group focus-visible:ring-ring underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
      )}
    >
      <span>{children}</span>
      <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap">
        {linkLabel}
        <ArrowRightIcon
          aria-hidden
          className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </a>
  ) : (
    <p className={row}>{children}</p>
  )

  const shared = {
    "data-slot": "announcement-bar",
    "data-tone": tone,
    "aria-label": label,
    className: cn(
      "border-border w-full border-b",
      tone === "inverted" ? INVERTED_PANEL : "bg-muted text-foreground",
      className
    ),
    ...props,
  }

  if (dismissible) {
    return (
      <AnnouncementBarDismissible {...shared} onDismiss={onDismiss} dismissLabel={dismissLabel}>
        {content}
      </AnnouncementBarDismissible>
    )
  }
  return <section {...shared}>{content}</section>
}

export { AnnouncementBar }
